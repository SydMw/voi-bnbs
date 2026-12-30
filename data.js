// Everything about the business, the hosts and the homes is in this file.
// All of it is SAMPLE content until the client sends the real details.
const SITE = {
  name: "Voi BnBs",
  draft: true,                // false removes the draft bar
  whatsapp: "254727913094",   // gets every booking request. The client's number, like 254712345678
  phone: "",
  email: "",
  // "office": every booking request goes to the client's WhatsApp.
  // "host": it goes to that host's own WhatsApp (add a whatsapp number to each host).
  requestsGoTo: "office",
  showPrices: true,           // false shows "Ask for price"
  // The Google Sheet: File, Share, Publish to web, pick ONE tab, pick CSV, copy the link.
  // While homesSheet is empty the site uses the HOMES list below.
  homesSheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTeSdQaY5ykQgyMGMnXPVO91ocPJVVUaqtDy9vjL3vCO61IM-yACcu8T9oTM_bDoy-Tbs5P9WCWZQ6V/pub?gid=448911216&single=true&output=csv", // link for the Homes tab
  datesSheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTeSdQaY5ykQgyMGMnXPVO91ocPJVVUaqtDy9vjL3vCO61IM-yACcu8T9oTM_bDoy-Tbs5P9WCWZQ6V/pub?gid=1406582502&single=true&output=csv" // link for the Booked dates tab. Never put guest names in it: it is public.
};

// To add a host: copy one block and give it a new id.
// doorPhoto: a picture of their front door. photo: a picture of the host, if they want one.
// Without a doorPhoto the site draws a door. Door shapes: arch, panel, double, glass, stable, carved
const HOSTS = [
  { id: "amina",  name: "Amina",  place: "Diani",    door: "carved", color: "#0f7c86", doorPhoto: "door-amina.jpg", photo: "", whatsapp: "", about: "Amina looks after two homes a short walk from the beach and can arrange a cook if you ask early." },
  { id: "kamau",  name: "Kamau",  place: "Nairobi",  door: "panel",  color: "#26337a", doorPhoto: "door-kamau.jpg", photo: "", whatsapp: "", about: "Kamau has three apartments in Nairobi, used mostly by people in town for work." },
  { id: "wanjiru",name: "Wanjiru",place: "Naivasha", door: "stable", color: "#b3123f", doorPhoto: "door-wanjiru.jpg", photo: "", whatsapp: "", about: "Wanjiru hosts families and small groups near the lake." },
  { id: "mwakio", name: "Mwakio", place: "Voi",      door: "arch",   color: "#7a3b12", doorPhoto: "door-mwakio.jpg", photo: "", whatsapp: "", about: "Mwakio hosts guests stopping in Voi on the way to the park or the coast." },
  { id: "chebet", name: "Chebet", place: "Nakuru",   door: "double", color: "#e0a100", doorPhoto: "door-chebet.jpg", photo: "", whatsapp: "", about: "Chebet has two homes in Nakuru, one of them big enough for a family." },
  { id: "njeri",  name: "Njeri",  place: "Nanyuki",  door: "glass",  color: "#3b1a45", doorPhoto: "door-njeri.jpg", photo: "", whatsapp: "", about: "Njeri hosts people who come to Nanyuki for the cool air and the mountain." }
];

// Used only while there is no Google Sheet link above.
// To add a home: copy one block, give it a new id and use the id of its host.
// scene: beach, city, cottage or savannah (the drawing shown until photos are added)
// The photos now are free stand-ins from StockSnap (CC0), not the real homes.
// photos: file names inside the photos folder, best one first
// booked: [check in, check out]. The check out day is free for the next guest.
const HOMES = [
  { id: "bahari-cottage", host: "amina", name: "Bahari Cottage", place: "Diani", type: "Whole house", scene: "beach", guests: 6, beds: 3, baths: 2, price: 9500, photos: ["bahari-cottage.jpg"], has: ["Wi-Fi", "Kitchen", "Parking", "Garden"], about: "A three bedroom house with a shaded veranda and a garden.", booked: [["2027-01-08","2027-01-12"]] },
  { id: "mnazi-room", host: "amina", name: "Mnazi Studio", place: "Diani", type: "Studio", scene: "beach", guests: 2, beds: 1, baths: 1, price: 4500, photos: ["mnazi-room.jpg"], has: ["Wi-Fi", "Kitchenette", "Fan"], about: "A small studio for two with its own entrance.", booked: [] },
  { id: "kilimani-one", host: "kamau", name: "Kilimani One Bedroom", place: "Nairobi", type: "Apartment", scene: "city", guests: 2, beds: 1, baths: 1, price: 5500, photos: ["kilimani-one.jpg"], has: ["Wi-Fi", "Kitchen", "Lift", "Desk"], about: "A one bedroom apartment with a desk by the window.", booked: [["2027-01-04","2027-01-09"]] },
  { id: "westlands-two", host: "kamau", name: "Westlands Two Bedroom", place: "Nairobi", type: "Apartment", scene: "city", guests: 4, beds: 2, baths: 2, price: 8000, photos: ["westlands-two.jpg"], has: ["Wi-Fi", "Kitchen", "Lift", "Parking"], about: "Two bedrooms, each with its own bathroom.", booked: [] },
  { id: "south-b-studio", host: "kamau", name: "South B Studio", place: "Nairobi", type: "Studio", scene: "city", guests: 2, beds: 1, baths: 1, price: 3500, photos: ["south-b-studio.jpg"], has: ["Wi-Fi", "Kitchenette", "Parking"], about: "A simple studio on a quiet street.", booked: [["2027-01-15","2027-01-20"]] },
  { id: "lake-house", host: "wanjiru", name: "Kiboko House", place: "Naivasha", type: "Whole house", scene: "cottage", guests: 8, beds: 4, baths: 3, price: 14000, photos: ["lake-house.jpg"], has: ["Wi-Fi", "Kitchen", "Parking", "Fireplace", "Garden"], about: "A four bedroom house with a long table and a fireplace.", booked: [["2027-01-01","2027-01-04"]] },
  { id: "acacia-cabin", host: "wanjiru", name: "Acacia Cabin", place: "Naivasha", type: "Cabin", scene: "cottage", guests: 3, beds: 2, baths: 1, price: 6500, photos: ["acacia-cabin.jpg"], has: ["Kitchen", "Parking", "Garden"], about: "A wooden cabin with two beds and an outdoor seat.", booked: [] },
  { id: "voi-one", host: "mwakio", name: "Kasigau One Bedroom", place: "Voi", type: "Apartment", scene: "savannah", guests: 2, beds: 1, baths: 1, price: 4000, photos: ["voi-one.jpg"], has: ["Wi-Fi", "Kitchen", "Parking"], about: "A one bedroom apartment for a stop on a long journey.", booked: [["2027-01-10","2027-01-13"]] },
  { id: "milimani-family", host: "chebet", name: "Milimani Family House", place: "Nakuru", type: "Whole house", scene: "cottage", guests: 6, beds: 3, baths: 2, price: 8500, photos: ["milimani-family.jpg"], has: ["Wi-Fi", "Kitchen", "Parking", "Garden"], about: "A family house with a fenced garden.", booked: [] },
  { id: "nakuru-studio", host: "chebet", name: "Menengai Studio", place: "Nakuru", type: "Studio", scene: "city", guests: 2, beds: 1, baths: 1, price: 3000, photos: ["nakuru-studio.jpg"], has: ["Wi-Fi", "Kitchenette"], about: "A studio for one or two people.", booked: [] },
  { id: "mountain-cottage", host: "njeri", name: "Mlima Cottage", place: "Nanyuki", type: "Cottage", scene: "savannah", guests: 4, beds: 2, baths: 1, price: 7500, photos: ["mountain-cottage.jpg"], has: ["Wi-Fi", "Kitchen", "Parking", "Fireplace"], about: "A two bedroom cottage with a fireplace for cold evenings.", booked: [["2027-01-22","2027-01-25"]] }
];
