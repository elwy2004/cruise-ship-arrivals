import type { PhotoKey } from "./images";
import type { Locale } from "@/i18n/config";
import { contentTranslations } from "./translations";

/** Homepage copy. Kept separate from layout so it can be edited or translated. */
export const home = {
  hero: {
    eyebrow: "Private shore excursions in Egypt",
    headline: "Your ship brings you here. We bring Egypt to life.",
    text: "Discover private shore excursions designed around your port of call, your interests, and your time ashore.",
    photo: "gizaSphinx" as PhotoKey,
  },
  ports: {
    eyebrow: "Explore by port",
    title: "Four ports. Four very different days ashore.",
    text: "Choose the port where your ship calls. Each opens onto a different chapter of Egypt.",
  },
  featured: {
    eyebrow: "Featured excursions",
    title: "Itineraries shaped around a cruise day",
    text: "A selection of private itineraries from each port. Every one is reviewed against your ship's schedule before we quote.",
  },
  reassurance: {
    eyebrow: "Planned for cruise passengers",
    title: "Every itinerary begins with your ship's timetable",
    items: [
      {
        title: "Port pickup, arranged in advance",
        text: "We confirm where and when your guide will meet you, based on your port, terminal and ship, and send the details in writing before your cruise.",
      },
      {
        title: "Planned backwards from all-aboard",
        text: "Your arrival and all-aboard times set the shape of the day. We plan the return first, then fit the sightseeing around it, and say so if an excursion is not realistic.",
      },
      {
        title: "Private and accessible arrangements",
        text: "Excursions are planned for your group alone. Tell us about mobility needs, and we will advise on terrain and adapt the route where we can.",
      },
      {
        title: "Special requests, reviewed personally",
        text: "Dietary needs, a celebration, a particular tomb or gallery. Each request is reviewed and we confirm what is possible before you commit.",
      },
    ],
  },
  howItWorks: {
    eyebrow: "How it works",
    title: "Three steps from enquiry to excursion",
    steps: [
      { title: "Tell us your port and cruise details", text: "Your port, date, group size and, if you have them, your arrival and all-aboard times." },
      { title: "Choose an excursion or ask for a tailored plan", text: "Pick from our itineraries or tell us what you would like to see." },
      { title: "Receive your confirmed itinerary and quote", text: "We reply with the itinerary, arrangements and price. Nothing is booked until you accept." },
    ],
  },
  editorial: {
    eyebrow: "Luxor from Safaga",
    title: "Make your hours ashore unforgettable.",
    text: "Some cruise days are made for the beach. Others are for walking among the columns of Karnak at mid-morning, or standing at the foot of the Great Pyramid. We help you choose the day that suits your port, your pace and the hours you have.",
    photo: "luxorBalloons" as PhotoKey,
    link: { label: "Explore Safaga excursions", href: "/ports/safaga" },
  },
  guests: {
    eyebrow: "From our excursions",
    title: "Real guests, real days ashore",
    photos: [
      "guestsGizaSphinx",
      "guestsKarnak",
      "guestsQaitbay",
      "guestsGemEntrance",
      "guestsBibliotheca",
      "guestsGreatPyramid",
    ] as PhotoKey[],
  },
  faqs: {
    eyebrow: "Questions",
    title: "Practical answers before you enquire",
  },
  final: {
    title: "Where is your cruise taking you?",
    text: "Tell us your port and date. We will reply with suitable itineraries and a quote. An enquiry is not a booking.",
  },
};

export type Home = typeof home;

export function getHome(locale: Locale): Home {
  return locale === "en" ? home : contentTranslations[locale].home;
}
