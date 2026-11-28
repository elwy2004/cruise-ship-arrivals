import type { Block } from "./fields";
import type { Locale } from "@/i18n/config";
import type { ActivityLevel, ExperienceType } from "@/content/taxonomy";

/**
 * Public content shapes: what the website renders for one language, after
 * resolving CMS entries (see resolve.ts). Admin-only data never appears here.
 */

export type { Block };
export type PortSlug = string;
export type PhotoKey = string;

export type Photo = {
  id: string;
  src: string;
  alt: string;
  location: string;
  photographer: string;
  sourceUrl?: string | null;
  license: string;
  position?: string | null;
  width?: number | null;
  height?: number | null;
  mimeType: string;
};

export type Seo = { metaTitle: string; metaDescription: string; ogImage: string; noindex: boolean };

export type Port = {
  id: string;
  slug: PortSlug;
  name: string;
  portName: string;
  coast: string;
  focus: string;
  intro: string;
  headline: string;
  story: string[];
  gateways: string[];
  transfer: { label: string; value: string }[];
  planningNotes: string[];
  heroPhoto: PhotoKey;
  cardPhoto: PhotoKey;
  detailPhotos: PhotoKey[];
  guestPhotos: PhotoKey[];
  seo: Seo;
};

export type Tour = {
  id: string;
  slug: string;
  title: string;
  duration: string;
  summary: string;
  days: { title: string; text: string; meals: string; optional: string[] }[];
  included: string[];
  cancellation: string[];
  children: string[];
  price: { enabled: boolean; from: number | null; currency: string; basis: string };
  heroPhoto: PhotoKey;
  gallery: PhotoKey[];
  seo: Seo;
};

export type Dahabiya = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  story: string[];
  facts: { label: string; value: string }[];
  features: string[];
  routes: { name: string; length: string; price: string; intro: string; days: { title: string; text: string }[] }[];
  departures: { dates: string; length: string }[];
  ratesNote: string;
  days: { title: string; text: string }[];
  included: string[];
  excluded: string[];
  heroPhoto: PhotoKey;
  gallery: PhotoKey[];
  reviews: { quote: string; author: string; detail: string }[];
  seo: Seo;
};

export type Excursion = {
  id: string;
  slug: string;
  title: string;
  port: PortSlug;
  status: "sample" | "confirmed";
  featured: boolean;
  destinations: string[];
  types: ExperienceType[];
  duration: { minHours: number; maxHours: number; status: "estimate" | "confirmed" };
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
  guestPhotos: PhotoKey[];
  price: null | { from: number; currency: string; basis: string };
  seo: Seo;
};

export type Faq = { q: string; a: string };

export type Testimonial = { id: string; quote: string; name: string; origin: string; excursion: string | null; rating: number | null; photo: PhotoKey };

export type Post = {
  id: string;
  slug: string;
  title: string;
  description: string;
  published: string;
  heroPhoto: PhotoKey;
  body: Block[];
  related: string[];
  seo: Seo;
};

export type NavLink = { label: string; href: string };
export type Navigation = {
  header: (NavLink & { children: NavLink[] })[];
  footer: NavLink[];
  legal: NavLink[];
  showPorts: boolean;
};

export type Settings = {
  siteName: string;
  tagline: string;
  description: string;
  footerBlurb: string;
  legal: string;
  logo: PhotoKey;
  logoLight: PhotoKey;
  favicon: PhotoKey;
  ogImage: PhotoKey;
  contact: { email: string | null; phone: string | null; whatsapp: string | null };
  socials: { platform: string; url: string }[];
  announcement: { enabled: boolean; text: string; href: string };
  theme: { signal: string; navy: string };
  allowIndexing: boolean;
};

type Copy = { eyebrow: string; title: string; text: string };

export type Home = {
  hero: { eyebrow: string; headline: string; text: string; photo: PhotoKey };
  searchTitle: string;
  promo: { title: string; text: string; href: string; photo: PhotoKey }[];
  ports: Copy;
  featured: Copy;
  reassurance: { eyebrow: string; title: string; photo: PhotoKey; items: { title: string; text: string }[] };
  howItWorks: { eyebrow: string; title: string; steps: { title: string; text: string }[] };
  destinations: { eyebrow: string; slides: { name: string; text: string; href: string; photo: PhotoKey }[] };
  editorial: { eyebrow: string; title: string; text: string; photo: PhotoKey; linkLabel: string; linkHref: string };
  guests: { eyebrow: string; title: string; photos: PhotoKey[] };
  testimonials: { eyebrow: string; title: string };
  faqs: { eyebrow: string; title: string };
  final: { title: string; text: string; photo: PhotoKey };
  seo: Seo;
};

export type Nile = {
  eyebrow: string;
  title: string;
  text: string;
  heroPhoto: PhotoKey;
  introTitle: string;
  intro: string[];
  introPhoto: PhotoKey;
  waysTitle: string;
  ways: { title: string; text: string; points: string[] }[];
  routesTitle: string;
  routesText: string;
  routes: { name: string; length: string; text: string; stops: string[] }[];
  sampleNote: string;
  sightsTitle: string;
  sights: { title: string; text: string }[];
  cruiseTitle: string;
  cruiseText: string[];
  stripPhotos: PhotoKey[];
  faqTitle: string;
  faqs: Faq[];
  ctaTitle: string;
  ctaText: string;
  seo: Seo;
};

export type Section = { id: string; type: string; data: Record<string, unknown> };

export type Page = { id: string; slug: string; title: string; showBreadcrumb: boolean; sections: Section[]; seo: Seo };

/** Everything the layout shares with client components for one language. */
export type SiteData = {
  locale: Locale;
  settings: Settings;
  navigation: Navigation;
  ports: Port[];
  excursions: Excursion[];
  media: Record<string, Photo>;
  faqs: Faq[];
  testimonials: Testimonial[];
};
