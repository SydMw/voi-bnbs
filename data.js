// Everything about the business, the hosts and the homes is in this file.
// All of it is SAMPLE content until the client sends the real details.
const SITE = {
  name: "Voi BnBs",
  draft: true,                // true lets the samples show if the sheet fails
  whatsapp: "254727913094",   // gets every booking request. The client's number, like 254712345678
  phone: "",
  email: "",
  // "office": every booking request goes to the client's WhatsApp.
  // "host": it goes to that host's own WhatsApp (add a whatsapp number to each host).
  requestsGoTo: "office",
  showPrices: true,           // false shows "Ask for price"
  // The sheet itself. While it is shared as "Anyone with the link, Viewer", changes show within seconds.
  // If it cannot be read, the site uses the two published links below, which run about 5 minutes late.
  sheet: { id: "1HywQWaaWzQEHEKSydI5DWLGifvGzyUgRFc29PBMPm9c", homes: "448911216", dates: "1406582502" },
  // Online booking. link: the web app address from Google (see booking-script.gs).
  // While open is false guests ask on WhatsApp, and only a home's page ending in &try shows the booking form.
  booking: { link: "", open: false },
  checkEvery: 60,             // seconds between checks while someone has a page open
  // The Google Sheet: File, Share, Publish to web, pick ONE tab, pick CSV, copy the link.
  // While homesSheet is empty the site uses the HOMES list below.
  homesSheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTeSdQaY5ykQgyMGMnXPVO91ocPJVVUaqtDy9vjL3vCO61IM-yACcu8T9oTM_bDoy-Tbs5P9WCWZQ6V/pub?gid=448911216&single=true&output=csv", // link for the Homes tab
  datesSheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTeSdQaY5ykQgyMGMnXPVO91ocPJVVUaqtDy9vjL3vCO61IM-yACcu8T9oTM_bDoy-Tbs5P9WCWZQ6V/pub?gid=1406582502&single=true&output=csv" // link for the Booked dates tab. Never put guest names in it: it is public.
};

// To add a host: copy one block and give it a new id.
// doorPhoto: a picture of their front door. photo: a picture of the host, if they want one.
// Without a doorPhoto the site draws a door. Door shapes: arch, panel, double, glass, stable, carved
const HOSTS = [
  { id: "amina",  name: "Amina",  place: "Mwakingali, Voi",    door: "carved", color: "#0f7c86", doorPhoto: "door-amina.jpg", photo: "", whatsapp: "", about: "Amina has a family house and a small studio, and can arrange a cook if you ask early." },
  { id: "kamau",  name: "Kamau",  place: "Sofia, Voi",  door: "panel",  color: "#26337a", doorPhoto: "door-kamau.jpg", photo: "", whatsapp: "", about: "Kamau's apartments are used mostly by people in town for work." },
  { id: "wanjiru",name: "Wanjiru",place: "Birikani, Voi", door: "stable", color: "#b3123f", doorPhoto: "door-wanjiru.jpg", photo: "", whatsapp: "", about: "Wanjiru hosts families and small groups." },
  { id: "mwakio", name: "Mwakio", place: "Kaloleni, Voi",      door: "arch",   color: "#7a3b12", doorPhoto: "door-mwakio.jpg", photo: "", whatsapp: "", about: "Mwakio hosts guests stopping in Voi on the way to the park or the coast." },
  { id: "chebet", name: "Chebet", place: "Ikanga, Voi",   door: "double", color: "#e0a100", doorPhoto: "door-chebet.jpg", photo: "", whatsapp: "", about: "Chebet has two homes, one of them big enough for a family." },
  { id: "njeri",  name: "Njeri",  place: "Mwakingali, Voi",  door: "glass",  color: "#3b1a45", doorPhoto: "door-njeri.jpg", photo: "", whatsapp: "", about: "Njeri hosts people who come to Voi for a quiet few days." }
];

// Used only while there is no Google Sheet link above.
// To add a home: copy one block, give it a new id and use the id of its host.
// scene: beach, city, cottage or savannah (the drawing shown until photos are added)
// The photos now are free stand-ins from StockSnap (CC0), not the real homes.
// photos: file names inside the photos folder, best one first
// booked: [check in, check out]. The check out day is free for the next guest.
const HOMES = [
  { id: "mbuyu-house", host: "amina", name: "Mbuyu House", place: "Mwakingali, Voi", type: "Whole house", scene: "cottage", guests: 6, beds: 3, baths: 2, price: 9500, photos: ["bahari-cottage.jpg"], has: ["Wi-Fi", "Kitchen", "Parking", "Garden"], about: "A three bedroom house with a shaded veranda for the evenings.", booked: [["2027-01-08", "2027-01-12"]] },
  { id: "maua-studio", host: "amina", name: "Maua Studio", place: "Mwakingali, Voi", type: "Studio", scene: "city", guests: 2, beds: 1, baths: 1, price: 3500, photos: ["mnazi-room.jpg"], has: ["Wi-Fi", "Kitchenette", "Fan"], about: "A small studio for two with its own entrance.", booked: [] },
  { id: "tembo-one-bedroom", host: "kamau", name: "Tembo One Bedroom", place: "Sofia, Voi", type: "Apartment", scene: "city", guests: 2, beds: 1, baths: 1, price: 4500, photos: ["kilimani-one.jpg"], has: ["Wi-Fi", "Kitchen", "Desk", "Parking"], about: "A one bedroom apartment with a bright living room.", booked: [["2027-01-04", "2027-01-09"]] },
  { id: "twiga-two-bedroom", host: "kamau", name: "Twiga Two Bedroom", place: "Sofia, Voi", type: "Apartment", scene: "city", guests: 4, beds: 2, baths: 2, price: 7000, photos: ["westlands-two.jpg"], has: ["Wi-Fi", "Kitchen", "Parking"], about: "Two bedrooms, each with its own bathroom.", booked: [] },
  { id: "pundamilia-studio", host: "kamau", name: "Pundamilia Studio", place: "Kaloleni, Voi", type: "Studio", scene: "city", guests: 2, beds: 1, baths: 1, price: 3000, photos: ["south-b-studio.jpg"], has: ["Wi-Fi", "Kitchenette", "Parking"], about: "A simple studio with a table to eat or work at.", booked: [["2027-01-15", "2027-01-20"]] },
  { id: "simba-house", host: "wanjiru", name: "Simba House", place: "Birikani, Voi", type: "Whole house", scene: "cottage", guests: 8, beds: 4, baths: 3, price: 12000, photos: ["lake-house.jpg"], has: ["Wi-Fi", "Kitchen", "Parking", "Garden"], about: "A four bedroom house with a big living room for groups.", booked: [["2027-01-01", "2027-01-04"]] },
  { id: "acacia-cabin", host: "wanjiru", name: "Acacia Cabin", place: "Birikani, Voi", type: "Cabin", scene: "savannah", guests: 3, beds: 2, baths: 1, price: 5500, photos: ["acacia-cabin.jpg"], has: ["Kitchen", "Parking", "Garden"], about: "A wooden cabin with two beds and an outdoor seat.", booked: [] },
  { id: "voi-one", host: "mwakio", name: "Kasigau One Bedroom", place: "Kaloleni, Voi", type: "Apartment", scene: "savannah", guests: 2, beds: 1, baths: 1, price: 4000, photos: ["voi-one.jpg"], has: ["Wi-Fi", "Kitchen", "Parking"], about: "A one bedroom apartment for a stop on a long journey.", booked: [["2027-01-10", "2027-01-13"]] },
  { id: "familia-house", host: "chebet", name: "Familia House", place: "Ikanga, Voi", type: "Whole house", scene: "cottage", guests: 6, beds: 3, baths: 2, price: 8000, photos: ["milimani-family.jpg"], has: ["Wi-Fi", "Kitchen", "Parking", "Garden"], about: "A family house with a fenced garden.", booked: [] },
  { id: "swala-studio", host: "chebet", name: "Swala Studio", place: "Ikanga, Voi", type: "Studio", scene: "city", guests: 2, beds: 1, baths: 1, price: 2800, photos: ["nakuru-studio.jpg"], has: ["Wi-Fi", "Kitchenette"], about: "A studio for one or two people.", booked: [] },
  { id: "kilima-cottage", host: "njeri", name: "Kilima Cottage", place: "Mwakingali, Voi", type: "Cottage", scene: "savannah", guests: 4, beds: 2, baths: 1, price: 6500, photos: ["mountain-cottage.jpg"], has: ["Wi-Fi", "Kitchen", "Parking"], about: "A two bedroom cottage with big windows.", booked: [["2027-01-22", "2027-01-25"]] }
];
