import type { PhotoKey } from "./images";
import type { PortSlug } from "./ports";
import type { ActivityLevel, ExperienceType } from "@/content/taxonomy";
import type { Locale } from "@/i18n/config";
import { contentTranslations } from "./translations";

/**
 * Excursion inventory.
 *
 * The owner confirmed this inventory for launch on 2026-11-06, so each
 * excursion has `status: "confirmed"`. Durations stay marked as estimates
 * (`duration.status: "estimate"`) until timings are validated; set an
 * excursion back to "sample" to show the "Sample itinerary" label again.
 *
 * Pricing: `price` is null everywhere, so the site shows "Request a Quote" and
 * hides price sorting. Add `price: { from: 150, currency: "USD", basis: "per person" }`
 * only for real, approved prices.
 */

export type Excursion = {
  slug: string;
  title: string;
  port: PortSlug;
  status: "sample" | "confirmed";
  featured?: boolean;
  /** Places visited. Cairo, Giza and Luxor are destinations, never ports. */
  destinations: string[];
  types: ExperienceType[];
  duration: {
    minHours: number;
    maxHours: number;
    status: "estimate" | "confirmed";
  };
  /**
   * Minimum time between arrival and all-aboard that this itinerary needs,
   * including a safety margin for the return. Used for the time-ashore check.
   */
  requiredTimeAshoreHours: number;
  activity: ActivityLevel;
  hook: string;
  overview: string[];
  highlights: string[];
  itinerary: { when: string; title: string; detail: string }[];
  inclusions: { item: string; confirm?: boolean }[];
  exclusions: { item: string; confirm?: boolean }[];
  pickup: string;
  returnPlanning: string;
  accessibility: string[];
  faqs: { q: string; a: string }[];
  heroPhoto: PhotoKey;
  gallery: PhotoKey[];
  /** Photos of past guests at stops on this itinerary. */
  guestPhotos?: PhotoKey[];
  price: null | { from: number; currency: string; basis: string };
};

const standardPickup = (port: string) =>
  `Your guide meets you at ${port} once passengers are cleared to disembark. Exact meeting arrangements depend on the terminal and your ship, and are confirmed in writing with your itinerary.`;

const standardInclusions: Excursion["inclusions"] = [
  { item: "Private air-conditioned vehicle with driver", confirm: true },
  { item: "Licensed Egyptologist guide in English, or in Italian or Spanish on request", confirm: true },
  { item: "Entrance fees to the sites listed in the itinerary", confirm: true },
  { item: "Bottled water in the vehicle", confirm: true },
];

const standardExclusions: Excursion["exclusions"] = [
  { item: "Gratuities for guide and driver" },
  { item: "Personal purchases and optional extra site tickets" },
  { item: "Travel insurance" },
];

export const excursions: Excursion[] = [
  // ─── Safaga ──────────────────────────────────────────────────────────────
  {
    slug: "luxor-east-and-west-bank-from-safaga",
    title: "Luxor East & West Bank Highlights",
    port: "safaga",
    status: "confirmed",
    featured: true,
    destinations: ["Luxor"],
    types: ["temples-tombs", "nile"],
    duration: { minHours: 12, maxHours: 13, status: "estimate" },
    requiredTimeAshoreHours: 13.5,
    activity: "demanding",
    hook: "Karnak, the Valley of the Kings and Hatshepsut's temple in one carefully paced day.",
    overview: [
      "This is the classic Luxor day from the Red Sea. After the desert crossing from Safaga, you begin on the East Bank at Karnak, the vast temple complex of Amun, before crossing the Nile to the West Bank.",
      "There you descend into royal tombs in the Valley of the Kings, stand beneath the terraces of the Temple of Hatshepsut, and pause at the Colossi of Memnon before the return drive to your ship.",
    ],
    highlights: [
      "The Great Hypostyle Hall at Karnak Temple",
      "Entry to selected royal tombs in the Valley of the Kings",
      "The terraced Temple of Hatshepsut at Deir el-Bahari",
      "A stop at the Colossi of Memnon",
    ],
    itinerary: [
      { when: "On arrival", title: "Meet your guide at Safaga Port", detail: "Board your private vehicle for the drive across the Eastern Desert to the Nile Valley." },
      { when: "Morning", title: "Karnak Temple", detail: "Walk the processional avenues and the forest of columns in the Great Hypostyle Hall with your Egyptologist." },
      { when: "Midday", title: "Lunch break", detail: "A break for lunch in Luxor. Arrangements and dietary needs are confirmed with your quote." },
      { when: "Afternoon", title: "Valley of the Kings", detail: "Visit a selection of royal tombs. Which tombs are open varies, and your guide chooses the best available." },
      { when: "Afternoon", title: "Temple of Hatshepsut and Colossi of Memnon", detail: "The temple of Egypt's great female pharaoh, then a photo stop at the twin colossi." },
      { when: "Return", title: "Drive back to Safaga Port", detail: "Departure from Luxor is timed from your all-aboard time, with a margin for the road." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: standardExclusions,
    pickup: standardPickup("Safaga Port"),
    returnPlanning:
      "The road between Luxor and Safaga takes roughly 3 to 3.5 hours each way. We set the time you leave Luxor from your ship's all-aboard time and build in a margin for traffic and rest stops. This itinerary needs a long day in port.",
    accessibility: [
      "Long time in the vehicle, with comfort stops on the desert road.",
      "Tomb entrances involve ramps and some steps; corridors can be warm and narrow.",
      "Hatshepsut's temple has a long ramp and an open approach with little shade.",
    ],
    faqs: [
      { q: "Is a Luxor day from Safaga realistic?", a: "It can be, on a long port call. We check your arrival and all-aboard times first and only recommend it when the timing works with a safety margin." },
      { q: "Can we visit Tutankhamun's tomb?", a: "Some tombs, including Tutankhamun's, may need separate tickets and opening varies. Ask in your enquiry and we will confirm what is possible on your date." },
    ],
    heroPhoto: "luxorHatshepsut",
    gallery: ["luxorKarnak", "luxorTomb", "luxorHatshepsutAerial"],
    guestPhotos: ["guestsKarnak"],
    price: null,
  },
  {
    slug: "valley-of-the-kings-in-depth-from-safaga",
    title: "Valley of the Kings & Theban West Bank",
    port: "safaga",
    status: "confirmed",
    destinations: ["Luxor"],
    types: ["temples-tombs"],
    duration: { minHours: 11.5, maxHours: 12.5, status: "estimate" },
    requiredTimeAshoreHours: 13,
    activity: "demanding",
    hook: "A day devoted to the royal necropolis, for guests who want depth rather than breadth.",
    overview: [
      "Instead of dividing the day between both banks of the Nile, this itinerary concentrates on the West Bank, where the pharaohs of the New Kingdom prepared for eternity.",
      "With more time in the Valley of the Kings, your guide can explain how the tombs were cut and decorated, then continue to the Temple of Hatshepsut and, time permitting, the reliefs of Medinet Habu.",
    ],
    highlights: [
      "More time inside the Valley of the Kings",
      "The Temple of Hatshepsut at Deir el-Bahari",
      "Medinet Habu, if time ashore allows",
      "An Egyptologist-led reading of tomb paintings",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Safaga Port", detail: "Private transfer across the Eastern Desert to Luxor's West Bank." },
      { when: "Late morning", title: "Valley of the Kings", detail: "An unhurried visit to a selection of open tombs, chosen on the day for interest and crowd levels." },
      { when: "Midday", title: "Lunch break", detail: "Lunch on the West Bank, confirmed with your quote." },
      { when: "Afternoon", title: "Temple of Hatshepsut", detail: "The terraced mortuary temple beneath the cliffs of Deir el-Bahari." },
      { when: "Afternoon", title: "Medinet Habu (optional)", detail: "Included only when your schedule leaves a comfortable margin." },
      { when: "Return", title: "Drive back to Safaga Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: standardExclusions,
    pickup: standardPickup("Safaga Port"),
    returnPlanning:
      "Optional stops are added only after the return time is fixed. If the day runs late, optional visits are dropped, not the margin before all-aboard.",
    accessibility: [
      "Tomb access involves slopes and steps, and the valley floor is exposed to the sun.",
      "Less suitable for guests who cannot manage several short climbs.",
    ],
    faqs: [
      { q: "How many tombs will we see?", a: "That depends on which tombs are open and on ticketing rules on your date. We confirm the plan with your quote." },
    ],
    heroPhoto: "luxorTomb",
    gallery: ["luxorHatshepsutAerial", "luxorBalloons", "luxorHatshepsut"],
    guestPhotos: ["guestsMedinetHabu", "medinetHabuPylon"],
    price: null,
  },
  {
    slug: "karnak-luxor-temple-and-nile-from-safaga",
    title: "Karnak, Luxor Temple & a Nile Felucca",
    port: "safaga",
    status: "confirmed",
    destinations: ["Luxor"],
    types: ["temples-tombs", "nile"],
    duration: { minHours: 11, maxHours: 12, status: "estimate" },
    requiredTimeAshoreHours: 12.5,
    activity: "moderate",
    hook: "Luxor's two great East Bank temples and a quiet hour under sail on the Nile.",
    overview: [
      "A gentler Luxor day that stays on the East Bank, where the sites are flatter and closer together. Karnak and Luxor Temple were once linked by an avenue of sphinxes, and seeing both tells their story as one.",
      "Where schedules allow, the day closes with a short felucca sail before the drive back to Safaga.",
    ],
    highlights: [
      "Karnak Temple and its Great Hypostyle Hall",
      "Luxor Temple and the Avenue of Sphinxes",
      "A short felucca sail on the Nile, if time allows",
      "Flatter walking than the West Bank",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Safaga Port", detail: "Private transfer to Luxor." },
      { when: "Morning", title: "Karnak Temple", detail: "Guided visit of the temple complex of Amun." },
      { when: "Midday", title: "Lunch break", detail: "Lunch in Luxor, confirmed with your quote." },
      { when: "Afternoon", title: "Luxor Temple", detail: "The temple at the heart of the modern city, and the restored Avenue of Sphinxes." },
      { when: "Late afternoon", title: "Felucca sail (optional)", detail: "A short sail, included only when the return margin allows." },
      { when: "Return", title: "Drive back to Safaga Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }, { item: "Felucca sail", confirm: true }],
    exclusions: standardExclusions,
    pickup: standardPickup("Safaga Port"),
    returnPlanning:
      "The felucca sail is the first thing dropped if the day runs behind. The return drive is planned at roughly 3 to 3.5 hours.",
    accessibility: [
      "Mostly level paths with some uneven paving.",
      "Boarding a felucca involves a step down from the riverbank; ask us about assistance.",
    ],
    faqs: [
      { q: "Is this suitable for a slower pace?", a: "It is the least strenuous of our Luxor itineraries, though it is still a long day with significant time in the vehicle." },
    ],
    heroPhoto: "luxorKarnak",
    gallery: ["luxorFelucca", "luxorHatshepsut", "safagaSunset"],
    guestPhotos: ["guestsKarnak"],
    price: null,
  },

  // ─── Alexandria ──────────────────────────────────────────────────────────
  {
    slug: "alexandria-city-highlights",
    title: "Alexandria City Highlights",
    port: "alexandria",
    status: "confirmed",
    destinations: ["Alexandria"],
    types: ["city", "museums"],
    duration: { minHours: 6, maxHours: 7, status: "estimate" },
    requiredTimeAshoreHours: 7.5,
    activity: "moderate",
    hook: "Catacombs, a Roman column and a Mediterranean fortress, all close to your ship.",
    overview: [
      "Alexandria rewards a day spent in the city itself. This itinerary moves from the Greco-Roman Catacombs of Kom el-Shoqafa and Pompey's Pillar to the Citadel of Qaitbay on the harbour.",
      "Along the way you drive the Corniche and stop at the Bibliotheca Alexandrina, the modern library built to recall the ancient one.",
    ],
    highlights: [
      "Catacombs of Kom el-Shoqafa",
      "Pompey's Pillar and the Serapeum site",
      "The Citadel of Qaitbay on the Eastern Harbour",
      "A drive along the Corniche and a stop at the Bibliotheca Alexandrina",
    ],
    itinerary: [
      { when: "On arrival", title: "Meet your guide at Alexandria Port", detail: "A short drive into the city." },
      { when: "Morning", title: "Catacombs of Kom el-Shoqafa", detail: "Underground tombs that blend Egyptian, Greek and Roman styles." },
      { when: "Morning", title: "Pompey's Pillar", detail: "A towering granite column on the site of the ancient Serapeum." },
      { when: "Midday", title: "Lunch break", detail: "Seafood or local dishes near the harbour, confirmed with your quote." },
      { when: "Afternoon", title: "Citadel of Qaitbay and the Corniche", detail: "The fifteenth-century fortress, then along the seafront." },
      { when: "Afternoon", title: "Bibliotheca Alexandrina", detail: "A stop at the library's landmark building." },
      { when: "Return", title: "Back to Alexandria Port", detail: "A short transfer back to your ship." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: standardExclusions,
    pickup: standardPickup("Alexandria Port"),
    returnPlanning:
      "City sites are close to the port, so this itinerary leaves a comfortable margin on most port days and can be shortened for brief calls.",
    accessibility: [
      "The catacombs are reached by a spiral staircase.",
      "Other sites are largely at street level; the citadel has uneven stone floors.",
      "We can suggest a version without the catacombs for guests who prefer to avoid stairs.",
    ],
    faqs: [
      { q: "Can this be shortened for a brief call?", a: "Yes. Tell us your arrival and all-aboard times and we will propose a shorter version." },
    ],
    heroPhoto: "alexandriaCitadelSea",
    gallery: ["alexandriaPillar", "alexandriaHarbour", "alexandriaCitadel"],
    guestPhotos: ["guestsQaitbay2", "guestsCorniche", "guestsBibliotheca", "guestsQaitbay"],
    price: null,
  },
  {
    slug: "pyramids-and-grand-egyptian-museum-from-alexandria",
    title: "Pyramids of Giza & the Grand Egyptian Museum",
    port: "alexandria",
    status: "confirmed",
    featured: true,
    destinations: ["Giza"],
    types: ["pyramids", "museums"],
    duration: { minHours: 11, maxHours: 12, status: "estimate" },
    requiredTimeAshoreHours: 12.5,
    activity: "moderate",
    hook: "The Great Pyramid, the Sphinx and Tutankhamun's treasures, from your Mediterranean port.",
    overview: [
      "From Alexandria, the desert road leads to Giza and the last surviving wonder of the ancient world. You visit the Pyramids plateau and the Great Sphinx with your Egyptologist.",
      "The Grand Egyptian Museum stands close to the plateau, and its galleries, including the Tutankhamun collection, complete the story of the monuments you have just seen.",
    ],
    highlights: [
      "The Great Pyramid of Khufu and the Giza plateau",
      "The Great Sphinx and the Valley Temple",
      "Galleries of the Grand Egyptian Museum",
      "A panoramic viewpoint over all three pyramids",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Alexandria Port", detail: "Private transfer on the desert road toward Giza." },
      { when: "Late morning", title: "Pyramids of Giza", detail: "Guided visit to the plateau and the panoramic viewpoint." },
      { when: "Midday", title: "Great Sphinx and lunch", detail: "The Sphinx and Valley Temple, then lunch nearby." },
      { when: "Afternoon", title: "Grand Egyptian Museum", detail: "A guided selection of highlights, paced to your return time." },
      { when: "Return", title: "Drive back to Alexandria Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: [...standardExclusions, { item: "Entry inside the pyramids (separate ticket)", confirm: true }],
    pickup: standardPickup("Alexandria Port"),
    returnPlanning:
      "The transfer between Alexandria and Giza takes roughly 3 hours each way. Museum time is adjusted on the day to protect the return margin.",
    accessibility: [
      "The Giza plateau is sandy and uneven in places; vehicles can reach the main viewpoints.",
      "The Grand Egyptian Museum is a modern building; ask us to confirm step-free routes and wheelchair availability.",
    ],
    faqs: [
      { q: "Can we go inside a pyramid?", a: "Entry inside the pyramids requires separate tickets and involves steep, narrow passages. Tell us in your enquiry and we will confirm availability and suitability." },
    ],
    heroPhoto: "gizaSphinx",
    gallery: ["gizaCamels", "alexandriaHarbour", "cairoCitadel"],
    guestPhotos: ["guestsGreatPyramid", "guestsGemEntrance"],
    price: null,
  },
  {
    slug: "pyramids-and-historic-cairo-from-alexandria",
    title: "Pyramids & Historic Cairo",
    port: "alexandria",
    status: "confirmed",
    destinations: ["Giza", "Cairo"],
    types: ["pyramids", "markets", "city"],
    duration: { minHours: 12, maxHours: 13, status: "estimate" },
    requiredTimeAshoreHours: 13.5,
    activity: "moderate",
    hook: "Giza's monuments, the Citadel skyline and the lanes of Khan el-Khalili.",
    overview: [
      "A full day that pairs the Pyramids of Giza with the medieval heart of Cairo. After the plateau and the Sphinx, you cross the city to the Citadel and the Mosque of Muhammad Ali.",
      "The day ends with a walk through Khan el-Khalili, the historic bazaar, before the drive back to Alexandria.",
    ],
    highlights: [
      "The Pyramids of Giza and the Great Sphinx",
      "The Citadel and the Mosque of Muhammad Ali",
      "A guided walk in Khan el-Khalili",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Alexandria Port", detail: "Private transfer toward Giza." },
      { when: "Late morning", title: "Pyramids and Sphinx", detail: "Guided visit to the Giza plateau." },
      { when: "Midday", title: "Lunch break", detail: "Confirmed with your quote." },
      { when: "Afternoon", title: "Cairo Citadel", detail: "The Mosque of Muhammad Ali and views across the city." },
      { when: "Afternoon", title: "Khan el-Khalili", detail: "Time in the bazaar with your guide." },
      { when: "Return", title: "Drive back to Alexandria Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: standardExclusions,
    pickup: standardPickup("Alexandria Port"),
    returnPlanning:
      "Cairo traffic is the main variable. If the afternoon runs late, the bazaar visit is shortened first.",
    accessibility: [
      "The bazaar is busy, with uneven lanes.",
      "Mosque visits require modest dress; scarves can be provided on request.",
    ],
    faqs: [
      { q: "Is this too much for one day?", a: "It is a long day. On shorter calls we would suggest choosing either Giza or historic Cairo." },
    ],
    heroPhoto: "cairoCitadel",
    gallery: ["gizaCamels", "cairoKhan", "gizaSphinx"],
    guestPhotos: ["guestsGizaSphinx", "guestsGizaCamels"],
    price: null,
  },

  // ─── Port Said ───────────────────────────────────────────────────────────
  {
    slug: "pyramids-and-sphinx-from-port-said",
    title: "Pyramids & Sphinx Essentials",
    port: "port-said",
    status: "confirmed",
    destinations: ["Giza"],
    types: ["pyramids"],
    duration: { minHours: 9.5, maxHours: 10.5, status: "estimate" },
    requiredTimeAshoreHours: 11,
    activity: "easy",
    hook: "The essential Giza visit, focused and unhurried, on the shortest practical Cairo-area day.",
    overview: [
      "For guests who want the Pyramids without a crowded schedule. From Port Said you travel south along the Suez Canal, then west to the Giza plateau.",
      "Your Egyptologist guides you around the Great Pyramid, the panoramic viewpoint and the Great Sphinx, with time to simply look.",
    ],
    highlights: [
      "The Great Pyramid of Khufu",
      "The panoramic viewpoint over all three pyramids",
      "The Great Sphinx and the Valley Temple",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Port Said Port", detail: "Private transfer toward Cairo." },
      { when: "Late morning", title: "Giza plateau", detail: "The pyramids and the panoramic viewpoint." },
      { when: "Midday", title: "Great Sphinx", detail: "The Sphinx and the Valley Temple." },
      { when: "Midday", title: "Lunch break", detail: "Confirmed with your quote." },
      { when: "Return", title: "Drive back to Port Said Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: [...standardExclusions, { item: "Entry inside the pyramids (separate ticket)", confirm: true }],
    pickup: standardPickup("Port Said Port"),
    returnPlanning:
      "The transfer between Port Said and Giza takes roughly 3 hours each way. This is our most compact Cairo-area itinerary.",
    accessibility: [
      "Vehicles can reach the main viewpoints, limiting walking on sand.",
      "Suitable for most guests who can manage short walks on uneven ground.",
    ],
    faqs: [
      { q: "Is this the best option for a shorter call?", a: "It is the most compact Giza itinerary from Port Said. We still confirm it against your actual time ashore." },
    ],
    heroPhoto: "gizaCamels",
    gallery: ["gizaSphinx", "portSaidShip", "portSaidWaterfront"],
    guestPhotos: ["guestsGizaPanorama", "guestsSphinx"],
    price: null,
  },
  {
    slug: "pyramids-and-grand-egyptian-museum-from-port-said",
    title: "Giza Pyramids & Grand Egyptian Museum",
    port: "port-said",
    status: "confirmed",
    destinations: ["Giza"],
    types: ["pyramids", "museums"],
    duration: { minHours: 11, maxHours: 12, status: "estimate" },
    requiredTimeAshoreHours: 12.5,
    activity: "moderate",
    hook: "Stand before the Great Pyramid, then meet Tutankhamun in Egypt's newest museum.",
    overview: [
      "This itinerary combines the Giza plateau with the Grand Egyptian Museum, which sits at the edge of the plateau.",
      "Seeing the monuments first and the objects found in them afterwards gives the day a clear thread. Your guide selects museum highlights to suit your interests and time.",
    ],
    highlights: [
      "The Pyramids of Giza and the Great Sphinx",
      "The Grand Egyptian Museum and the Tutankhamun galleries",
      "A guided route chosen for your interests",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Port Said Port", detail: "Private transfer toward Giza." },
      { when: "Late morning", title: "Pyramids and Sphinx", detail: "Guided visit to the plateau." },
      { when: "Midday", title: "Lunch break", detail: "Confirmed with your quote." },
      { when: "Afternoon", title: "Grand Egyptian Museum", detail: "Highlights paced to your return time." },
      { when: "Return", title: "Drive back to Port Said Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: [...standardExclusions, { item: "Entry inside the pyramids (separate ticket)", confirm: true }],
    pickup: standardPickup("Port Said Port"),
    returnPlanning:
      "Museum time is flexible and is shortened first if traffic delays the day.",
    accessibility: [
      "The museum is a modern building; ask us to confirm step-free routes and wheelchair availability.",
      "The plateau is sandy and uneven in places.",
    ],
    faqs: [
      { q: "How long will we have in the museum?", a: "Usually a focused visit of a couple of hours, adjusted on the day to protect your return time." },
    ],
    heroPhoto: "gizaSphinx",
    gallery: ["gizaCamels", "cairoCitadel", "portSaidMosque"],
    guestPhotos: ["guestsGizaPlateau", "guestsGemFacade"],
    price: null,
  },
  {
    slug: "cairo-highlights-from-port-said",
    title: "Cairo Highlights: Giza, Citadel & Bazaar",
    port: "port-said",
    status: "confirmed",
    featured: true,
    destinations: ["Giza", "Cairo"],
    types: ["pyramids", "city", "markets"],
    duration: { minHours: 12, maxHours: 13, status: "estimate" },
    requiredTimeAshoreHours: 13.5,
    activity: "moderate",
    hook: "Ancient Giza and Islamic Cairo in one day, from the mouth of the Suez Canal.",
    overview: [
      "A broad introduction to Cairo for guests with a long day in port. The morning is spent at the Pyramids and the Sphinx.",
      "In the afternoon you continue to the Citadel and the Mosque of Muhammad Ali, then walk into the lanes of Khan el-Khalili.",
    ],
    highlights: [
      "The Pyramids of Giza and the Great Sphinx",
      "The Citadel and the Mosque of Muhammad Ali",
      "Khan el-Khalili bazaar",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Port Said Port", detail: "Private transfer toward Cairo." },
      { when: "Late morning", title: "Pyramids and Sphinx", detail: "Guided visit to the Giza plateau." },
      { when: "Midday", title: "Lunch break", detail: "Confirmed with your quote." },
      { when: "Afternoon", title: "Cairo Citadel", detail: "The Mosque of Muhammad Ali and views over the city." },
      { when: "Afternoon", title: "Khan el-Khalili", detail: "Time in the bazaar with your guide." },
      { when: "Return", title: "Drive back to Port Said Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: standardExclusions,
    pickup: standardPickup("Port Said Port"),
    returnPlanning:
      "This is a long day. If the schedule is tight, we will recommend the Pyramids & Sphinx Essentials itinerary instead.",
    accessibility: [
      "Includes busy, uneven bazaar lanes and some steps at the Citadel.",
      "Mosque visits require modest dress.",
    ],
    faqs: [
      { q: "Can we skip the bazaar?", a: "Yes. Every itinerary is private, so stops can be changed when you enquire." },
    ],
    heroPhoto: "cairoKhan",
    gallery: ["cairoCitadel", "gizaSphinx", "portSaidWaterfront"],
    guestPhotos: ["guestsGizaLunch", "guestsGreatPyramid"],
    price: null,
  },

  // ─── Ain Sokhna ──────────────────────────────────────────────────────────
  {
    slug: "pyramids-and-sphinx-from-ain-sokhna",
    title: "Pyramids & Sphinx Essentials",
    port: "ain-sokhna",
    status: "confirmed",
    destinations: ["Giza"],
    types: ["pyramids"],
    duration: { minHours: 9.5, maxHours: 10.5, status: "estimate" },
    requiredTimeAshoreHours: 11,
    activity: "easy",
    hook: "The essential Giza visit, focused and unhurried, on the shortest practical Cairo-area day.",
    overview: [
      "For guests who want the Pyramids without a crowded schedule. From Ain Sokhna the highway runs west across the desert to Cairo and on to the Giza plateau.",
      "Your Egyptologist guides you around the Great Pyramid, the panoramic viewpoint and the Great Sphinx, with time to simply look.",
    ],
    highlights: [
      "The Great Pyramid of Khufu",
      "The panoramic viewpoint over all three pyramids",
      "The Great Sphinx and the Valley Temple",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Al Ain El Sokhna Port", detail: "Private transfer toward Cairo." },
      { when: "Late morning", title: "Giza plateau", detail: "The pyramids and the panoramic viewpoint." },
      { when: "Midday", title: "Great Sphinx", detail: "The Sphinx and the Valley Temple." },
      { when: "Midday", title: "Lunch break", detail: "Confirmed with your quote." },
      { when: "Return", title: "Drive back to Al Ain El Sokhna Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: [...standardExclusions, { item: "Entry inside the pyramids (separate ticket)", confirm: true }],
    pickup: standardPickup("Al Ain El Sokhna Port"),
    returnPlanning:
      "The transfer between Ain Sokhna and Giza takes roughly 2.5 to 3 hours each way. This is our most compact Cairo-area itinerary.",
    accessibility: [
      "Vehicles can reach the main viewpoints, limiting walking on sand.",
      "Suitable for most guests who can manage short walks on uneven ground.",
    ],
    faqs: [
      { q: "Is this the best option for a shorter call?", a: "It is the most compact Giza itinerary from Ain Sokhna. We still confirm it against your actual time ashore." },
    ],
    heroPhoto: "gizaCamels",
    gallery: ["gizaSphinx", "cairoCitadel", "cairoKhan"],
    guestPhotos: [],
    price: null,
  },
  {
    slug: "pyramids-and-grand-egyptian-museum-from-ain-sokhna",
    title: "Giza Pyramids & Grand Egyptian Museum",
    port: "ain-sokhna",
    status: "confirmed",
    destinations: ["Giza"],
    types: ["pyramids", "museums"],
    duration: { minHours: 11, maxHours: 12, status: "estimate" },
    requiredTimeAshoreHours: 12.5,
    activity: "moderate",
    hook: "Stand before the Great Pyramid, then meet Tutankhamun in Egypt's newest museum.",
    overview: [
      "This itinerary combines the Giza plateau with the Grand Egyptian Museum, which sits at the edge of the plateau.",
      "Seeing the monuments first and the objects found in them afterwards gives the day a clear thread. Your guide selects museum highlights to suit your interests and time.",
    ],
    highlights: [
      "The Pyramids of Giza and the Great Sphinx",
      "The Grand Egyptian Museum and the Tutankhamun galleries",
      "A guided route chosen for your interests",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Al Ain El Sokhna Port", detail: "Private transfer toward Giza." },
      { when: "Late morning", title: "Pyramids and Sphinx", detail: "Guided visit to the plateau." },
      { when: "Midday", title: "Lunch break", detail: "Confirmed with your quote." },
      { when: "Afternoon", title: "Grand Egyptian Museum", detail: "Highlights paced to your return time." },
      { when: "Return", title: "Drive back to Al Ain El Sokhna Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: [...standardExclusions, { item: "Entry inside the pyramids (separate ticket)", confirm: true }],
    pickup: standardPickup("Al Ain El Sokhna Port"),
    returnPlanning:
      "Museum time is flexible and is shortened first if traffic delays the day.",
    accessibility: [
      "The museum is a modern building; ask us to confirm step-free routes and wheelchair availability.",
      "The plateau is sandy and uneven in places.",
    ],
    faqs: [
      { q: "How long will we have in the museum?", a: "Usually a focused visit of a couple of hours, adjusted on the day to protect your return time." },
    ],
    heroPhoto: "gizaSphinx",
    gallery: ["gizaCamels", "cairoCitadel", "cairoKhan"],
    guestPhotos: [],
    price: null,
  },
  {
    slug: "cairo-highlights-from-ain-sokhna",
    title: "Cairo Highlights: Giza, Citadel & Bazaar",
    port: "ain-sokhna",
    status: "confirmed",
        destinations: ["Giza", "Cairo"],
    types: ["pyramids", "city", "markets"],
    duration: { minHours: 12, maxHours: 13, status: "estimate" },
    requiredTimeAshoreHours: 13.5,
    activity: "moderate",
    hook: "Ancient Giza and Islamic Cairo in one day, from the Gulf of Suez.",
    overview: [
      "A broad introduction to Cairo for guests with a long day in port. The morning is spent at the Pyramids and the Sphinx.",
      "In the afternoon you continue to the Citadel and the Mosque of Muhammad Ali, then walk into the lanes of Khan el-Khalili.",
    ],
    highlights: [
      "The Pyramids of Giza and the Great Sphinx",
      "The Citadel and the Mosque of Muhammad Ali",
      "Khan el-Khalili bazaar",
    ],
    itinerary: [
      { when: "On arrival", title: "Depart Al Ain El Sokhna Port", detail: "Private transfer toward Cairo." },
      { when: "Late morning", title: "Pyramids and Sphinx", detail: "Guided visit to the Giza plateau." },
      { when: "Midday", title: "Lunch break", detail: "Confirmed with your quote." },
      { when: "Afternoon", title: "Cairo Citadel", detail: "The Mosque of Muhammad Ali and views over the city." },
      { when: "Afternoon", title: "Khan el-Khalili", detail: "Time in the bazaar with your guide." },
      { when: "Return", title: "Drive back to Al Ain El Sokhna Port", detail: "Timed from your all-aboard time." },
    ],
    inclusions: [...standardInclusions, { item: "Lunch", confirm: true }],
    exclusions: standardExclusions,
    pickup: standardPickup("Al Ain El Sokhna Port"),
    returnPlanning:
      "This is a long day. If the schedule is tight, we will recommend the Pyramids & Sphinx Essentials itinerary instead.",
    accessibility: [
      "Includes busy, uneven bazaar lanes and some steps at the Citadel.",
      "Mosque visits require modest dress.",
    ],
    faqs: [
      { q: "Can we skip the bazaar?", a: "Yes. Every itinerary is private, so stops can be changed when you enquire." },
    ],
    heroPhoto: "cairoKhan",
    gallery: ["cairoCitadel", "gizaSphinx", "gizaCamels"],
    guestPhotos: [],
    price: null,
  },
];

const localized = new Map<Locale, Excursion[]>();

/** The excursion list in a language. English is the source; other languages replace the text fields. */
export function getExcursions(locale: Locale): Excursion[] {
  if (locale === "en") return excursions;
  let list = localized.get(locale);
  if (!list) {
    const text = contentTranslations[locale].excursions;
    list = excursions.map((e) => ({ ...e, ...text[e.slug] }));
    localized.set(locale, list);
  }
  return list;
}

export function getExcursion(slug: string, locale: Locale): Excursion | undefined {
  return getExcursions(locale).find((e) => e.slug === slug);
}

export function excursionsForPort(port: PortSlug, locale: Locale): Excursion[] {
  return getExcursions(locale).filter((e) => e.port === port);
}

export function featuredExcursions(locale: Locale): Excursion[] {
  return getExcursions(locale).filter((e) => e.featured);
}

/** Same port first, then shared experience types. Never crosses to unknown ports. */
export function relatedExcursions(excursion: Excursion, locale: Locale, limit = 3): Excursion[] {
  return getExcursions(locale)
    .filter((e) => e.slug !== excursion.slug)
    .map((e) => ({
      e,
      score:
        (e.port === excursion.port ? 10 : 0) +
        e.types.filter((t) => excursion.types.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ e }) => e);
}

export const hasPriceData = excursions.some((e) => e.price !== null);
