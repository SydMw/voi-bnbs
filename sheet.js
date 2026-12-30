// Reads the homes and the booked dates from the Google Sheet (links are in data.js).
const SHEET = { problems: [], note: "", direct: false };
// The lists as written in data.js, so every check starts from the same place.
const START = typeof HOSTS === "undefined" ? {} : { hosts: HOSTS.map(o => ({ ...o })), homes: [...HOMES] };

function readCsv(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const plainText = s => String(s || "").trim().replace(/\s+/g, " ");
const sameName = s => plainText(s).toLowerCase();
const slug = s => sameName(s).normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Turns rows into objects by column name, so the columns can be in any order.
function table(text, tab, need) {
  const [head = [], ...rows] = readCsv(text), names = head.map(sameName);
  const gone = need.filter(n => !names.includes(n));
  if (gone.length) throw Error(`the ${tab} tab has no column called ${gone.join(" or ")}`);
  return rows.map((r, i) => ({ line: `${tab}, row ${i + 2}`, ...Object.fromEntries(names.map((n, k) => [n, plainText(r[k])])) }))
    .filter(r => need.some(n => r[n]));
}

// Reads 12 Jan 2027, 2027-01-12 and 25/01/2027. A date like 5/1/2027 could be
// May or January, so it is reported, never guessed.
function readDate(s) {
  let m, y, mo, d;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [, y, mo, d] = m;
  else if ((m = s.match(/^(?:[a-z]+,? )?(\d{1,2})[ -]([a-z]{3})[a-z]*\.?,?[ -](\d{4})$/i))) { [, d, mo, y] = m; mo = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(mo.toLowerCase()) / 3 + 1; }
  else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) {
    [, d, mo, y] = m;
    if (+mo > 12) [d, mo] = [mo, d]; else if (+d <= 12 && d !== mo) return "";
  } else return "";
  const x = new Date(+y, mo - 1, +d);
  if (x.getFullYear() !== +y || x.getMonth() !== mo - 1 || x.getDate() !== +d) return "";
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function homesFrom(text, problems) {
  const homes = [], hosts = START.hosts.map(o => ({ ...o })), used = new Set(), number = s => Number(s.replace(/[^\d.]/g, "")) || 0;
  for (const r of table(text, "Homes", ["home", "host", "town", "guests"])) {
    const guests = Math.floor(number(r.guests)), empty = ["home", "host", "town"].filter(n => !r[n]);
    if (empty.length) { problems.push(`${r.line}: ${empty.join(" and ")} is empty, so this home is not shown.`); continue; }
    if (used.has(sameName(r.home))) { problems.push(`${r.line}: there are two homes called ${r.home}. Give one another name.`); continue; }
    used.add(sameName(r.home));
    const hidden = /^(no|n|hide|false)$/i.test(r.show || "");
    if (!hidden && (guests < 1 || guests > 50)) { problems.push(`${r.line}: the number of guests is missing or wrong, so ${r.home} is not shown.`); continue; }
    let o = hosts.find(x => sameName(x.name) === sameName(r.host));
    // A new host gets a page and a drawn door straight away.
    if (!o) hosts.push(o = { id: slug(r.host) || "host-" + hosts.length, name: r.host, place: r.town, door: ["panel", "arch", "stable", "double", "glass"][hosts.length % 5], color: ["#0f7c86", "#26337a", "#b3123f", "#7a3b12", "#3b1a45"][hosts.length % 5], about: "" });
    const old = START.homes.find(h => sameName(h.name) === sameName(r.home)), type = r.type || "Home";
    if (!hidden && r.price && !number(r.price)) problems.push(`${r.line}: the price "${r.price}" is not a number, so the site says Ask for price.`);
    homes.push({ id: old ? old.id : slug(r.home) || "home-" + homes.length, host: o.id, name: r.home, place: r.town, type, hidden,
      scene: old ? old.scene : /apartment|studio/i.test(type) ? "city" : "cottage",
      guests, beds: Math.floor(number(r.bedrooms || "")), baths: Math.floor(number(r.bathrooms || "")), price: number(r.price || ""),
      has: (r["what it has"] || "").split(",").map(plainText).filter(Boolean), about: r.about || "",
      photos: (r.photos || "").split(",").map(plainText).filter(Boolean), booked: [], unsure: false });
  }
  // Hosts take the area of their first home, so moving a home in the sheet moves its host too.
  for (const o of hosts) o.place = (homes.find(h => h.host === o.id && !h.hidden) || o).place;
  if (!homes.some(h => !h.hidden)) throw Error("the Homes tab has no home that can be shown");
  return { homes, hosts };
}

function addBooked(text, homes, problems) {
  for (const r of table(text, "Booked dates", ["home", "check in", "check out"])) {
    const h = homes.find(x => sameName(x.name) === sameName(r.home)), a = readDate(r["check in"]), b = readDate(r["check out"]);
    if (!h) { problems.push(`${r.line}: no home is called "${r.home}", so these dates are NOT blocked.`); continue; }
    const bad = !a ? r["check in"] || "an empty check in" : !b ? r["check out"] || "an empty check out" : "";
    if (bad) { problems.push(`${r.line}: could not read ${bad} for ${h.name}, so these dates are NOT blocked. Write dates like 12 Jan 2027.`); h.unsure = true; continue; }
    if (b <= a) { problems.push(`${r.line}: check out is not after check in for ${h.name}, so these dates are NOT blocked.`); h.unsure = true; continue; }
    if (h.booked.some(([x, y]) => a < y && b > x)) problems.push(`${r.line}: ${h.name} is booked twice on some of these nights.`);
    h.booked.push([a, b]);
  }
}

async function getCsv(url, wait) {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(wait) });
  if (!res.ok) throw Error("Google answered " + res.status);
  if (!/csv/.test(res.headers.get("content-type") || "")) throw Error("Google did not send the sheet");
  return res.text();
}
// Reads one tab from the sheet itself, or from the published copy if that fails.
async function getTab(tab, published, wait) {
  if (SITE.sheet?.id) try {
    return { text: await getCsv(`https://docs.google.com/spreadsheets/d/${SITE.sheet.id}/export?format=csv&gid=${SITE.sheet[tab]}`, wait), direct: true };
  } catch (e) { if (!published) throw e; }
  if (!published) throw Error("there is no link for this tab");
  return { text: await getCsv(published, 10000), direct: false };
}

async function readSheet(wait = 5000) {
  const out = { homes: null, hosts: [], problems: [], note: "", direct: false };
  const [homes, dates] = await Promise.allSettled([getTab("homes", SITE.homesSheet, wait), getTab("dates", SITE.datesSheet, wait)]);
  let list = [];
  try {
    if (homes.status === "rejected") throw homes.reason;
    const got = homesFrom(homes.value.text, out.problems); list = got.homes;
    out.hosts = got.hosts.filter(o => list.some(h => h.host === o.id && !h.hidden));
  } catch (e) {
    out.problems.push(`The homes could not be read: ${e.message}.`);
    out.note = "We could not load the latest homes. Please refresh the page in a moment.";
    return out;
  }
  try {
    if (dates.status === "rejected") throw dates.reason;
    addBooked(dates.value.text, list, out.problems);
  } catch (e) {
    out.problems.push(`The booked dates could not be read: ${e.message}.`);
    out.note = "We could not load the booked dates, so a home may already be taken. We will check your dates when you ask.";
    list.forEach(h => { h.unsure = true; h.booked = []; });
  }
  out.homes = list.filter(h => !h.hidden);
  out.direct = homes.value.direct && dates.value?.direct === true;
  return out;
}
function useSheet(got) {
  Object.assign(SHEET, { problems: got.problems, note: got.note, direct: got.direct });
  HOSTS.splice(0, HOSTS.length, ...got.hosts); HOMES.splice(0, HOMES.length, ...got.homes);
}

async function loadSheet() {
  if (!SITE.homesSheet) return;
  const got = await readSheet();
  if (got.homes) return useSheet(got);
  SHEET.problems = got.problems; SHEET.note = got.note;
  // Samples may stand in while this is a draft, never on the real site.
  if (!SITE.draft) { HOMES.length = 0; HOSTS.length = 0; }
}

// Reads the sheet again for a page that is already open. True means something changed.
// A failed check, or an older published copy, never replaces what is on the page.
let checking = null;
function checkSheet(wait) {
  return checking ||= (async () => {
    const got = await readSheet(wait);
    if (got.note || (SHEET.direct && !got.direct)) return false;
    const same = !SHEET.note && JSON.stringify([HOMES, HOSTS]) === JSON.stringify([got.homes, got.hosts]);
    useSheet(got);
    return !same;
  })().finally(() => { checking = null; });
}
if (typeof module !== "undefined") module.exports = { readCsv, readDate };
