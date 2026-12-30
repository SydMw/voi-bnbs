const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const params = new URLSearchParams(location.search);
const page = document.body.dataset.page;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDay = (s, n = 1) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const today = iso(new Date());
const human = s => parse(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const nights = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const money = n => "KSh " + n.toLocaleString("en-KE");
const many = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const hostOf = h => HOSTS.find(x => x.id === h.host);
const isFree = (h, a, b) => !h.booked.some(([x, y]) => a < y && b > x);
const price = h => SITE.showPrices && h.price ? `<b>${money(h.price)}</b> a night` : "<b>Ask for price</b>";
const size = (h, all) => [many(h.guests, "guest"), h.beds && many(h.beds, "bedroom"), all && h.baths && many(h.baths, "bathroom")].filter(Boolean).join(", ");
const wa = (text, number = SITE.whatsapp) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
// A phone goes straight to the WhatsApp app and the page stays put. A computer gets a new tab.
function openWa(link, after) {
  const a = document.createElement("a");
  a.href = link; a.rel = "noopener";
  if (!matchMedia("(pointer: coarse)").matches) a.target = "_blank";
  document.body.append(a); a.click(); a.remove();
  after.innerHTML = `Press send in WhatsApp to finish. If it did not open, <a href="${esc(link)}" target="_blank" rel="noopener">open WhatsApp here</a>.`;
  after.hidden = false;
}
const online = !!SITE.booking?.link && (SITE.booking.open || params.has("try"));
const trip = () => { const q = new URLSearchParams(); for (const k of ["from", "to", "guests"]) if (params.get(k)) q.set(k, params.get(k)); if (params.has("try")) q.set("try", ""); return q.size ? "&" + q : ""; };
const photoAt = p => /^https:\/\//.test(p) ? esc(p) : "photos/" + encodeURIComponent(p);
const picture = (h, i = 0) => h.photos.length ? `<img src="${photoAt(h.photos[i])}" alt="${esc(h.name)}" data-home="${h.id}">` : sceneArt(h.scene, hostOf(h).color, HOMES.indexOf(h));
const doorPic = o => o.doorPhoto ? `<img class="door" src="photos/${esc(o.doorPhoto)}" alt="" width="390" height="650">` : doorArt(o.door, o.color);
const card = h => `<article class="home"><div class="pic">${picture(h)}</div><h3><a href="stay.html?id=${h.id}${trip()}">${esc(h.name)}</a></h3>
  <p>${esc(h.type)} in ${esc(h.place)}, hosted by ${esc(hostOf(h).name)}</p><p>${size(h)}</p><p class="price">${price(h)}</p></article>`;

// Check out can never be before the day after check in.
function linkDates(from, to) {
  const fix = () => {
    from.min = today; to.min = addDay(from.value || today);
    if (to.value && to.value < to.min) to.value = "";
  };
  from.addEventListener("change", fix); fix();
}
// Ignore broken or past dates in a link.
const goodDate = s => /^\d{4}-\d\d-\d\d$/.test(s || "") && iso(parse(s)) === s && s >= today ? s : "";

$("top").innerHTML = `
<header class="top"><div class="wrap"><a class="brand" href="index.html">${esc(SITE.name)}</a><nav aria-label="Main"><a href="index.html#homes">Homes</a><a href="index.html#how">How it works</a><a href="join.html"${page === "join" ? ' aria-current="page"' : ""}>List your home</a></nav></div></header>`;
// A photo that does not load gives way to the drawing.
document.addEventListener("error", e => {
  const h = HOMES.find(x => x.id === e.target.dataset?.home);
  if (h) e.target.outerHTML = sceneArt(h.scene, hostOf(h).color, HOMES.indexOf(h));
}, true);

(async () => {
const waiting = $("list") || $("stay") || $("host");
if (SITE.homesSheet && waiting) waiting.innerHTML = '<p class="wrap" style="padding-block:40px">Loading homes...</p>';
await loadSheet();
let redraw = () => {};   // each page says how to show a change in the sheet
const notice = () => {
  document.querySelector("#top .draft")?.remove();
  if (SHEET.note && page !== "join") $("top").insertAdjacentHTML("beforeend", `<div class="draft" role="status">${esc(SHEET.note)}</div>`);
};
notice();

const foot = () => $("foot").innerHTML = `<div class="wrap"><div><a class="brand" href="index.html">${esc(SITE.name)}</a><p${HOSTS.length ? "" : " hidden"}>Homes from ${HOSTS.length} hosts in Voi.</p></div>
<div><a href="index.html#homes">Homes</a><a href="join.html">List your home</a>${SITE.whatsapp ? `<a href="${wa("Hello, I have a question.")}">WhatsApp</a>` : ""}${SITE.phone ? `<a href="tel:${esc(SITE.phone.replace(/\s/g, ""))}">${esc(SITE.phone)}</a>` : ""}${SITE.email ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ""}</div></div>`;
foot();

const missing = what => `<div class="wrap"><section class="pad"><h1>${SHEET.note ? "This page could not load" : `We could not find that ${what}`}</h1><p style="margin:14px 0 20px">${SHEET.note ? "Please refresh the page in a moment." : "It may have been taken off the site."}</p><a class="btn" href="index.html#homes">See all homes</a></section></div>`;

if (page === "index") {
  // Open index.html?check to see which rows of the sheet need fixing.
  if (params.has("check")) $("list").insertAdjacentHTML("beforebegin", `<div class="empty" id="check" style="margin-bottom:28px"><h3>${!SITE.homesSheet ? "No sheet is connected yet" : SHEET.problems.length ? `${many(SHEET.problems.length, "thing")} to fix in the sheet` : "The sheet is fine"}</h3>${SHEET.problems.length ? `<ul>${SHEET.problems.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}</div>`);
  // Six doors to start with, and a button for the rest.
  const doors = list => $("hosts").innerHTML = list.map(o => `<li><a href="host.html?id=${o.id}"><span class="plate"><b>${esc(o.name)}</b>${esc(o.place)}</span>${doorPic(o)}</a></li>`).join("");
  let all = false;
  const hosts = () => {
    doors(all ? HOSTS : HOSTS.slice(0, 6));
    $("allhosts").hidden = all || HOSTS.length <= 6;
    $("allhosts").textContent = `Show all ${HOSTS.length} hosts`;
  };
  $("allhosts").addEventListener("click", () => { all = true; hosts(); });
  const areas = () => {
    const was = $("place").value, html = `<option value="">Any area</option>` + [...new Set(HOMES.map(h => h.place))].sort().map(p => `<option>${esc(p)}</option>`).join("");
    if ($("place").innerHTML === html) return;
    $("place").innerHTML = html; $("place").value = was;
    if ($("place").selectedIndex < 0) $("place").value = "";
  };
  hosts(); areas();
  if (online) {
    const [, two, three] = document.querySelectorAll("#how li");
    two.innerHTML = "<h3>Book your nights</h3><p>Leave your name and phone number. The nights are held for you and you get a booking number.</p>";
    three.innerHTML = "<h3>Get your answer</h3><p>We check with the host and tell you how to pay. The booking is final once we confirm it.</p>";
  }
  const fields = ["place", "from", "to", "guests"];
  $("place").value = params.get("place") || "";
  if ($("place").selectedIndex < 0) $("place").value = "";
  $("from").value = goodDate(params.get("from")); $("to").value = goodDate(params.get("to"));
  $("guests").value = params.get("guests") || "";
  linkDates($("from"), $("to"));
  const show = () => {
    fields.forEach(f => $(f).value ? params.set(f, $(f).value) : params.delete(f));
    history.replaceState(null, "", (params.size ? "?" + params : location.pathname) + location.hash);
    list();
  };
  // Uses the last search, not a half filled form, so a change in the sheet never runs a search by itself.
  const list = () => {
    const [place, from, to, guests] = fields.map(f => params.get(f) || "");
    const found = HOMES.filter(h => (!place || h.place === place) && (!guests || h.guests >= +guests) && (!from || !to || isFree(h, from, to)));
    const by = { low: (a, b) => (a.price || 1e9) - (b.price || 1e9), high: (a, b) => b.price - a.price, big: (a, b) => b.guests - a.guests }[$("sort").value];
    if (by) found.sort(by);
    $("count").textContent = `${many(found.length, "home")}${place ? " in " + place : ""}${from && to ? ` free ${human(from)} to ${human(to)}` : ""}`;
    $("clear").hidden = !(place || from || to || guests);
    $("list").innerHTML = found.map(card).join("") || `<div class="empty"><h3>No home fits that search</h3><p style="margin-top:8px">Try other dates, another area or fewer guests.</p></div>`;
  };
  redraw = () => { hosts(); areas(); list(); };
  $("search").addEventListener("submit", e => {
    e.preventDefault();
    // One date alone cannot be searched, so ask for the other.
    if (!!$("from").value !== !!$("to").value) { const gap = $("from").value ? $("to") : $("from"); gap.focus(); try { gap.showPicker(); } catch {} return; }
    show(); $("homes").scrollIntoView();
  });
  $("sort").addEventListener("change", show);
  $("clear").addEventListener("click", () => { fields.forEach(f => $(f).value = ""); $("to").min = addDay(today); show(); });
  if (!SITE.showPrices) $("sort").querySelectorAll('[value=low],[value=high]').forEach(o => o.remove());
  show();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

if (page === "host") {
  redraw = () => {
  const o = HOSTS.find(x => x.id === params.get("id"));
  if (!o) $("host").innerHTML = missing("host");
  else {
    const mine = HOMES.filter(h => h.host === o.id);
    document.title = `${o.name} in ${o.place} | ${SITE.name}`;
    $("host").innerHTML = `<div class="hosthead"><div class="wrap">${o.photo ? `<img src="photos/${esc(o.photo)}" alt="${esc(o.name)}">` : doorPic(o)}<div class="words"><h1>${esc(o.name)}, ${esc(o.place)}</h1><p>${esc(o.about)}</p></div></div></div>
    <section class="pad"><div class="wrap"><div class="head"><h2>${many(mine.length, "home")} from ${esc(o.name)}</h2><a href="index.html#homes">See every host's homes</a></div><div class="homes">${mine.map(card).join("")}</div></div></section>`;
  }
  };
  redraw();
}

if (page === "stay") {
  let h = HOMES.find(x => x.id === params.get("id"));
  if (!h) { $("stay").innerHTML = missing("home"); redraw = () => { if (HOMES.some(x => x.id === params.get("id"))) location.reload(); }; }
  else {
    let o = hostOf(h);
    const about = () => { document.title = `${h.name}, ${h.place} | ${SITE.name}`; return `
      <div class="pic" id="big">${picture(h)}</div>${h.photos.length > 1 ? `<div class="thumbs">${h.photos.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="Photo ${i + 1}"><img src="${photoAt(p)}" alt=""></button>`).join("")}</div>` : ""}
      <h1 style="margin-top:22px">${esc(h.name)}</h1><p class="facts">${esc(h.type)} in ${esc(h.place)}. ${size(h, true)}.</p><p>${esc(h.about)}</p>
      ${h.has.length ? `<h2>What it has</h2><ul class="has">${h.has.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      <h2>Free and booked nights</h2><div class="cals" id="cals"></div><p class="note">Crossed out nights are booked.${h.unsure ? " Some booked dates could not be loaded, so ask us before you plan around a free night." : ""}</p><button class="plain" type="button" id="prev" hidden>Earlier months</button> <button class="plain" type="button" id="next">Later months</button>
      <div class="hostline">${o.photo ? `<img src="photos/${esc(o.photo)}" alt="${esc(o.name)}">` : doorPic(o)}<div><h2>Hosted by ${esc(o.name)}</h2><p>${esc(o.about)}</p><a class="back" style="margin:0" href="host.html?id=${o.id}">See ${esc(o.name)}'s page</a></div></div>`; };
    const guestList = () => Array.from({ length: h.guests }, (_, i) => `<option value="${i + 1}">${many(i + 1, "guest")}</option>`).join("");
    $("stay").innerHTML = `<a class="back" href="index.html?${trip().slice(1)}#homes">All homes</a><div class="stay"><div id="about">${about()}</div>
      <form class="book" id="book"><p class="price" id="price">${price(h)}</p><div class="two"><label>Check in<input type="date" id="from" required></label><label>Check out<input type="date" id="to" required></label></div>
      <label>Guests<select id="guests">${guestList()}</select></label>
      <label>Your name<input id="name" autocomplete="name" maxlength="80" required></label>${online ? '<label>Phone number<input id="phone" type="tel" autocomplete="tel" placeholder="0712 345 678" maxlength="25" required></label><input id="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="trap">' : ""}<div class="sum" id="sum" aria-live="polite"></div>
      <button class="btn" id="go">${online ? "Book these nights" : "Ask to book on WhatsApp"}</button><p class="sum" id="after" role="status" hidden></p><p class="note" style="margin:0">${online ? `You pay nothing now. We hold the nights for you while we check with the host, and use your name and number only for this booking. Any question? <a href="${wa(`Hello, I have a question about ${h.name}.`)}" target="_blank" rel="noopener">Ask on WhatsApp</a>.` : "You pay nothing here. We confirm the dates with the host first."}</p></form><section class="book" id="done" tabindex="-1" hidden></section></div>`;
    $("from").value = goodDate(params.get("from")); $("to").value = goodDate(params.get("to"));
    $("guests").value = Math.min(h.guests, Math.max(1, parseInt(params.get("guests")) || Math.min(2, h.guests)));
    linkDates($("from"), $("to"));
    let shift = 0;
    const calendar = () => {
      const a = $("from").value, b = $("to").value, now = parse(today);
      $("cals").innerHTML = [0, 1].map(k => {
        const first = new Date(now.getFullYear(), now.getMonth() + shift + k, 1), y = first.getFullYear(), m = first.getMonth();
        const days = new Date(y, m + 1, 0).getDate();
        return `<div class="cal"><b>${first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b>${["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(d => `<i>${d}</i>`).join("")}${"<span></span>".repeat((first.getDay() + 6) % 7)}${Array.from({ length: days }, (_, i) => {
          const d = iso(new Date(y, m, i + 1)), full = !isFree(h, d, addDay(d));
          const c = d < today ? "past" : full ? "full" : a && b && d >= a && d < b ? "mine" : "";
          return `<span class="${c}"${c === "full" ? ' title="Booked"' : ""}>${i + 1}</span>`;
        }).join("")}</div>`;
      }).join("");
      $("prev").hidden = !shift;
    };
    const ok = () => $("from").value >= today && $("to").value > $("from").value && isFree(h, $("from").value, $("to").value);
    const total = () => { const n = nights($("from").value, $("to").value); return SITE.showPrices && h.price ? `${many(n, "night")}, ${money(n * h.price)}` : many(n, "night"); };
    let sent = null, busy = false;   // sent: a booking whose answer has not arrived. Sending it again is safe.
    const sum = () => {
      const a = $("from").value, b = $("to").value;
      // Our own booking may be what took these nights, when its answer got lost on the way.
      const mine = sent?.lost && sent.from === a && sent.to === b;
      if (!mine) $("after").hidden = true;
      const bad = a && b && !mine && !ok();
      $("sum").className = "sum" + (bad ? " bad" : "");
      $("sum").textContent = !a || !b ? "Choose your dates to see the total." : bad ? "Some of those nights are not available. Please choose other dates." : total();
      calendar();
    };
    ["from", "to"].forEach(f => $(f).addEventListener("change", sum));
    $("about").addEventListener("click", e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.id === "next") { shift += 2; calendar(); }
      else if (t.id === "prev") { shift = Math.max(0, shift - 2); calendar(); }
      else {
        $("big").innerHTML = picture(h, +t.dataset.i);
        document.querySelectorAll(".thumbs button").forEach(x => x.setAttribute("aria-pressed", x === t));
      }
    });
    // Shows a change without touching the dates or the name the guest has typed.
    redraw = () => {
      const now = HOMES.find(x => x.id === h.id);
      if (!now && !$("done").hidden) return;   // keep the booking number on screen
      if (!now && busy) return;
      if (!now) { $("stay").innerHTML = missing("home"); redraw = () => { if (HOMES.some(x => x.id === params.get("id"))) location.reload(); }; return; }
      const facts = (x, y) => JSON.stringify([{ ...x, booked: 0 }, y]), before = facts(h, o);
      h = now; o = hostOf(h);
      if (facts(h, o) !== before) {
        const g = $("guests").value;
        $("about").innerHTML = about(); $("price").innerHTML = price(h);
        $("guests").innerHTML = guestList(); $("guests").value = Math.min(h.guests, g);
      }
      sum();
    };
    // Look at the sheet while the guest fills in the form, so the button never has to wait.
    const early = () => { if (SITE.homesSheet && Date.now() - last > 10000) refresh(); };
    ["from", "to", "guests"].forEach(f => $(f).addEventListener("change", early));
    $("name").addEventListener("focus", early);
    const bookOnline = async () => {
      if (busy) return;
      const ask = { home: h.name, from: $("from").value, to: $("to").value, guests: +$("guests").value, name: $("name").value.trim(), phone: $("phone").value.trim(), website: $("website").value };
      const key = JSON.stringify(ask), again = sent?.key === key;
      if (!again && !ok()) { $("sum").scrollIntoView({ block: "center" }); return $("from").focus({ preventScroll: true }); }
      if (!again) sent = { key, from: ask.from, to: ask.to, request: crypto.randomUUID(), total: SITE.showPrices ? nights(ask.from, ask.to) * (h.price || 0) : 0 };
      const tell = text => { $("after").textContent = text; $("after").className = "sum bad"; $("after").hidden = false; };
      const fields = [...$("book").elements];
      busy = true; $("after").hidden = true; $("go").textContent = "Booking your nights...";
      fields.forEach(f => f.disabled = true);
      let got = null;
      try {
        // Plain text on purpose: Google does not accept JSON sent straight from another website.
        const res = await fetch(SITE.booking.link, { method: "POST", body: JSON.stringify({ ...ask, request: sent.request, total: sent.total }), signal: AbortSignal.timeout(40000) });
        got = await res.json();
      } catch {}
      busy = false; $("go").textContent = "Book these nights";
      fields.forEach(f => f.disabled = false);
      if (!got) sent.lost = true;
      if (!got) return tell("We did not get an answer. Check your internet, then press the button again. You will not be booked twice.");
      if (!got.ok) {
        // After an error on our side the same request can go again. After a clear no, start afresh.
        if (got.why !== "error" && got.why !== "busy") sent = null;
        if (["taken", "price", "gone"].includes(got.why)) await refresh(8000);
        if (!$("book")) return;
        tell(got.message);
        if (got.why === "phone") $("phone").focus();
        return;
      }
      $("done").innerHTML = `<h2>Your nights are held</h2><p>Your booking number is <b>${esc(got.number)}</b>. Please keep it.</p>
        <p>${esc(h.name)}, ${esc(h.place)}<br>${human(ask.from)} to ${human(ask.to)}<br>${many(got.nights, "night")}, ${many(ask.guests, "guest")}${got.total ? `<br><b>${money(got.total)}</b> in total` : ""}</p>
        <p>We are checking with ${esc(o.name)}. We will send the answer and how to pay to ${esc(ask.phone)}. The booking is not final until then.</p>
        <a class="btn" href="${wa(`Hello, my booking number is ${got.number}. I have a question.`)}" target="_blank" rel="noopener">Ask about it on WhatsApp</a><a class="back" style="margin:0" href="index.html#homes">See all homes</a>`;
      $("book").hidden = true; $("done").hidden = false;
      $("done").scrollIntoView({ block: "center" }); $("done").focus({ preventScroll: true });
      sent = null; refresh();
    };
    $("book").addEventListener("submit", e => {
      e.preventDefault();
      if (online) return bookOnline();
      if (!ok()) { $("sum").scrollIntoView({ block: "center" }); return $("from").focus({ preventScroll: true }); }
      const text = `Hello, I would like to book ${h.name} in ${h.place} (host: ${o.name}).\nCheck in: ${human($("from").value)}\nCheck out: ${human($("to").value)}\nGuests: ${$("guests").value}\nTotal shown: ${total()}\nMy name is ${$("name").value.trim()}. Is it free?`;
      openWa(wa(text, SITE.requestsGoTo === "host" ? o.whatsapp || SITE.whatsapp : SITE.whatsapp), $("after"));
    });
    sum();
  }
}

if (page === "join") $("join").addEventListener("submit", e => {
  e.preventDefault();
  const note = $("jnote").value.trim();
  openWa(wa(`Hello, my name is ${$("jname").value.trim()} and I would like to list my BnB.\nTown or area: ${$("jplace").value.trim()}\nNumber of homes: ${$("jcount").value}\nType: ${$("jtype").value}${note ? "\n" + note : ""}`), $("after"));
});

// Looks at the sheet again while the page is open and in view, and when someone comes back to it.
let last = Date.now();
async function refresh(wait) {
  last = Date.now();
  // A check that fails changes nothing. The next one tries again.
  try { await Promise.race([checkSheet(wait).then(yes => { if (yes) changed(); }), new Promise(r => setTimeout(r, wait || 20000))]); } catch {}
}
function changed() { notice(); foot(); redraw(); }
if (SITE.homesSheet && page !== "join") {
  const due = () => { if (!document.hidden && Date.now() - last >= SITE.checkEvery * 1000) refresh(); };
  setInterval(due, 5000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - last > 10000) refresh(); });
}
})();
