import type { PhotoKey } from "./images";
import type { Locale } from "@/i18n/config";
import { contentTranslations } from "./translations";

/**
 * Arrival ports.
 *
 * Cruise Ship Arrivals serves four Egyptian cruise ports. Cairo, Giza
 * and Luxor are excursion destinations, never arrival ports. To add or remove a
 * port, edit this list; menus, filters, forms, the sitemap and port pages all
 * read from it.
 *
 * Travel times are planning estimates for private road transfers and are
 * labelled as such on the site. Confirm them before launch.
 */

export const portSlugs = ["safaga", "alexandria", "port-said", "ain-sokhna"] as const;
export type PortSlug = (typeof portSlugs)[number];

export type Port = {
  slug: PortSlug;
  name: string;
  /** Formal name used in headings, e.g. "Safaga Port". */
  portName: string;
  coast: string;
  focus: string;
  /** One or two sentences for cards. */
  intro: string;
  /** Port-page heading. */
  headline: string;
  /** Port-page introduction paragraphs. */
  story: string[];
  gateways: string[];
  transfer: { label: string; value: string }[];
  planningNotes: string[];
  heroPhoto: PhotoKey;
  cardPhoto: PhotoKey;
  detailPhotos: PhotoKey[];
  /** Photos of past guests on excursions from this port. */
  guestPhotos: PhotoKey[];
};

export const ports: Port[] = [
  {
    slug: "safaga",
    name: "Safaga",
    portName: "Safaga Port",
    coast: "Red Sea coast",
    focus: "Luxor and ancient Egyptian heritage",
    intro:
      "The Red Sea gateway to Luxor. Cross the Eastern Desert to the temples of Karnak and the royal tombs of the Valley of the Kings.",
    headline: "From the Red Sea to the temples of Thebes",
    story: [
      "Safaga sits on Egypt's Red Sea coast, and for cruise passengers it is above all the road to Luxor, ancient Thebes. The drive crosses the Eastern Desert and meets the Nile Valley at Qena before following the river south.",
      "Luxor holds an extraordinary concentration of monuments: Karnak and Luxor Temple on the East Bank, and the Valley of the Kings, the Temple of Hatshepsut and the Colossi of Memnon on the West Bank. A day from Safaga is long, so every itinerary here is planned backwards from your all-aboard time.",
    ],
    gateways: ["Luxor East Bank", "Luxor West Bank", "Valley of the Kings"],
    transfer: [
      { label: "Main destination", value: "Luxor" },
      { label: "Road transfer to Luxor", value: "About 3 to 3.5 hours each way (estimate)" },
      { label: "Best suited to", value: "Full days ashore of roughly 11 hours or more" },
    ],
    planningNotes: [
      "Luxor excursions use most of a typical port day. We review your arrival and all-aboard times before suggesting an itinerary.",
      "On shorter calls we will tell you plainly if Luxor is not realistic, rather than compress the visit.",
    ],
    heroPhoto: "luxorHatshepsut",
    cardPhoto: "luxorKarnak",
    detailPhotos: ["safagaSunset", "luxorTomb", "luxorFelucca"],
    guestPhotos: ["guestsKarnak", "guestsMedinetHabu", "medinetHabuPylon"],
  },
  {
    slug: "alexandria",
    name: "Alexandria",
    portName: "Alexandria Port",
    coast: "Mediterranean coast",
    focus: "Alexandria sightseeing and Cairo and Giza excursions",
    intro:
      "Egypt's Mediterranean city of Alexander and Cleopatra. Explore the city itself, or travel inland to the Pyramids of Giza and Cairo.",
    headline: "A Mediterranean city, with the Pyramids within reach",
    story: [
      "Alexandria was founded by Alexander the Great and became the intellectual capital of the ancient Mediterranean. Today its Corniche curves around the Eastern Harbour, with the Citadel of Qaitbay standing on the site of the ancient Pharos lighthouse.",
      "From Alexandria Port you can spend an unhurried day in the city, among its Greco-Roman monuments, catacombs and the modern Bibliotheca Alexandrina, or travel inland by road to Giza and Cairo for the Pyramids and the city's great museums.",
    ],
    gateways: ["Alexandria", "Giza", "Cairo"],
    transfer: [
      { label: "Main destinations", value: "Alexandria, Giza and Cairo" },
      { label: "Road transfer to Giza", value: "About 3 hours each way (estimate)" },
      { label: "City touring", value: "Sites in Alexandria are a short drive from the port" },
    ],
    planningNotes: [
      "Alexandria city tours suit shorter calls and slower paces.",
      "Giza and Cairo days are long. We check them against your time ashore before recommending one.",
    ],
    heroPhoto: "alexandriaHarbour",
    cardPhoto: "alexandriaCitadel",
    detailPhotos: ["alexandriaCitadelSea", "alexandriaPillar", "gizaCamels"],
    guestPhotos: ["guestsQaitbay", "guestsRomanTheatre", "guestsBibliotheca"],
  },
  {
    slug: "port-said",
    name: "Port Said",
    portName: "Port Said Port",
    coast: "Suez Canal entrance",
    focus: "Cairo and Giza excursions",
    intro:
      "The northern entrance to the Suez Canal and a direct route to Cairo. Ideal for the Pyramids of Giza, the Grand Egyptian Museum and historic Cairo.",
    headline: "From the Suez Canal to the Pyramids of Giza",
    story: [
      "Port Said grew up with the Suez Canal in the 1860s, and its waterfront still shows the balconied architecture of that era. For cruise passengers it is the classic starting point for a day in Cairo and Giza.",
      "The road follows the canal south before turning west toward Cairo. Your day can centre on the Pyramids and the Sphinx, add the Grand Egyptian Museum, or take in the Citadel and the lanes of Khan el-Khalili.",
    ],
    gateways: ["Giza", "Cairo"],
    transfer: [
      { label: "Main destinations", value: "Giza and Cairo" },
      { label: "Road transfer to Cairo and Giza", value: "About 3 hours each way (estimate)" },
      { label: "Best suited to", value: "Full days ashore of roughly 10 hours or more" },
    ],
    planningNotes: [
      "Cairo traffic varies widely through the day, so we plan conservative return times.",
      "Tell us your arrival and all-aboard times and we will suggest the itinerary that fits comfortably.",
    ],
    heroPhoto: "portSaidWaterfront",
    cardPhoto: "portSaidMosque",
    detailPhotos: ["portSaidShip", "gizaSphinx", "cairoCitadel"],
    guestPhotos: ["guestsGizaPanorama", "guestsGizaCamels", "guestsGemFacade"],
  },
  {
    slug: "ain-sokhna",
    name: "Ain Sokhna",
    portName: "Al Ain El Sokhna Port",
    coast: "Gulf of Suez, Red Sea",
    focus: "Cairo and Giza excursions",
    intro:
      "On the Gulf of Suez, and the closest of our ports to Cairo. A desert highway leads to the Pyramids of Giza, the Grand Egyptian Museum and historic Cairo.",
    headline: "From the Gulf of Suez to the Pyramids of Giza",
    story: [
      "Al Ain El Sokhna lies on the western shore of the Gulf of Suez, at the northern end of Egypt's Red Sea coast. Of the ports we serve, it is the nearest to Cairo.",
      "A modern highway crosses the desert to the capital. Your day can centre on the Pyramids and the Sphinx, add the Grand Egyptian Museum, or take in the Citadel and the lanes of Khan el-Khalili.",
    ],
    gateways: ["Giza", "Cairo"],
    transfer: [
      { label: "Main destinations", value: "Giza and Cairo" },
      { label: "Road transfer to Cairo and Giza", value: "About 2.5 to 3 hours each way (estimate)" },
      { label: "Best suited to", value: "Full days ashore of roughly 10 hours or more" },
    ],
    planningNotes: [
      "The port is a working commercial port with nothing to visit on foot, so plan your day ashore before you arrive.",
      "Cairo traffic varies widely through the day, so we plan conservative return times.",
    ],
    heroPhoto: "gizaCamels",
    cardPhoto: "gizaSphinx",
    detailPhotos: ["cairoCitadel", "cairoKhan", "gizaCamels"],
    // No guest photos yet: the existing ones were taken on trips from other ports.
    guestPhotos: [],
  },
];

/** The ports in a language. English is the source; other languages replace the text fields. */
export function getPorts(locale: Locale): Port[] {
  if (locale === "en") return ports;
  const text = contentTranslations[locale].ports;
  return ports.map((p) => ({ ...p, ...text[p.slug] }));
}

export function getPort(slug: string, locale: Locale): Port | undefined {
  return getPorts(locale).find((p) => p.slug === slug);
}

export function isPortSlug(value: unknown): value is PortSlug {
  return typeof value === "string" && (portSlugs as readonly string[]).includes(value);
}
