/**
 * Photography registry.
 *
 * Every photograph used on the site is listed here once, with its source,
 * photographer and licence. Pages refer to photos by key (e.g. "gizaSphinx"),
 * so swapping an image means editing a single entry.
 *
 * Most images are free-to-use photos from Unsplash under the
 * Unsplash License (https://unsplash.com/license). Each one was checked
 * against the photo's location tag on its Unsplash page, so it shows the
 * place it is captioned as. Replace them with the business's own photography
 * when available: set `src` to a local path in /public (e.g. "/photos/x.jpg")
 * and update the credit fields.
 */

import type { Locale } from "@/i18n/config";
import { contentTranslations } from "./translations";

export type Photo = {
  /** Unsplash CDN base URL (no query string) or a local /public path. */
  src: string;
  /** Descriptive alt text for screen readers. */
  alt: string;
  /** Where the photograph was taken, as tagged at the source. */
  location: string;
  photographer: string;
  /** Page where the photo and its licence can be verified (absent for owned photos). */
  sourceUrl?: string;
  license: "Unsplash License" | "Owned" | "Licensed";
  /** CSS object-position used for consistent crops. */
  position?: string;
};

export const photos = {
  gizaSphinx: {
    src: "https://images.unsplash.com/photo-1568322445389-f64ac2515020",
    alt: "The Great Sphinx of Giza in warm evening light with the Great Pyramid rising behind it",
    location: "Pyramids of Giza, Egypt",
    photographer: "Alex Azabache",
    sourceUrl: "https://unsplash.com/photos/great-sphinx-and-great-pyramid-giza-MoonoldXeqs",
    license: "Unsplash License",
    position: "50% 60%",
  },
  gizaCamels: {
    src: "https://images.unsplash.com/photo-1705628080778-f86b2f90a114",
    alt: "A camel caravan crossing the desert in front of the three Pyramids of Giza",
    location: "Giza, Egypt",
    photographer: "Moxin Wang",
    sourceUrl: "https://unsplash.com/photos/a-group-of-people-riding-camels-in-front-of-three-pyramids-LqKS08FCehc",
    license: "Unsplash License",
    position: "50% 55%",
  },
  alexandriaCitadel: {
    src: "https://images.unsplash.com/photo-1646620288725-69a29e384b28",
    alt: "The Citadel of Qaitbay in Alexandria, a stone fortress flying the Egyptian flag",
    location: "Alexandria, Egypt",
    photographer: "Suhayla Darwish",
    sourceUrl: "https://unsplash.com/photos/a-large-castle-with-a-flag-on-top-of-it-SAbNxiuPLOU",
    license: "Unsplash License",
  },
  alexandriaCitadelSea: {
    src: "https://images.unsplash.com/photo-1555062001-f5006218b24f",
    alt: "The Citadel of Qaitbay standing at the edge of the Mediterranean in Alexandria",
    location: "Alexandria, Egypt",
    photographer: "Octone Yuan",
    sourceUrl: "https://unsplash.com/photos/gray-brick-castle-near-ocean-aLab4z8kpT8",
    license: "Unsplash License",
  },
  alexandriaHarbour: {
    src: "https://images.unsplash.com/photo-1594808815295-52034d585f56",
    alt: "Fishing boats in Alexandria's Eastern Harbour with the Corniche skyline beyond, seen from the citadel",
    location: "Alexandria, Egypt",
    photographer: "Flo P",
    sourceUrl: "https://unsplash.com/photos/white-and-blue-boats-on-sea-near-city-buildings-under-blue-sky-during-daytime-zpmvpEXM_Qc",
    license: "Unsplash License",
  },
  alexandriaPillar: {
    src: "https://images.unsplash.com/photo-1765482989769-8b98988ba204",
    alt: "A tall Roman-era granite column standing against a blue sky in Alexandria",
    location: "Alexandria, Egypt",
    photographer: "Mohamed Elsobayie",
    sourceUrl: "https://unsplash.com/photos/tall-ancient-column-stands-against-a-blue-sky-UyHdg-EbTw0",
    license: "Unsplash License",
  },
  portSaidMosque: {
    src: "https://images.unsplash.com/photo-1674587901966-956973adc199",
    alt: "A white mosque with twin minarets on the waterfront at Port Said",
    location: "Port Said, Egypt",
    photographer: "Omar Adel",
    sourceUrl: "https://unsplash.com/photos/a-large-white-building-with-two-towers-next-to-a-body-of-water-VRjG1o9FNo0",
    license: "Unsplash License",
  },
  portSaidWaterfront: {
    src: "https://images.unsplash.com/photo-1783968203529-53be0b325810",
    alt: "The Egyptian flag flying over a busy pier beside Port Said's historic European-style buildings",
    location: "Port Said, Egypt",
    photographer: "Abdalrhman Abdelbasst",
    sourceUrl: "https://unsplash.com/photos/egyptian-flag-flying-over-a-busy-pier-with-buildings-WOwxvD0dlQA",
    license: "Unsplash License",
  },
  portSaidShip: {
    src: "https://images.unsplash.com/photo-1615287419656-feab0a009516",
    alt: "A large ship passing through the waters off Port Said",
    location: "Port Said, Egypt",
    photographer: "Mohammed Mosaad",
    sourceUrl: "https://unsplash.com/photos/cargo-ship-on-sea-during-daytime-6NXLGfpCuEM",
    license: "Unsplash License",
  },
  safagaBeach: {
    src: "https://images.unsplash.com/photo-1642012609270-71e97d38e602",
    alt: "Palm trees and shade umbrellas on a sandy Red Sea beach at Safaga",
    location: "Safaga, Egypt",
    photographer: "Vadim Berg",
    sourceUrl: "https://unsplash.com/photos/a-sandy-beach-with-palm-trees-and-umbrellas-xA-_3aXQVYs",
    license: "Unsplash License",
  },
  safagaSunset: {
    src: "https://images.unsplash.com/photo-1629067725924-04d1268cce0d",
    alt: "Sunset over the Red Sea coast at Safaga with mountains on the horizon",
    location: "Safaga, Egypt",
    photographer: "Samer Khodeir",
    sourceUrl: "https://unsplash.com/photos/ocean-waves-crashing-on-shore-during-sunset-4Httv3FE8IE",
    license: "Unsplash License",
  },
  luxorKarnak: {
    src: "https://images.unsplash.com/photo-1584719763904-2799b453ba8d",
    alt: "Massive carved sandstone columns at Karnak Temple in Luxor under a blue sky",
    location: "Karnak Temple, Luxor, Egypt",
    photographer: "Mo Gabrail",
    sourceUrl: "https://unsplash.com/photos/brown-concrete-pillars-under-blue-sky-during-daytime-JXQoqzSzpAw",
    license: "Unsplash License",
  },
  luxorHatshepsut: {
    src: "https://images.unsplash.com/photo-1782938397688-da16c3e49c25",
    alt: "The terraced Mortuary Temple of Hatshepsut set against the cliffs of Luxor's West Bank",
    location: "Temple of Hatshepsut, Luxor, Egypt",
    photographer: "Alessandro Santoro",
    sourceUrl: "https://unsplash.com/photos/mortuary-temple-of-hatshepsut-in-the-desert-mountains-RVDTdObtqE0",
    license: "Unsplash License",
  },
  luxorHatshepsutAerial: {
    src: "https://images.unsplash.com/photo-1632944284335-1f80d44244ea",
    alt: "Aerial view of the Temple of Hatshepsut beneath the desert cliffs of Deir el-Bahari",
    location: "Luxor, Egypt",
    photographer: "Dmitrii Zhodzishskii",
    sourceUrl: "https://unsplash.com/photos/an-aerial-view-of-a-large-building-in-the-desert-jSPx-qvt518",
    license: "Unsplash License",
  },
  luxorTomb: {
    src: "https://images.unsplash.com/photo-1632944398987-494eebe663be",
    alt: "A stone passage descending into a painted royal tomb in the Valley of the Kings",
    location: "Valley of the Kings, Luxor, Egypt",
    photographer: "Dmitrii Zhodzishskii",
    sourceUrl: "https://unsplash.com/photos/ancient-egyptian-tomb-with-painted-walls-5aEHOQrb2Qk",
    license: "Unsplash License",
  },
  luxorBalloons: {
    src: "https://images.unsplash.com/photo-1696269061408-9e8572651ca3",
    alt: "Hot-air balloons rising at sunrise over the Valley of the Kings in Luxor",
    location: "Valley of the Kings, Luxor, Egypt",
    photographer: "Joe deSousa",
    sourceUrl: "https://unsplash.com/photos/a-bunch-of-hot-air-balloons-flying-in-the-sky-v4HHLOyNK0k",
    license: "Unsplash License",
  },
  luxorFelucca: {
    src: "https://images.unsplash.com/photo-1770251693846-4167f4c049c6",
    alt: "A traditional felucca under sail on the Nile at Luxor with palms and hills on the far bank",
    location: "Luxor, Egypt",
    photographer: "Anthony Chen",
    sourceUrl: "https://unsplash.com/photos/a-traditional-felucca-sails-on-the-nile-river-pp75Ya8DoFo",
    license: "Unsplash License",
  },
  cairoCitadel: {
    src: "https://images.unsplash.com/photo-1666243811072-11da4cf8be72",
    alt: "The domes and slender minarets of the Mosque of Muhammad Ali at the Cairo Citadel",
    location: "Cairo, Egypt",
    photographer: "Ludovico Di Giorgi",
    sourceUrl: "https://unsplash.com/photos/mosque-of-muhammad-ali-with-towers-NF_d70b4d14",
    license: "Unsplash License",
  },
  cairoKhan: {
    src: "https://images.unsplash.com/photo-1710211288826-b7df3ab71588",
    alt: "A narrow lane of lanterns and crafts in the Khan el-Khalili bazaar, Cairo",
    location: "Khan el-Khalili, Cairo, Egypt",
    photographer: "Thales Botelho de Sousa",
    sourceUrl: "https://unsplash.com/photos/a-narrow-alley-way-with-a-lot-of-items-on-display-MB2eoqiNKiw",
    license: "Unsplash License",
  },
  // Guest photography from Narmer Tours excursions, used with the guests' agreement.
  guestsGizaSphinx: {
    src: "/photos/guests-giza-sphinx.jpg",
    alt: "Guests of Narmer Tours in front of the Great Sphinx, with the Great Pyramid behind",
    location: "Great Sphinx, Giza",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 40%",
  },
  guestsGreatPyramid: {
    src: "/photos/guests-great-pyramid.jpg",
    alt: "Guests of Narmer Tours at the foot of the Great Pyramid of Giza",
    location: "Great Pyramid, Giza",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 70%",
  },
  guestsGizaCamels: {
    src: "/photos/guests-giza-camels.jpg",
    alt: "Guests of Narmer Tours riding camels on the Giza plateau",
    location: "Giza plateau",
    photographer: "Narmer Tours",
    license: "Owned",
  },
  guestsGizaPanorama: {
    src: "/photos/guests-giza-panorama.jpg",
    alt: "Guests of Narmer Tours on the Giza plateau with the pyramids on the horizon",
    location: "Giza plateau",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 65%",
  },
  guestsGizaPlateau: {
    src: "/photos/guests-giza-plateau.jpg",
    alt: "Guests of Narmer Tours on the Giza plateau with the pyramids behind",
    location: "Giza plateau",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 60%",
  },
  guestsSphinx: {
    src: "/photos/guests-sphinx.jpg",
    alt: "Guests of Narmer Tours beside the Great Sphinx of Giza",
    location: "Great Sphinx, Giza",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 45%",
  },
  guestsGizaLunch: {
    src: "/photos/guests-giza-lunch.jpg",
    alt: "Guests of Narmer Tours at lunch on a shaded terrace with the pyramids in view",
    location: "Lunch with a pyramid view, Giza",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 60%",
  },
  guestsGemEntrance: {
    src: "/photos/guests-gem-entrance.jpg",
    alt: "Guests of Narmer Tours at the entrance of the Grand Egyptian Museum",
    location: "Grand Egyptian Museum, Giza",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 45%",
  },
  guestsGemFacade: {
    src: "/photos/guests-gem-facade.jpg",
    alt: "Guests of Narmer Tours outside the Grand Egyptian Museum",
    location: "Grand Egyptian Museum, Giza",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 70%",
  },
  guestsKarnak: {
    src: "/photos/guests-karnak.jpg",
    alt: "Guests of Narmer Tours among the columns of the Great Hypostyle Hall at Karnak",
    location: "Karnak Temple, Luxor",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 60%",
  },
  guestsMedinetHabu: {
    src: "/photos/guests-medinet-habu.jpg",
    alt: "Guests of Narmer Tours in the courts of Medinet Habu",
    location: "Medinet Habu, Luxor West Bank",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 60%",
  },
  medinetHabuPylon: {
    src: "/photos/medinet-habu-pylon.jpg",
    alt: "A Narmer Tours sign held up in front of the first pylon of Medinet Habu",
    location: "Medinet Habu, Luxor West Bank",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 40%",
  },
  guestsQaitbay: {
    src: "/photos/guests-qaitbay.jpg",
    alt: "Guests of Narmer Tours in front of the Citadel of Qaitbay",
    location: "Citadel of Qaitbay, Alexandria",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 55%",
  },
  guestsQaitbay2: {
    src: "/photos/guests-qaitbay-2.jpg",
    alt: "Guests of Narmer Tours on the approach to the Citadel of Qaitbay",
    location: "Citadel of Qaitbay, Alexandria",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 55%",
  },
  guestsRomanTheatre: {
    src: "/photos/guests-roman-theatre.jpg",
    alt: "A guest of Narmer Tours at the Roman Theatre of Kom el-Dikka",
    location: "Roman Theatre, Alexandria",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 55%",
  },
  guestsBibliotheca: {
    src: "/photos/guests-bibliotheca.jpg",
    alt: "Guests of Narmer Tours outside the Bibliotheca Alexandrina",
    location: "Bibliotheca Alexandrina",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "50% 60%",
  },
  guestsCorniche: {
    src: "/photos/guests-corniche.jpg",
    alt: "Guests of Narmer Tours on the Alexandria Corniche, with Qaitbay across the harbour",
    location: "Corniche, Alexandria",
    photographer: "Narmer Tours",
    license: "Owned",
    position: "60% 55%",
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

/** A photo with its alt text and location in the given language. */
export function getPhoto(key: PhotoKey, locale: Locale): Photo {
  const photo: Photo = photos[key];
  return locale === "en" ? photo : { ...photo, ...contentTranslations[locale].photos[key] };
}
