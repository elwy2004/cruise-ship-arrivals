import { resolve } from "./fields";
import { typeDef } from "./registry";
import type { Locale } from "@/i18n/config";
import type { Tour, Dahabiya, Excursion, Faq, Home, Navigation, Nile, Page, Photo, Port, Post, Seo, Settings, Testimonial } from "./types";

/**
 * Pure functions turning stored entry data into public shapes for one
 * language. Used for the live site (published data) and for admin previews
 * (draft data), so a preview always renders exactly like the real page.
 */

type Raw = Record<string, unknown>;
const r = (type: string, data: unknown, locale: Locale) => resolve(typeDef(type).fields, data, locale);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function seo(v: unknown): Seo {
  const s = (v ?? {}) as Raw;
  return { metaTitle: str(s.metaTitle), metaDescription: str(s.metaDescription), ogImage: str(s.ogImage), noindex: s.noindex === true };
}

export function resolveTour(id: string, slug: string, data: unknown, locale: Locale): Tour {
  const d = r("tour", data, locale);
  const price = (d.price ?? {}) as Raw;
  return {
    id,
    slug,
    title: str(d.title),
    duration: str(d.duration),
    summary: str(d.summary),
    days: ((d.days as Raw[]) ?? []).map((x) => ({ title: str(x.title), text: str(x.text), meals: str(x.meals), optional: strs(x.optional) })),
    included: strs(d.included),
    cancellation: strs(d.cancellation),
    children: strs(d.children),
    price: { enabled: price.enabled === true, from: typeof price.from === "number" ? price.from : null, currency: str(price.currency) || "USD", basis: str(price.basis) },
    heroPhoto: str(d.heroPhoto),
    gallery: strs(d.gallery),
    seo: seo(d.seo),
  };
}

export function resolveDahabiya(id: string, slug: string, data: unknown, locale: Locale): Dahabiya {
  const d = r("dahabiya", data, locale);
  return {
    id,
    slug,
    name: str(d.name),
    tagline: str(d.tagline),
    summary: str(d.summary),
    story: strs(d.story),
    facts: (d.facts as Dahabiya["facts"]) ?? [],
    features: strs(d.features),
    routes: (d.routes as Dahabiya["routes"]) ?? [],
    departures: (d.departures as Dahabiya["departures"]) ?? [],
    ratesNote: str(d.ratesNote),
    days: (d.days as Dahabiya["days"]) ?? [],
    included: strs(d.included),
    excluded: strs(d.excluded),
    heroPhoto: str(d.heroPhoto),
    gallery: strs(d.gallery),
    reviews: (d.reviews as Dahabiya["reviews"]) ?? [],
    seo: seo(d.seo),
  };
}

export function resolvePort(id: string, slug: string, data: unknown, locale: Locale): Port {
  const d = r("port", data, locale);
  return {
    id,
    slug,
    name: str(d.name),
    portName: str(d.portName),
    coast: str(d.coast),
    focus: str(d.focus),
    intro: str(d.intro),
    headline: str(d.headline),
    story: strs(d.story),
    gateways: strs(d.gateways),
    transfer: (d.transfer as { label: string; value: string }[]) ?? [],
    planningNotes: strs(d.planningNotes),
    heroPhoto: str(d.heroPhoto),
    cardPhoto: str(d.cardPhoto),
    detailPhotos: strs(d.detailPhotos),
    guestPhotos: strs(d.guestPhotos),
    seo: seo(d.seo),
  };
}

/** `portSlugs` maps port entry ids to slugs. */
export function resolveExcursion(id: string, slug: string, data: unknown, locale: Locale, portSlugs: Record<string, string>): Excursion {
  const d = r("excursion", data, locale);
  const duration = (d.duration ?? {}) as Excursion["duration"];
  const price = (d.price ?? {}) as { enabled?: boolean; from?: number | null; currency?: string; basis?: string };
  return {
    id,
    slug,
    title: str(d.title),
    port: portSlugs[str(d.port)] ?? "",
    status: d.inventoryStatus === "confirmed" ? "confirmed" : "sample",
    featured: d.featured === true,
    destinations: strs(d.destinations),
    types: strs(d.types) as Excursion["types"],
    duration: { minHours: Number(duration.minHours) || 0, maxHours: Number(duration.maxHours) || 0, status: duration.status === "confirmed" ? "confirmed" : "estimate" },
    requiredTimeAshoreHours: Number(d.requiredTimeAshoreHours) || 0,
    activity: (str(d.activity) || "moderate") as Excursion["activity"],
    hook: str(d.hook),
    overview: strs(d.overview),
    highlights: strs(d.highlights),
    itinerary: (d.itinerary as Excursion["itinerary"]) ?? [],
    inclusions: (d.inclusions as Excursion["inclusions"]) ?? [],
    exclusions: (d.exclusions as Excursion["exclusions"]) ?? [],
    pickup: str(d.pickup),
    returnPlanning: str(d.returnPlanning),
    accessibility: strs(d.accessibility),
    faqs: (d.faqs as Faq[]) ?? [],
    heroPhoto: str(d.heroPhoto),
    gallery: strs(d.gallery),
    guestPhotos: strs(d.guestPhotos),
    price: price.enabled && typeof price.from === "number" ? { from: price.from, currency: price.currency ?? "USD", basis: price.basis ?? "" } : null,
    seo: seo(d.seo),
  };
}

/** `excursionSlugs` maps excursion entry ids to slugs. */
export function resolvePost(id: string, slug: string, data: unknown, locale: Locale, excursionSlugs: Record<string, string>): Post {
  const d = r("post", data, locale);
  return {
    id,
    slug,
    title: str(d.title),
    description: str(d.description),
    published: str(d.date),
    heroPhoto: str(d.heroPhoto),
    body: (d.body as Post["body"]) ?? [],
    related: strs(d.related).map((x) => excursionSlugs[x]).filter(Boolean),
    seo: seo(d.seo),
  };
}

export function resolveFaq(data: unknown, locale: Locale): Faq {
  const d = r("faq", data, locale);
  return { q: str(d.q), a: str(d.a) };
}

export function resolveTestimonial(id: string, data: unknown, locale: Locale, excursionSlugs: Record<string, string>): Testimonial {
  const d = r("testimonial", data, locale);
  return {
    id,
    quote: str(d.quote),
    name: str(d.name),
    origin: str(d.origin),
    excursion: excursionSlugs[str(d.excursion)] ?? null,
    rating: typeof d.rating === "number" ? d.rating : null,
    photo: str(d.photo),
  };
}

export function resolveHome(data: unknown, locale: Locale): Home {
  return r("home", data, locale) as unknown as Home;
}

export function resolveNile(data: unknown, locale: Locale): Nile {
  return r("nile", data, locale) as unknown as Nile;
}

export function resolveNavigation(data: unknown, locale: Locale): Navigation {
  const d = r("navigation", data, locale) as unknown as Navigation;
  return { header: d.header ?? [], footer: d.footer ?? [], legal: d.legal ?? [], showPorts: d.showPorts !== false };
}

const cleanEmail = (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? v.trim() : null);
const cleanNumber = (v: string) => {
  const digits = v.replace(/[^\d]/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
};

export function resolveSettings(data: unknown, locale: Locale): Settings {
  const d = r("settings", data, locale);
  const contact = (d.contact ?? {}) as Raw;
  const announcement = (d.announcement ?? {}) as Raw;
  const theme = (d.theme ?? {}) as Raw;
  const color = (v: unknown, fallback: string) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback);
  return {
    siteName: str(d.siteName) || "Cruise Ship Arrivals",
    tagline: str(d.tagline),
    description: str(d.description),
    footerBlurb: str(d.footerBlurb),
    legal: str(d.legal),
    logo: str(d.logo),
    logoLight: str(d.logoLight),
    favicon: str(d.favicon),
    ogImage: str(d.ogImage),
    contact: {
      email: cleanEmail(str(contact.email)),
      phone: str(contact.phone).trim() || null,
      whatsapp: cleanNumber(str(contact.whatsapp)),
    },
    socials: ((d.socials as { platform: string; url: string }[]) ?? []).filter((s) => s.url),
    announcement: { enabled: announcement.enabled === true && !!str(announcement.text), text: str(announcement.text), href: str(announcement.href) },
    theme: { signal: color(theme.signal, "#c8312b"), navy: color(theme.navy, "#102b3f") },
    allowIndexing: d.allowIndexing !== false,
  };
}

export function resolvePage(id: string, slug: string, data: unknown, locale: Locale): Page {
  const d = r("page", data, locale);
  return {
    id,
    slug,
    title: str(d.title),
    showBreadcrumb: d.showBreadcrumb !== false,
    sections: (d.sections as Page["sections"]) ?? [],
    seo: seo(d.seo),
  };
}

type MediaRow = {
  id: string;
  url: string;
  alt: unknown;
  caption: unknown;
  photographer: string | null;
  sourceUrl: string | null;
  license: string;
  position: string | null;
  width: number | null;
  height: number | null;
  mimeType: string;
};

export function resolveMedia(m: MediaRow, locale: Locale): Photo {
  const pick = (v: unknown) => {
    const o = (v ?? {}) as Record<string, string>;
    return o[locale] || o.en || "";
  };
  return {
    id: m.id,
    src: m.url,
    alt: pick(m.alt),
    location: pick(m.caption),
    photographer: m.photographer ?? "",
    sourceUrl: m.sourceUrl,
    license: m.license,
    position: m.position,
    width: m.width,
    height: m.height,
    mimeType: m.mimeType,
  };
}
