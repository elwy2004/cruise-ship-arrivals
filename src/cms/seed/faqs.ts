/**
 * General FAQs shown on the homepage and contact page.
 *
 * Where a business policy has not been confirmed (payment, cancellation,
 * delays), the answer says terms are confirmed with the quote. Replace those
 * answers with the real policy once it is approved; do not promise anything
 * the business has not committed to.
 */

import type { Locale } from "@/i18n/config";
import { contentTranslations } from "./translations";

export type Faq = { q: string; a: string };

export const generalFaqs: Faq[] = [
  {
    q: "How does port pickup work?",
    a: "Your guide meets you at the port once your ship has cleared passengers to go ashore. Because terminals and disembarkation procedures differ by port and ship, the exact meeting point, timing and how to recognise your guide are confirmed in writing with your itinerary.",
  },
  {
    q: "What happens if my ship arrives late?",
    a: "Ship timings can change. When you enquire, we ask for your scheduled arrival and all-aboard times so the itinerary can be planned around them. How a late arrival or a changed schedule is handled, including any changes to the itinerary or the price, is set out in the terms confirmed with your quote.",
  },
  {
    q: "How much time do I need ashore?",
    a: "It depends on the excursion. Alexandria city tours fit shorter calls, while Luxor from Safaga or Cairo and Giza from Alexandria or Port Said need a long day. Each excursion page lists an estimated duration, and you can check it against your arrival and all-aboard times. We confirm feasibility before quoting.",
  },
  {
    q: "Are the excursions private?",
    a: "Our itineraries are planned as private excursions for your own group, with your own vehicle and guide. Stops can be adjusted to your interests when you enquire.",
  },
  {
    q: "Can you accommodate limited mobility?",
    a: "Tell us about any mobility needs when you enquire. Each excursion page describes the walking and terrain involved, and we will advise honestly on what is comfortable, suggest alternatives, and confirm any arrangements, such as wheelchair availability, in writing.",
  },
  {
    q: "Is a long excursion suitable for children?",
    a: "Families are welcome to enquire. Several itineraries involve long drives, so let us know your children's ages and we can suggest a pace, breaks and sites that suit them. Child seats and any child pricing are confirmed with your quote.",
  },
  {
    q: "How do payment and cancellation work?",
    a: "Payment methods, deposit requirements and the cancellation policy are confirmed in writing with your quote, before you commit to anything. Submitting an enquiry does not create a booking or any obligation to pay.",
  },
];

export function getGeneralFaqs(locale: Locale): Faq[] {
  return locale === "en" ? generalFaqs : contentTranslations[locale].faqs;
}
