// The booking desk for Voi BnBs. This runs in Google Apps Script, not on the website.
// Customer names and phone numbers go to a private sheet that setup() makes.
// The public sheet only gets the home, the dates and a booking number.
// First time: run setup() once, then Deploy, New deployment, Web app, run as Me, open to Anyone.
const PUBLIC_ID = "1HywQWaaWzQEHEKSydI5DWLGifvGzyUgRFc29PBMPm9c";
const ZONE = "Africa/Nairobi";
const COLUMNS = ["Booking", "Status", "Home", "Host", "Check in", "Check out", "Nights", "Guests", "Total", "Name", "Phone", "Booked on", "Tell the customer", "Request"];
const MOST_NIGHTS = 60, MOST_DAYS_AHEAD = 540, MOST_WAITING_PER_PHONE = 3, MOST_A_DAY = 40;

function setup() {
  const store = PropertiesService.getScriptProperties();
  let id = store.getProperty("PRIVATE_ID");
  if (!id) {
    const book = SpreadsheetApp.create("Voi BnBs bookings (private)"), sheet = book.getSheets()[0];
    id = book.getId();
    sheet.setName("Bookings");
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.getRange(2, 2, 998, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["Waiting", "Confirmed", "Cancelled"], true).setAllowInvalid(false).build());
    store.setProperty("PRIVATE_ID", id);
  }
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "statusChanged"))
    ScriptApp.newTrigger("statusChanged").forSpreadsheet(id).onEdit().create();
  Logger.log("Ready. Your private bookings sheet: " + SpreadsheetApp.openById(id).getUrl());
}

const plain = s => String(s == null ? "" : s).trim().replace(/\s+/g, " ");
const same = s => plain(s).toLowerCase();
const num = s => Number(String(s || "").replace(/[^\d.]/g, "")) || 0;
const asText = s => "'" + plain(s);   // the ' stops a sheet reading what a customer typed as a formula
const dayNumber = s => { const p = s.split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const human = s => { const p = s.split("-").map(Number); return `${p[2]} ${MONTHS[p[1] - 1]} ${p[0]}`; };
const money = n => "KSh " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const today = () => Utilities.formatDate(new Date(), ZONE, "yyyy-MM-dd");

// Same rules as the website: a date that could mean two things is never guessed.
function readDate(s) {
  let m, y, mo, d;
  s = plain(s);
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [, y, mo, d] = m;
  else if ((m = s.match(/^(?:[a-z]+,? )?(\d{1,2})[ -]([a-z]{3})[a-z]*\.?,?[ -](\d{4})$/i))) { [, d, mo, y] = m; mo = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(mo.toLowerCase()) / 3 + 1; }
  else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) {
    [, d, mo, y] = m;
    if (+mo > 12) [d, mo] = [mo, d]; else if (+d <= 12 && d !== mo) return "";
  } else return "";
  const x = new Date(Date.UTC(+y, mo - 1, +d));
  if (x.getUTCFullYear() !== +y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== +d) return "";
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

// 0712 345 678, 712345678 and +254 712 345 678 all become 254712345678.
function readPhone(s) {
  const typed = plain(s);
  if (!/^\+?[\d\s()-]+$/.test(typed)) return "";
  let d = typed.replace(/\D/g, "").replace(/^00/, "");
  if (/^0[17]\d{8}$/.test(d)) d = "254" + d.slice(1);
  else if (/^[17]\d{8}$/.test(d) && typed[0] !== "+") d = "254" + d;
  if (d.startsWith("254")) return /^254[17]\d{8}$/.test(d) ? d : "";
  return /^[1-9]\d{8,14}$/.test(d) ? d : "";
}

function rowsOf(sheet) {
  const [head, ...rows] = sheet.getDataRange().getDisplayValues(), names = head.map(same);
  return rows.map((r, i) => Object.assign({ row: i + 2 }, ...names.map((n, k) => (n ? { [n]: plain(r[k]) } : {}))));
}
const publicTab = name => SpreadsheetApp.openById(PUBLIC_ID).getSheetByName(name);
const privateTab = () => SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("PRIVATE_ID")).getSheetByName("Bookings");

// Is this home booked on any of these nights? "unsure" means a row for it could not be read.
function clash(rows, home, from, to) {
  let unsure = false;
  for (const r of rows) {
    if (same(r.home) !== same(home)) continue;
    const a = readDate(r["check in"]), b = readDate(r["check out"]);
    if (!a || !b || b <= a) unsure = true;
    else if (from < b && to > a) return "taken";
  }
  return unsure ? "unsure" : "";
}

function holdNights(sheet, number, home, from, to) {
  const head = sheet.getRange(1, 1, 1, Math.max(4, sheet.getLastColumn())).getDisplayValues()[0].map(same);
  let col = head.indexOf("booking") + 1;
  if (!col) { col = head.lastIndexOf(head.filter(Boolean).pop()) + 2; sheet.getRange(1, col).setValue("Booking"); }
  const at = n => head.indexOf(n) + 1, used = rowsOf(sheet).filter(r => r.home || r["check in"] || r["check out"]);
  const row = used.length ? used[used.length - 1].row + 1 : 2;
  sheet.getRange(row, at("check in")).setNumberFormat("d mmm yyyy").setValue(human(from));
  sheet.getRange(row, at("check out")).setNumberFormat("d mmm yyyy").setValue(human(to));
  sheet.getRange(row, col).setValue(number);
  sheet.getRange(row, at("home")).setValue(home);
}
function freeNights(sheet, number) {
  rowsOf(sheet).filter(r => r.booking === number).reverse().forEach(r => sheet.deleteRow(r.row));
}

class Sorry extends Error { constructor(why, message) { super(message); this.why = why; } }

function book(ask) {
  const home = plain(ask.home).slice(0, 100), name = plain(ask.name).slice(0, 80), phone = readPhone(ask.phone);
  const from = String(ask.from), to = String(ask.to), guests = Number(ask.guests), request = plain(ask.request).slice(0, 60);
  const good = s => /^\d{4}-\d\d-\d\d$/.test(s) && readDate(s) === s;
  if (ask.website) throw new Sorry("form", "This booking could not be sent.");   // a hidden box only robots fill in
  if (!name) throw new Sorry("form", "Please write your name.");
  if (!phone) throw new Sorry("phone", "Please check your phone number. Write it like 0712 345 678.");
  if (!good(from) || !good(to) || to <= from || from < today()) throw new Sorry("form", "Please check your dates.");
  const nights = dayNumber(to) - dayNumber(from);
  if (nights > MOST_NIGHTS) throw new Sorry("form", `For more than ${MOST_NIGHTS} nights, please ask us on WhatsApp.`);
  if (dayNumber(from) - dayNumber(today()) > MOST_DAYS_AHEAD) throw new Sorry("form", "Those dates are too far ahead. Please ask us on WhatsApp.");
  if (!/^[\w-]{8,60}$/.test(request)) throw new Sorry("form", "Please refresh the page and try again.");

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Sorry("busy", "Many people are booking right now. Please press the button again.");
  let done;
  try {
    const priv = privateTab(), past = rowsOf(priv);
    // The same request sent twice (a weak signal, a double tap) is one booking.
    const before = past.find(r => r.request === request);
    if (before) return { number: before.booking, total: num(before.total), nights: num(before.nights) };

    const h = rowsOf(publicTab("Homes")).find(r => same(r.home) === same(home));
    if (!h || /^(no|n|hide|false)$/i.test(h.show || "")) throw new Sorry("gone", "This home is no longer on the site.");
    if (!(guests >= 1 && guests <= num(h.guests) && guests % 1 === 0)) throw new Sorry("form", `${h.home} takes up to ${num(h.guests)} guests.`);
    const total = nights * num(h.price);
    if (total !== Number(ask.total)) throw new Sorry("price", "The price has changed. Please look at the new total, then press the button again.");
    const dates = publicTab("Booked dates"), state = clash(rowsOf(dates), h.home, from, to);
    if (state === "taken") throw new Sorry("taken", "Someone has just booked some of those nights. Please choose other dates.");

    const now = Utilities.formatDate(new Date(), ZONE, "d MMM yyyy HH:mm"), day = now.slice(0, -6);
    if (past.filter(r => r.phone === "+" + phone && r.status === "Waiting").length >= MOST_WAITING_PER_PHONE) throw new Sorry("limit", "You already have bookings waiting for an answer. Please ask us on WhatsApp.");
    if (past.filter(r => r["booked on"].startsWith(day + " ")).length >= MOST_A_DAY) throw new Sorry("limit", "Online booking is full for today. Please ask us on WhatsApp.");

    const store = PropertiesService.getScriptProperties(), count = Number(store.getProperty("LAST") || 100) + 1;
    store.setProperty("LAST", String(count));
    const number = "VB" + count, row = past.filter(r => r.booking).reduce((n, r) => Math.max(n, r.row), 1) + 1;
    const chat = `https://wa.me/${phone}?text=${encodeURIComponent(`Hello ${name}, this is Voi BnBs about booking ${number}: ${h.home}, ${human(from)} to ${human(to)}. `)}`;
    priv.getRange(row, 1, 1, COLUMNS.length).setValues([[number, "Waiting", asText(h.home), asText(h.host), asText(human(from)), asText(human(to)), nights, guests, total ? asText(money(total)) : "Ask", asText(name), "'+" + phone, asText(now), `=HYPERLINK("${chat}","WhatsApp")`, asText(request)]]);
    try { holdNights(dates, number, h.home, from, to); }
    catch (e) { freeNights(dates, number); priv.deleteRow(row); throw e; }
    SpreadsheetApp.flush();
    done = { number, total, nights, home: h.home, host: h.host, state, name, phone, from, to, guests, chat };
  } finally { lock.releaseLock(); }

  // The booking is safe by now, so a problem with the email must not undo it.
  try { tellOwner(done); } catch (e) { console.error("The email for " + done.number + " was not sent: " + e); }
  return { number: done.number, total: done.total, nights: done.nights };
}

function tellOwner(b) {
  const lines = [
    `${b.name} wants to book ${b.home}.`,
    "",
    `Host: ${b.host}`,
    `Check in: ${human(b.from)}`,
    `Check out: ${human(b.to)} (${b.nights} ${b.nights === 1 ? "night" : "nights"})`,
    `Guests: ${b.guests}`,
    `Total shown: ${b.total ? money(b.total) : "ask for price"}`,
    `Phone: +${b.phone}`,
    "",
    ...(b.state === "unsure" ? ["Take care: some booked dates for this home in the sheet could not be read, so check that these nights are free.", ""] : []),
    "The nights are held. What to do now:",
    `1. Ask ${b.host} if the home is free.`,
    "2. In your private sheet, change the status to Confirmed or Cancelled. Cancelled opens the nights again.",
    `3. Tell the customer on WhatsApp: ${b.chat}`,
    "",
    `Your private sheet: ${privateTab().getParent().getUrl()}`
  ];
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), `New booking ${b.number}: ${b.home}, ${human(b.from)} to ${human(b.to)}`, lines.join("\n"));
}

// Runs when you change something in the private sheet.
function statusChanged(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== "Bookings" || e.range.getColumn() > 2 || e.range.getLastColumn() < 2) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const dates = publicTab("Booked dates");
    for (const b of rowsOf(sheet).filter(r => r.booking && r.row >= e.range.getRow() && r.row <= e.range.getLastRow())) {
      const held = rowsOf(dates).some(r => r.booking === b.booking);
      if (b.status === "Cancelled") { if (held) freeNights(dates, b.booking); }
      else if ((b.status === "Waiting" || b.status === "Confirmed") && !held) {
        // Bringing back a cancelled booking only works if nobody took the nights.
        const from = readDate(b["check in"]), to = readDate(b["check out"]);
        if (clash(rowsOf(dates), b.home, from, to) === "taken") {
          sheet.getRange(b.row, 2).setValue("Cancelled");
          sheet.getParent().toast(`${b.booking} stays cancelled. Someone else now has some of those nights.`);
        } else holdNights(dates, b.booking, b.home, from, to);
      }
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
}

const answer = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doPost(e) {
  try { return answer(Object.assign({ ok: true }, book(JSON.parse(e.postData.contents)))); }
  catch (err) {
    if (err instanceof Sorry) return answer({ ok: false, why: err.why, message: err.message });
    console.error(err && err.stack || err);
    return answer({ ok: false, why: "error", message: "Something went wrong on our side. Please ask us on WhatsApp." });
  }
}
function doGet() { return answer({ ok: true, desk: "Voi BnBs" }); }
