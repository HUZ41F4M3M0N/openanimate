// OpenAnimate design specs — business / life family (1000+ expansion, Step 3).
// Spec data only: plain JSON-serializable objects consumed by the generic
// design renderer. Generic labels only — no invented facts, prices, brand
// names or logos.
//
// Composition: exactly 220 specs = 44 types x 5 arrangements each.
//   110 business  (22 types)   45 education (9 types)
//    30 sports    ( 6 types)   35 travel    (7 types)
// Each type carries a pool of 5 sensible card shapes; its 5 arrangements
// each take a different shape, and arrangement choice is seeded per type so
// same-kind types land on different arrangement subsets. Sibling variants
// always differ in at least two visible axes (character position and card
// shape, usually zone/align/caption too) — never colour alone. Names match
// their parameters (the arrangement name states the character placement).
//
// Collision safety is baked into the arrangement table: a left card pairs
// with a right-side character and vice versa, bottom cards never sit over
// a bottom-centre/big-centre character, and top cards never sit over a
// top-placed character.

// Arrangement table: [idSuffix, name, charPos, zone, align, cap].
// charPos = where the character stands; zone = where the card sits.
const ARRANGEMENTS = [
  ["presenter-right", "Presenter Right", "right", "left", "left", "bottom"],
  ["presenter-left", "Presenter Left", "left", "right", "right", "bottom"],
  ["peek-right-banner", "Peek Right Banner", "peek-right", "top-wide", "left", "bottom"],
  ["peek-left-banner", "Peek Left Banner", "peek-left", "top-wide", "right", "bottom"],
  ["duo-top-card", "Duo Top Card", "duo", "top", "centre", "boxed"],
  ["corner-host", "Corner Host", "corner", "centre", "centre", "bottom"],
  ["tiny-left-wide", "Tiny Left Wide Card", "tiny-left", "bottom-wide", "right", "top"],
  ["tiny-right-wide", "Tiny Right Wide Card", "tiny-right", "bottom-wide", "left", "top"],
  ["big-centre-top", "Big Centre Top Card", "big-centre", "top", "centre", "karaoke"],
  ["small-left-tall", "Small Left Tall Panel", "small-left", "right-tall", "left", "side"],
  ["small-right-tall", "Small Right Tall Panel", "small-right", "left-tall", "left", "side"],
  ["top-left-host", "Top Left Host", "top-left", "bottom", "right", "boxed"],
  ["top-right-host", "Top Right Host", "top-right", "bottom-wide", "left", "boxed"],
  ["centre-stage", "Centre Stage Card", "centre", "bottom", "centre", "side"],
  ["bottom-centre-banner", "Bottom Centre Banner", "bottom-centre", "top-wide", "centre", "karaoke"],
  ["duo-centre-card", "Duo Centre Card", "duo", "centre", "centre", "top"],
  ["top-host", "Top Host", "top", "bottom", "centre", "boxed"],
];

const ZONE_PHRASE = {
  top: "card across the top",
  bottom: "card across the bottom",
  left: "card on the left",
  right: "card on the right",
  centre: "card centre stage",
  "top-wide": "wide banner across the top",
  "bottom-wide": "wide card across the bottom",
  "left-tall": "tall panel on the left",
  "right-tall": "tall panel on the right",
};

const CHAR_PHRASE = {
  centre: "centre stage",
  left: "on the left",
  right: "on the right",
  corner: "tiny in the corner",
  "tiny-left": "tiny at bottom-left",
  "tiny-right": "tiny at bottom-right",
  top: "up top",
  duo: "as a duo below",
  "big-centre": "big in the centre",
  "small-left": "small on the left",
  "small-right": "small on the right",
  "peek-left": "peeking from the left",
  "peek-right": "peeking from the right",
  "top-left": "hosting from top-left",
  "top-right": "hosting from top-right",
  "bottom-centre": "bottom-centre",
};

const CAP_PHRASE = {
  bottom: "along the bottom",
  top: "along the top",
  boxed: "in a caption box",
  side: "down the side",
  karaoke: "karaoke-style",
};

// Type tables: [slug, baseName, kind, icon, label, shapes[5], tags].
// Shapes are the card treatments that suit that kind of content.
const GROUPS = [
  {
    category: "business",
    prefix: "biz",
    types: [
      ["cafe-menu", "Cafe Menu", "menu", "☕", "MENU", ["panel", "chalk", "notebook", "arch", "sticky"], ["cafe", "food"]],
      ["restaurant-menu", "Restaurant Menu", "menu", "🍽️", "MENU", ["magazine", "panel", "frame-double", "rounded", "book"], ["restaurant", "food"]],
      ["bakery-price", "Bakery Price Board", "price", "🥐", "PRICE LIST", ["chalk", "pricetag", "panel", "sticky", "signpost"], ["bakery", "prices"]],
      ["salon-price", "Salon Price List", "price", "✂️", "PRICE LIST", ["magazine", "arch", "glass", "frame-double", "panel"], ["salon", "prices"]],
      ["shop-sale", "Shop Sale", "sale", "🏷️", "SALE", ["pricetag", "megaphone", "billboard", "ribbon", "tag"], ["shop", "promo"]],
      ["special-offer", "Special Offer", "offer", "🎁", "SPECIAL OFFER", ["ribbon", "bubble", "arch", "hex", "glass"], ["promo", "deal"]],
      ["coupon-deal", "Coupon Deal", "coupon", "🎟️", "COUPON", ["ticket", "pricetag", "tag", "diagonal", "panel"], ["promo", "deal"]],
      ["customer-review", "Customer Review", "review", "⭐", "REVIEW", ["bubble", "chat", "rounded", "glass", "sticky"], ["social-proof", "stars"]],
      ["client-testimonial", "Client Testimonial", "testimonial", "💬", "TESTIMONIAL", ["bubble", "frame-double", "magazine", "panel", "arch"], ["social-proof", "quote"]],
      ["team-profile", "Team Profile", "profile", "👤", "PROFILE", ["rounded", "arch", "circle", "glass", "frame-double"], ["team", "people"]],
      ["staff-id", "Staff ID Card", "idcard", "🪪", "ID CARD", ["rounded", "panel", "glass", "hex", "tag"], ["team", "badge"]],
      ["recipe-card", "Recipe Card", "recipe", "🍳", "RECIPE", ["notebook", "sticky", "photo", "panel", "book"], ["food", "cooking"]],
      ["invoice-summary", "Invoice Summary", "invoice", "📄", "INVOICE", ["panel", "notebook", "browser", "frame-double", "rounded"], ["billing", "paperwork"]],
      ["receipt-summary", "Receipt Summary", "receipt", "🧾", "RECEIPT", ["ticket", "panel", "sticky", "notebook", "tag"], ["billing", "paperwork"]],
      ["property-listing", "Property Listing", "listing", "🏠", "LISTING", ["photo", "panel", "browser", "magazine", "arch"], ["property", "home"]],
      ["product-listing", "Product Listing", "listing", "🛍️", "LISTING", ["browser", "phone", "photo", "rounded", "glass"], ["shop", "product"]],
      ["job-posting", "Job Posting", "job", "💼", "NOW HIRING", ["panel", "newspaper", "billboard", "sticky", "browser"], ["hiring", "work"]],
      ["business-event", "Business Event", "event", "📅", "EVENT", ["billboard", "magazine", "arch", "panel", "ribbon"], ["meetup", "announcement"]],
      ["appointment-booking", "Appointment Booking", "booking", "📆", "BOOKING", ["panel", "phone", "browser", "rounded", "sticky"], ["appointment", "schedule"]],
      ["opening-hours", "Opening Hours", "clock", "🕘", "OPENING HOURS", ["circle", "panel", "signpost", "glass", "arch"], ["hours", "shop"]],
      ["shop-calendar", "Shop Calendar", "calendar", "🗓️", "CALENDAR", ["panel", "notebook", "sticky", "browser", "frame-double"], ["dates", "schedule"]],
      ["store-location", "Store Location", "mappin", "📍", "FIND US", ["map", "signpost", "bubble", "photo", "panel"], ["location", "directions"]],
    ],
  },
  {
    category: "education",
    prefix: "edu",
    types: [
      ["lesson-board", "Lesson Board", "lesson", "📚", "LESSON", ["chalk", "whiteboard", "notebook", "panel", "book"], ["class", "teaching"]],
      ["flashcard-drill", "Flashcard Drill", "flashcard", "🃏", "FLASHCARD", ["rounded", "sticky", "panel", "arch", "hex"], ["study", "memory"]],
      ["worksheet-practice", "Worksheet Practice", "worksheet", "✏️", "WORKSHEET", ["notebook", "panel", "sticky", "frame-double", "book"], ["practice", "homework"]],
      ["class-timetable", "Class Timetable", "timetable", "🗓️", "TIMETABLE", ["panel", "whiteboard", "notebook", "browser", "sticky"], ["schedule", "class"]],
      ["certificate-award", "Certificate Award", "certificate-card", "🎓", "CERTIFICATE", ["certificate", "frame-double", "ribbon", "arch", "panel"], ["award", "achievement"]],
      ["school-calendar", "School Calendar", "calendar", "📅", "CALENDAR", ["notebook", "sticky", "browser", "whiteboard", "panel"], ["dates", "term"]],
      ["study-clock", "Study Clock", "clock", "⏰", "STUDY TIME", ["sticky", "glass", "hex", "circle", "panel"], ["study", "time"]],
      ["student-id", "Student ID Card", "idcard", "🎒", "STUDENT ID", ["rounded", "tag", "glass", "panel", "hex"], ["student", "badge"]],
      ["school-event", "School Event", "event", "📣", "SCHOOL EVENT", ["billboard", "sticky", "magazine", "arch", "ribbon"], ["assembly", "announcement"]],
    ],
  },
  {
    category: "sports",
    prefix: "sport",
    types: [
      ["match-scoreboard", "Match Scoreboard", "scoreboard", "🏆", "MATCH DAY", ["tv", "billboard", "panel", "diagonal", "hex"], ["match", "score"]],
      ["game-day-event", "Game Day Event", "event", "🏟️", "GAME DAY", ["ribbon", "arch", "panel", "billboard", "magazine"], ["match", "announcement"]],
      ["match-ticket", "Match Ticket", "ticket-card", "🎫", "MATCH TICKET", ["ticket", "tag", "panel", "diagonal", "rounded"], ["match", "stadium"]],
      ["player-profile", "Player Profile", "profile", "🏃", "PLAYER PROFILE", ["photo", "arch", "diagonal", "magazine", "frame-double"], ["player", "people"]],
      ["fixture-calendar", "Fixture Calendar", "calendar", "📅", "FIXTURES", ["panel", "browser", "sticky", "notebook", "tv"], ["fixtures", "dates"]],
      ["fan-review", "Fan Review", "review", "📣", "FAN REVIEW", ["comic", "sticky", "chat", "rounded", "bubble"], ["fans", "reaction"]],
    ],
  },
  {
    category: "travel",
    prefix: "trip",
    types: [
      ["boarding-pass", "Boarding Pass", "boarding", "✈️", "BOARDING PASS", ["ticket", "panel", "phone", "tag", "rounded"], ["flight", "airport"]],
      ["trip-itinerary", "Trip Itinerary", "itinerary", "🧳", "ITINERARY", ["notebook", "postcard", "panel", "map", "sticky"], ["plan", "journey"]],
      ["journey-ticket", "Journey Ticket", "ticket-card", "🚆", "TICKET", ["ticket", "tag", "diagonal", "panel", "postcard"], ["journey", "rail"]],
      ["route-map", "Route Map", "map-card", "🗺️", "ROUTE MAP", ["map", "postcard", "panel", "photo", "signpost"], ["route", "directions"]],
      ["destination-pin", "Destination Pin", "mappin", "📍", "DESTINATION", ["map", "bubble", "signpost", "photo", "postcard"], ["destination", "location"]],
      ["hotel-booking", "Hotel Booking", "booking", "🏨", "BOOKING", ["phone", "browser", "panel", "photo", "postcard"], ["hotel", "stay"]],
      ["travel-weather", "Travel Weather", "weather", "🌦️", "WEATHER", ["tv", "glass", "panel", "bubble", "postcard"], ["forecast", "trip"]],
    ],
  },
];

// Build: each type takes 5 arrangements (seeded stride through the table so
// neighbouring and same-kind types differ) and cycles its 5 shapes, so no
// two siblings share character position or card shape.
const specs = [];
let seed = 0;
for (const group of GROUPS) {
  for (const [slug, base, kind, icon, label, shapes, tags] of group.types) {
    for (let k = 0; k < 5; k++) {
      const [suffix, arrName, charPos, zone, align, cap] =
        ARRANGEMENTS[(seed * 3 + k * 5) % ARRANGEMENTS.length];
      const shape = shapes[(k + seed) % shapes.length];
      specs.push({
        id: `${group.prefix}-${slug}-${suffix}`,
        name: `${base} ${arrName}`,
        category: group.category,
        kind,
        charPos,
        zone,
        shape,
        align,
        cap,
        icon,
        label,
        tags: [kind, ...tags, shape, zone],
        blurb: `${base} in a ${shape} ${ZONE_PHRASE[zone]}, character ${CHAR_PHRASE[charPos]}, ${align}-aligned text, captions ${CAP_PHRASE[cap]}.`,
      });
    }
    seed++;
  }
}

export const BUSINESS_LIFE_SPECS = specs;
