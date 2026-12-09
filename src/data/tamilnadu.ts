export type TamilNaduCity =
  | "Chennai"
  | "Coimbatore"
  | "Madurai"
  | "Trichy"
  | "Salem"
  | "Tirunelveli";

export interface SeedRecommendation {
  name: string;
  city: TamilNaduCity;
  category:
    | "Venue"
    | "Catering"
    | "Decoration"
    | "Photography/Videography"
    | "Entertainment/Music"
    | "Transport/Accommodation"
    | "Gifts/Return gifts"
    | "Shopping/Malls";
  type: string;
  area: string;
  description: string;
  typicalCostRangeInr: string;
  bestFor: string[];
}

export const TAMIL_NADU_CITIES: TamilNaduCity[] = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Trichy",
  "Salem",
  "Tirunelveli",
];

/**
 * Curated Tamil Nadu grounding seed covering real well-known shopping hubs,
 * venue types, and traditional/regional catering styles across major TN cities.
 * Never includes unverified phone numbers, URLs, or ratings.
 */
export const TAMIL_NADU_SEED: SeedRecommendation[] = [
  // --- Chennai ---
  {
    name: "AC Kalyana Mandapam in Anna Nagar",
    city: "Chennai",
    category: "Venue",
    type: "Traditional AC Marriage & Banquet Hall",
    area: "Anna Nagar, Chennai",
    description:
      "Spacious air-conditioned hall with separate dining floor suited for weddings, engagements, and naming ceremonies.",
    typicalCostRangeInr: "₹65,000 - ₹1,50,000",
    bestFor: ["Wedding", "Engagement", "Naming ceremony", "Baby shower"],
  },
  {
    name: "Chennai Trade Centre Area Convention Hall",
    city: "Chennai",
    category: "Venue",
    type: "Large Convention & Expo Center",
    area: "Nandambakkam, Chennai",
    description:
      "Large-capacity convention spaces around Nandambakkam ideal for conferences, product launches, and college fests.",
    typicalCostRangeInr: "₹1,20,000 - ₹3,50,000",
    bestFor: ["Conference", "Product launch", "College fest"],
  },
  {
    name: "East Coast Road (ECR) Beachside Resort Lawn",
    city: "Chennai",
    category: "Venue",
    type: "Outdoor Lawn & Resort Venue",
    area: "ECR, Chennai",
    description:
      "Breezy coastal lawn setting suited for corporate offsites, milestone birthdays, and evening receptions.",
    typicalCostRangeInr: "₹80,000 - ₹2,20,000",
    bestFor: ["Corporate offsite", "Birthday", "Engagement"],
  },
  {
    name: "Traditional Mylapore Banana-Leaf Veg Catering",
    city: "Chennai",
    category: "Catering",
    type: "South Indian Pure-Veg Kalyana Virundhu",
    area: "Mylapore, Chennai",
    description:
      "Authentic multi-course banana-leaf meal with filter coffee, payasam, and traditional sweets.",
    typicalCostRangeInr: "₹450 - ₹850 per plate",
    bestFor: ["Wedding", "Naming ceremony", "Housewarming", "Pongal/Diwali celebration"],
  },
  {
    name: "T. Nagar & Ranganathan Street Silk & Gift Bazaar",
    city: "Chennai",
    category: "Shopping/Malls",
    type: "Heritage Textile & Wedding Shopping Hub",
    area: "T. Nagar, Chennai",
    description:
      "Famous hub for Kanchipuram silk sarees, brass return gifts, and bulk wedding apparel.",
    typicalCostRangeInr: "₹15,000 - ₹1,00,000",
    bestFor: ["Wedding", "Engagement", "Pongal/Diwali celebration"],
  },
  {
    name: "Phoenix Marketcity & Express Avenue Mall",
    city: "Chennai",
    category: "Shopping/Malls",
    type: "Major Shopping & Lifestyle Malls",
    area: "Velachery / Royapettah, Chennai",
    description:
      "One-stop destination for modern apparel, curated gift hampers, and corporate event vouchers.",
    typicalCostRangeInr: "₹10,000 - ₹75,000",
    bestFor: ["Birthday", "Product launch", "Corporate offsite"],
  },
  {
    name: "Mylapore Temple-Style Jasmine & Mango-Leaf Decor",
    city: "Chennai",
    category: "Decoration",
    type: "Traditional South Indian Floral Decor",
    area: "Mylapore / Alwarpet, Chennai",
    description:
      "Fresh jasmine garlands, banana-stem pillars, and brass lamp stage styling.",
    typicalCostRangeInr: "₹20,000 - ₹60,000",
    bestFor: ["Wedding", "Housewarming", "Pongal/Diwali celebration", "Naming ceremony"],
  },

  // --- Coimbatore ---
  {
    name: "CODISSIA Trade Fair Complex",
    city: "Coimbatore",
    category: "Venue",
    type: "Industrial & Conference Convention Center",
    area: "Avinashi Road, Coimbatore",
    description:
      "Premier Coimbatore venue for large conferences, expos, tech fests, and corporate gatherings.",
    typicalCostRangeInr: "₹90,000 - ₹2,50,000",
    bestFor: ["Conference", "Product launch", "College fest"],
  },
  {
    name: "RS Puram Boutique Banquet & Mandapam",
    city: "Coimbatore",
    category: "Venue",
    type: "Mid-Size AC Banquet Hall",
    area: "RS Puram, Coimbatore",
    description:
      "Central location with easy parking for family functions, baby showers, and milestone dinners.",
    typicalCostRangeInr: "₹45,000 - ₹1,10,000",
    bestFor: ["Wedding", "Baby shower", "Birthday", "Engagement"],
  },
  {
    name: "Kongunadu Traditional Vegetarian Catering",
    city: "Coimbatore",
    category: "Catering",
    type: "Regional Kongu Feast Catering",
    area: "Race Course / RS Puram, Coimbatore",
    description:
      "Known for Kongu-style pure veg spreads, arisi paruppu sadam, and warm hospitality.",
    typicalCostRangeInr: "₹400 - ₹750 per plate",
    bestFor: ["Wedding", "Housewarming", "Naming ceremony"],
  },
  {
    name: "Brookefields Mall & Prozone Mall",
    city: "Coimbatore",
    category: "Shopping/Malls",
    type: "Premier City Shopping Malls",
    area: "Krishnasamy Road / Sathy Road, Coimbatore",
    description:
      "Convenient for party outfits, return gift hampers, and electronics/gift vouchers.",
    typicalCostRangeInr: "₹8,000 - ₹50,000",
    bestFor: ["Birthday", "Corporate offsite", "Engagement"],
  },

  // --- Madurai ---
  {
    name: "KK Nagar & Anna Nagar AC Kalyana Mandapam",
    city: "Madurai",
    category: "Venue",
    type: "Traditional AC Marriage Hall",
    area: "KK Nagar, Madurai",
    description:
      "Well-connected neighborhood halls with dedicated dining halls for traditional ceremonies.",
    typicalCostRangeInr: "₹40,000 - ₹95,000",
    bestFor: ["Wedding", "Engagement", "Naming ceremony", "Baby shower"],
  },
  {
    name: "Madurai Virundhu & Jigarthanda Dessert Catering",
    city: "Madurai",
    category: "Catering",
    type: "Authentic Madurai Feast & Live Dessert Counter",
    area: "Town Hall / KK Nagar, Madurai",
    description:
      "Rich Madurai-style feast paired with a signature live Jigarthanda welcome counter.",
    typicalCostRangeInr: "₹380 - ₹700 per plate",
    bestFor: ["Wedding", "Pongal/Diwali celebration", "Birthday"],
  },
  {
    name: "Vishal De Mall & Vilakkuthoon Textile Market",
    city: "Madurai",
    category: "Shopping/Malls",
    type: "Modern Mall & Heritage Sungudi Silk Market",
    area: "Gokhale Road / Vilakkuthoon, Madurai",
    description:
      "Combines modern gifting stores with authentic Madurai Sungudi sarees and brassware.",
    typicalCostRangeInr: "₹8,000 - ₹60,000",
    bestFor: ["Wedding", "Pongal/Diwali celebration", "Housewarming"],
  },

  // --- Trichy ---
  {
    name: "Thillai Nagar & Cantonment Banquet Hall",
    city: "Trichy",
    category: "Venue",
    type: "City Center AC Banquet & Conference Hall",
    area: "Thillai Nagar / Cantonment, Trichy",
    description:
      "Accessible central halls near railway junction suited for weddings, seminars, and family events.",
    typicalCostRangeInr: "₹35,000 - ₹90,000",
    bestFor: ["Wedding", "Conference", "Engagement", "Birthday"],
  },
  {
    name: "Kaveri-Delta Traditional Sadya Catering",
    city: "Trichy",
    category: "Catering",
    type: "Classic South Indian Banana-Leaf Catering",
    area: "Srirangam / Thillai Nagar, Trichy",
    description:
      "Temple-town vegetarian banquet catering featuring traditional tiffin and lunch spreads.",
    typicalCostRangeInr: "₹350 - ₹650 per plate",
    bestFor: ["Wedding", "Naming ceremony", "Housewarming"],
  },
  {
    name: "Femina Shopping Mall & Chathiram Bazaar",
    city: "Trichy",
    category: "Shopping/Malls",
    type: "City Shopping Mall & Festive Bazaar",
    area: "Williams Road / Chathiram, Trichy",
    description:
      "Popular shopping stop for festive clothing, pooja items, and return gifts.",
    typicalCostRangeInr: "₹6,000 - ₹45,000",
    bestFor: ["Pongal/Diwali celebration", "Wedding", "Birthday"],
  },

  // --- Salem ---
  {
    name: "Five Roads & Fairlands Convention Hall",
    city: "Salem",
    category: "Venue",
    type: "Modern AC Banquet & Convention Venue",
    area: "Fairlands / Five Roads, Salem",
    description:
      "Spacious central venue suited for mid-to-large weddings, college fests, and corporate meets.",
    typicalCostRangeInr: "₹35,000 - ₹85,000",
    bestFor: ["Wedding", "Conference", "College fest", "Birthday"],
  },
  {
    name: "Salem Traditional Festive & Millet-Option Catering",
    city: "Salem",
    category: "Catering",
    type: "Regional South Indian Catering",
    area: "Five Roads, Salem",
    description:
      "Traditional feasts with optional healthy millet specials and seasonal mango desserts.",
    typicalCostRangeInr: "₹350 - ₹620 per plate",
    bestFor: ["Wedding", "Pongal/Diwali celebration", "Corporate offsite"],
  },
  {
    name: "Reliance Mall & Five Roads Silk Showrooms",
    city: "Salem",
    category: "Shopping/Malls",
    type: "Regional Mall & Salem Silk Hub",
    area: "Five Roads, Salem",
    description:
      "Known for Salem silk dhotis/sarees, wedding jewelry shopping, and modern gifts.",
    typicalCostRangeInr: "₹8,000 - ₹55,000",
    bestFor: ["Wedding", "Engagement", "Pongal/Diwali celebration"],
  },

  // --- Tirunelveli ---
  {
    name: "Palayamkottai & Vannarpettai AC Mandapam",
    city: "Tirunelveli",
    category: "Venue",
    type: "Traditional AC Marriage & Function Hall",
    area: "Palayamkottai / Vannarpettai, Tirunelveli",
    description:
      "Well-established halls accommodating traditional ceremonies and community feasts.",
    typicalCostRangeInr: "₹30,000 - ₹80,000",
    bestFor: ["Wedding", "Naming ceremony", "Engagement", "Housewarming"],
  },
  {
    name: "Nellai Traditional Feast & Halwa Return-Gift Counter",
    city: "Tirunelveli",
    category: "Catering",
    type: "Nellai Veg Feast & Authentic Halwa Packs",
    area: "Town / Vannarpettai, Tirunelveli",
    description:
      "Authentic Nellai-style vegetarian meals with iconic wheat halwa return-gift packs.",
    typicalCostRangeInr: "₹320 - ₹600 per plate",
    bestFor: ["Wedding", "Housewarming", "Pongal/Diwali celebration"],
  },
  {
    name: "Vannarpettai Commercial & Gift Market",
    city: "Tirunelveli",
    category: "Shopping/Malls",
    type: "City Shopping District",
    area: "Vannarpettai, Tirunelveli",
    description:
      "Central shopping hub for garments, brassware, and packed halwa return gifts.",
    typicalCostRangeInr: "₹5,000 - ₹40,000",
    bestFor: ["Wedding", "Baby shower", "Birthday"],
  },
];

export function detectTamilNaduCity(location: string): TamilNaduCity | null {
  const lower = location.toLowerCase();
  for (const city of TAMIL_NADU_CITIES) {
    if (lower.includes(city.toLowerCase())) {
      return city;
    }
  }
  if (lower.includes("tiruchirappalli")) return "Trichy";
  return null;
}

export function isTamilNaduLocation(location: string): boolean {
  const lower = location.toLowerCase();
  return lower.includes("tamil nadu") || detectTamilNaduCity(location) !== null;
}

export function getTamilNaduGroundingContext(location: string): string {
  if (!isTamilNaduLocation(location)) {
    return "";
  }

  const matchedCity = detectTamilNaduCity(location);
  const items = matchedCity
    ? TAMIL_NADU_SEED.filter((item) => item.city === matchedCity)
    : TAMIL_NADU_SEED.filter((item) => item.city === "Chennai");

  const lines = items.map(
    (item) =>
      `- [${item.category}] ${item.name} (${item.area}) — ${item.type}; typical cost: ${item.typicalCostRangeInr}`
  );

  return [
    `Curated Tamil Nadu grounding options for ${matchedCity ?? "Tamil Nadu"} (use as inspiration/grounding; never invent URLs or phone numbers):`,
    ...lines,
  ].join("\n");
}

export function buildGoogleMapsSearchUrl(name: string, location: string): string {
  const query = [name.trim(), location.trim()].filter(Boolean).join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
