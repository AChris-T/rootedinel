/** Everything specific to the couple lives here. */
export const wedding = {
  partnerOne: "Oluwaferanmi",
  partnerTwo: "Oluwatimilehin",
  dateLabel: "Saturday, 27 February 2027",
  /** YYYYMMDD, used for the calendar file. `dayAfter` is the all-day event's end. */
  date: "20270227",
  dayAfter: "20270228",
  venue: "Sambeatz Hotel",
  town: "Ilesa, Osun State",
  address: "1-6, Tony Igbaroola Close, Omi Asoro, Imo, Ilesa, Osun State",
  hashtag: "#RootedinEl'27",
};

/**
 * Photos that take turns in the hero arch; the first is shown when motion is off.
 * x, y and width place each 2:3 photo in the 774 x 845 arch so faces stay clear
 * of the curve and the flowers.
 */
export const archPhotos = [
  { src: "/photos/embrace-mono.webp", x: 28, y: 28, width: 800 },
  { src: "/photos/smile-mono.webp", x: -36, y: -90, width: 800 },
  { src: "/photos/ring-mono.webp", x: 8, y: -135, width: 760 },
  { src: "/photos/together-mono.webp", x: -118, y: -106, width: 1100 },
  { src: "/photos/hands-mono.webp", x: 4, y: -280, width: 800 },
];

const [weekday, day, month, year] = wedding.dateLabel.replace(",", "").split(" ");
export const dateParts = { weekday, day, month, year };

export const outfits = [
  { name: "Choco Brown", fabric: "/satin-choco.webp" },
  { name: "Champagne Gold", fabric: "/satin-gold.webp" },
];

export const gift = { accountNumber: "0234785929", bank: "GTB", accountName: "Happiness Olugbenga" };

export type Wish = { name: string; note?: string; photos: string[] };

/** Photos are from Unsplash, free to use under the Unsplash licence. */
export const wishlist: Wish[] = [
  { name: "Cash", photos: ["/wishlist/cash.webp"] },
  { name: "Freezer", photos: ["/wishlist/freezer.webp"] },
  { name: "Car", note: "Toyota Corolla or Toyota RAV4", photos: ["/wishlist/corolla.webp", "/wishlist/rav4.webp"] },
  { name: "Air fryer", photos: ["/wishlist/air-fryer.webp"] },
  { name: "Washing machine", photos: ["/wishlist/washing-machine.webp"] },
  { name: "Generator", photos: ["/wishlist/generator.webp"] },
  { name: "Rechargeable standing fan", photos: ["/wishlist/standing-fan.webp"] },
  { name: "Microwave", photos: ["/wishlist/microwave.webp"] },
  { name: "Solar/Inverter system", photos: ["/wishlist/solar.webp"] },
  { name: "Smart TV", photos: ["/wishlist/smart-tv.webp"] },
];

export const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${wedding.venue}, ${wedding.address}`,
)}`;

export const monogram = `${wedding.partnerOne[0]} & ${wedding.partnerTwo[0]}`;

export const calendarHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "BEGIN:VEVENT",
    `UID:wedding-${wedding.date}@invitation`,
    "DTSTAMP:20270101T000000Z",
    `DTSTART;VALUE=DATE:${wedding.date}`,
    `DTEND;VALUE=DATE:${wedding.dayAfter}`,
    `SUMMARY:${wedding.partnerOne} & ${wedding.partnerTwo}'s wedding`,
    // Commas separate values in calendar files, so they must be escaped.
    `LOCATION:${`${wedding.venue}, ${wedding.address}`.replaceAll(",", "\\,")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n"),
)}`;
