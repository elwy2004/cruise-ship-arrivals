/**
 * Imports the website's original content (src/cms/seed/*) into the CMS database.
 *
 *   npm run cms:import            → adds anything missing; never overwrites admin edits
 *   npm run cms:import -- --force → also re-imports entries that already exist (asks no questions: use with care)
 *   npm run cms:import -- --only=azhar → re-imports just the entry with that slug, leaving every other entry alone
 *   npm run cms:import -- --only=home:main → the same, for a slug several types share (comma-separate several)
 *
 * Safe to run repeatedly. Every imported entry is published, so the public
 * site looks exactly as before the CMS was introduced.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { locales, type Locale } from "../src/i18n/config";
import { getDictionary } from "../src/i18n/dictionaries";
import { excursions as enExcursions } from "../src/cms/seed/excursions";
import { ports as enPorts } from "../src/cms/seed/ports";
import { home as enHome } from "../src/cms/seed/home";
import { generalFaqs as enFaqs } from "../src/cms/seed/faqs";
import { photos, type Photo } from "../src/cms/seed/images";
import { getNile, nilePhotos } from "../src/cms/seed/nile";
import { dahabiyaPhotos, dahabiyas } from "../src/cms/seed/dahabiyas";
import programmes from "../src/cms/seed/programmes.json";
import { egyptTours, tourPhotos, tourPolicies } from "../src/cms/seed/egypt-tours";
import { posts } from "../src/cms/seed/blog";
import { contentTranslations } from "../src/cms/seed/translations";
import { navigation } from "../src/content/site";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const force = process.argv.includes("--force");
const only = new Set(process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length).split(",") ?? []);
const json = (v: unknown) => v as Prisma.InputJsonValue;

type L<T> = Record<Locale, T>;
const tr = (l: Exclude<Locale, "en">) => contentTranslations[l];
const dict = (l: Locale) => getDictionary(l);
/** Builds { en, it, es } from a function of the locale. */
const loc = <T>(f: (l: Locale) => T): L<T> => Object.fromEntries(locales.map((l) => [l, f(l)])) as L<T>;
/** Zips per-language lists item by item into a list of localized items. */
function zip<T, R>(lists: L<T[]>, f: (items: L<T>) => R): R[] {
  return lists.en.map((_, i) => f(loc((l) => lists[l][i] ?? lists.en[i])));
}
const emptySeo = () => ({ metaTitle: loc(() => ""), metaDescription: loc(() => ""), ogImage: "", noindex: false });

let created = 0;
let skipped = 0;

async function upsertEntry(type: string, slug: string, data: unknown, sortOrder = 0) {
  const existing = await db.entry.findFirst({ where: { type, slug, deletedAt: null } });
  if (existing && !force && !only.has(slug) && !only.has(`${type}:${slug}`)) {
    skipped++;
    return existing;
  }
  const fields = {
    draft: json(data),
    published: json(data),
    publishedSlug: slug,
    status: "PUBLISHED" as const,
    hasChanges: false,
    publishedAt: new Date(),
    sortOrder,
  };
  const entry = existing
    ? await db.entry.update({ where: { id: existing.id }, data: { ...fields, version: existing.version + 1 } })
    : await db.entry.create({ data: { type, slug, ...fields } });
  await db.revision.create({ data: { entryId: entry.id, version: entry.version, data: json(data), kind: "import" } });
  created++;
  return entry;
}

async function importMedia() {
  const items: Prisma.MediaCreateInput[] = Object.entries(photos as Record<string, Photo>).map(([key, p]) => ({
    id: key,
    url: p.src,
    storage: p.src.startsWith("http") ? "external" : "static",
    filename: p.src.split("/").pop() ?? key,
    mimeType: "image/jpeg",
    alt: loc((l) => (l === "en" ? p.alt : tr(l).photos[key as keyof typeof photos].alt)),
    caption: loc((l) => (l === "en" ? p.location : tr(l).photos[key as keyof typeof photos].location)),
    photographer: p.photographer,
    sourceUrl: p.sourceUrl ?? null,
    license: p.license,
    position: p.position ?? null,
  }));
  const brand: Prisma.MediaCreateInput[] = [
    { id: "logo", url: "/logo.png", storage: "static", filename: "logo.png", mimeType: "image/png", width: 640, height: 406, alt: loc(() => "Cruise Ship Arrivals"), caption: loc(() => "Logo"), license: "Owned" },
    { id: "logoLight", url: "/logo-light.png", storage: "static", filename: "logo-light.png", mimeType: "image/png", width: 640, height: 406, alt: loc(() => "Cruise Ship Arrivals"), caption: loc(() => "Logo (light)"), license: "Owned" },
    { id: "favicon", url: "/icon.svg", storage: "static", filename: "icon.svg", mimeType: "image/svg+xml", alt: loc(() => "Cruise Ship Arrivals"), caption: loc(() => "Favicon"), license: "Owned" },
  ];
  const boats: Prisma.MediaCreateInput[] = dahabiyaPhotos.map((p) => ({
    id: p.id,
    url: p.src,
    storage: "static",
    filename: p.src.split("/").pop() ?? p.id,
    mimeType: p.src.endsWith(".webp") ? "image/webp" : "image/jpeg",
    alt: p.alt,
    caption: p.caption,
    photographer: p.photographer,
    sourceUrl: p.sourceUrl,
    license: "Owned",
    position: p.position ?? null,
  }));
  const tourMedia: Prisma.MediaCreateInput[] = tourPhotos.map((p) => ({
    id: p.id,
    url: p.src,
    storage: "static",
    filename: p.src.split("/").pop() ?? p.id,
    mimeType: "image/jpeg",
    alt: p.alt,
    caption: p.caption,
    photographer: "Treasure Egypt Tours",
    sourceUrl: "https://treasureegypttours.com/",
    license: "Owned",
  }));
  for (const m of [...items, ...boats, ...tourMedia, ...brand]) {
    const exists = await db.media.findUnique({ where: { id: m.id! } });
    if (exists && !force) continue;
    await db.media.upsert({ where: { id: m.id! }, create: m, update: m });
  }
}

async function main() {
  await importMedia();

  // ── Ports ───────────────────────────────────────────────────────────────
  const portIds: Record<string, string> = {};
  for (const [i, p] of enPorts.entries()) {
    const t = (l: Locale) => (l === "en" ? p : { ...p, ...tr(l).ports[p.slug] });
    const entry = await upsertEntry(
      "port",
      p.slug,
      {
        name: loc((l) => t(l).name),
        portName: loc((l) => t(l).portName),
        coast: loc((l) => t(l).coast),
        focus: loc((l) => t(l).focus),
        intro: loc((l) => t(l).intro),
        headline: loc((l) => t(l).headline),
        story: loc((l) => t(l).story),
        gateways: loc((l) => t(l).gateways),
        transfer: zip(loc((l) => t(l).transfer), (x) => ({ label: loc((l) => x[l].label), value: loc((l) => x[l].value) })),
        planningNotes: loc((l) => t(l).planningNotes),
        heroPhoto: p.heroPhoto,
        cardPhoto: p.cardPhoto,
        detailPhotos: p.detailPhotos,
        guestPhotos: p.guestPhotos,
        seo: emptySeo(),
      },
      i + 1,
    );
    portIds[p.slug] = entry.id;
  }

  // ── Excursions ──────────────────────────────────────────────────────────
  const excursionIds: Record<string, string> = {};
  for (const [i, e] of enExcursions.entries()) {
    const t = (l: Locale) => (l === "en" ? e : { ...e, ...tr(l).excursions[e.slug] });
    const entry = await upsertEntry(
      "excursion",
      e.slug,
      {
        title: loc((l) => t(l).title),
        hook: loc((l) => t(l).hook),
        port: portIds[e.port],
        inventoryStatus: e.status,
        featured: !!e.featured,
        types: e.types,
        destinations: loc((l) => t(l).destinations),
        duration: e.duration,
        requiredTimeAshoreHours: e.requiredTimeAshoreHours,
        activity: e.activity,
        overview: loc((l) => t(l).overview),
        highlights: loc((l) => t(l).highlights),
        itinerary: zip(loc((l) => t(l).itinerary), (x) => ({ when: loc((l) => x[l].when), title: loc((l) => x[l].title), detail: loc((l) => x[l].detail) })),
        inclusions: zip(loc((l) => t(l).inclusions), (x) => ({ item: loc((l) => x[l].item), confirm: !!x.en.confirm })),
        exclusions: zip(loc((l) => t(l).exclusions), (x) => ({ item: loc((l) => x[l].item), confirm: !!x.en.confirm })),
        pickup: loc((l) => t(l).pickup),
        returnPlanning: loc((l) => t(l).returnPlanning),
        accessibility: loc((l) => t(l).accessibility),
        faqs: zip(loc((l) => t(l).faqs), (x) => ({ q: loc((l) => x[l].q), a: loc((l) => x[l].a) })),
        heroPhoto: e.heroPhoto,
        gallery: e.gallery,
        guestPhotos: e.guestPhotos ?? [],
        price: { enabled: false, from: null, currency: "USD", basis: loc(() => "") },
        seo: emptySeo(),
      },
      i + 1,
    );
    excursionIds[e.slug] = entry.id;
  }

  // ── The owner's Alexandria and Port Said programmes (2026-11-06) ──────────
  for (const [i, { slug, port, ...p }] of programmes.entries()) {
    const entry = await upsertEntry(
      "excursion",
      slug,
      {
        ...p,
        port: portIds[port],
        inventoryStatus: "confirmed",
        featured: false,
        accessibility: loc(() => []),
        faqs: [],
        seo: emptySeo(),
      },
      100 + i,
    );
    excursionIds[slug] = entry.id;
  }

  // ── Egypt tours from treasureegypttours.com (2026-11-06) ────────────────
  const texts = (items: { en: string; it: string; es: string }[]) => loc((l) => items.map((x) => x[l]));
  for (const [i, tour] of egyptTours.entries()) {
    const { days, included } = tour;
    await upsertEntry(
      "tour",
      tour.slug,
      {
        title: tour.title,
        duration: tour.duration,
        summary: tour.summary,
        heroPhoto: tour.heroPhoto,
        gallery: tour.gallery,
        days: days.map((d) => ({ title: d.title, text: d.text, meals: d.meals, optional: texts(d.optional) })),
        included: texts(included),
        cancellation: texts(tourPolicies.cancellation),
        children: texts(tourPolicies.children),
        price: { enabled: false, from: null, currency: "USD", basis: loc(() => "") },
        seo: emptySeo(),
      },
      i + 1,
    );
  }

  // ── Dahabiyas ───────────────────────────────────────────────────────────
  for (const [i, { slug, ...boat }] of dahabiyas.entries()) {
    await upsertEntry("dahabiya", slug, { ...boat, seo: emptySeo() }, i + 1);
  }

  // ── Blog posts ──────────────────────────────────────────────────────────
  for (const [i, p] of posts.entries()) {
    await upsertEntry(
      "post",
      p.slug,
      {
        title: loc((l) => p.text[l].title),
        description: loc((l) => p.text[l].description),
        date: p.published,
        heroPhoto: p.heroPhoto,
        body: loc((l) => p.text[l].body),
        related: p.related.map((s) => excursionIds[s]).filter(Boolean),
        seo: emptySeo(),
      },
      i + 1,
    );
  }

  // ── FAQs ────────────────────────────────────────────────────────────────
  const faqLists = loc((l) => (l === "en" ? enFaqs : tr(l).faqs));
  for (const [i, f] of zip(faqLists, (x) => ({ q: loc((l) => x[l].q), a: loc((l) => x[l].a) })).entries()) {
    await upsertEntry("faq", `faq-${i + 1}`, f, i + 1);
  }

  // ── Homepage ────────────────────────────────────────────────────────────
  const h = (l: Locale) => (l === "en" ? enHome : tr(l).home);
  const promoPhotos = [
    { href: "/shore-excursions", photo: "guestsGizaSphinx" },
    { href: "/nile-cruises", photo: "luxorFelucca" },
    { href: "/blog", photo: "alexandriaCitadelSea" },
  ];
  const slides = [
    { photo: "luxorKarnak", href: "/ports/safaga" },
    { photo: "gizaCamels", href: "/ports/port-said" },
    { photo: "alexandriaHarbour", href: "/ports/alexandria" },
    { photo: "luxorFelucca", href: "/nile-cruises" },
  ];
  await upsertEntry("home", "main", {
    hero: { eyebrow: loc((l) => h(l).hero.eyebrow), headline: loc((l) => h(l).hero.headline), text: loc((l) => h(l).hero.text), photo: enHome.hero.photo },
    searchTitle: loc((l) => dict(l).home.searchTitle),
    promo: promoPhotos.map((p, i) => ({ title: loc((l) => dict(l).home.promo[i].title), text: loc((l) => dict(l).home.promo[i].text), href: p.href, photo: p.photo })),
    ports: { eyebrow: loc((l) => h(l).ports.eyebrow), title: loc((l) => h(l).ports.title), text: loc((l) => h(l).ports.text) },
    featured: { eyebrow: loc((l) => dict(l).home.carouselEyebrow), title: loc((l) => dict(l).home.carouselTitle), text: loc((l) => h(l).featured.text) },
    reassurance: {
      eyebrow: loc((l) => h(l).reassurance.eyebrow),
      title: loc((l) => h(l).reassurance.title),
      photo: "portSaidShip",
      items: zip(loc((l) => h(l).reassurance.items), (x) => ({ title: loc((l) => x[l].title), text: loc((l) => x[l].text) })),
    },
    howItWorks: {
      eyebrow: loc((l) => h(l).howItWorks.eyebrow),
      title: loc((l) => h(l).howItWorks.title),
      steps: zip(loc((l) => h(l).howItWorks.steps), (x) => ({ title: loc((l) => x[l].title), text: loc((l) => x[l].text) })),
    },
    destinations: {
      eyebrow: loc((l) => dict(l).home.destinationsEyebrow),
      slides: slides.map((s, i) => ({ name: loc((l) => dict(l).home.destinations[i].name), text: loc((l) => dict(l).home.destinations[i].text), href: s.href, photo: s.photo })),
    },
    editorial: {
      eyebrow: loc((l) => h(l).editorial.eyebrow),
      title: loc((l) => h(l).editorial.title),
      text: loc((l) => h(l).editorial.text),
      photo: enHome.editorial.photo,
      linkLabel: loc((l) => h(l).editorial.link.label),
      linkHref: enHome.editorial.link.href,
    },
    guests: { eyebrow: loc((l) => h(l).guests.eyebrow), title: loc((l) => h(l).guests.title), photos: enHome.guests.photos },
    testimonials: {
      eyebrow: { en: "Guest reviews", it: "Recensioni", es: "Opiniones" },
      title: { en: "What our guests say", it: "Cosa dicono i nostri ospiti", es: "Lo que dicen nuestros viajeros" },
    },
    faqs: { eyebrow: loc((l) => h(l).faqs.eyebrow), title: loc((l) => h(l).faqs.title) },
    final: { title: loc((l) => h(l).final.title), text: loc((l) => h(l).final.text), photo: "safagaSunset" },
    seo: emptySeo(),
  });

  // ── Nile page ───────────────────────────────────────────────────────────
  const n = (l: Locale) => getNile(l);
  await upsertEntry("nile", "main", {
    eyebrow: loc((l) => n(l).eyebrow),
    title: loc((l) => n(l).title),
    text: loc((l) => n(l).text),
    heroPhoto: nilePhotos.hero,
    introTitle: loc((l) => n(l).introTitle),
    intro: loc((l) => n(l).intro),
    introPhoto: nilePhotos.intro,
    waysTitle: loc((l) => n(l).waysTitle),
    ways: zip(loc((l) => n(l).ways), (x) => ({ title: loc((l) => x[l].title), text: loc((l) => x[l].text), points: loc((l) => x[l].points) })),
    routesTitle: loc((l) => n(l).routesTitle),
    routesText: loc((l) => n(l).routesText),
    routes: zip(loc((l) => n(l).routes), (x) => ({ name: loc((l) => x[l].name), length: loc((l) => x[l].length), text: loc((l) => x[l].text), stops: loc((l) => x[l].stops) })),
    sampleNote: loc((l) => n(l).sampleNote),
    sightsTitle: loc((l) => n(l).sightsTitle),
    sights: zip(loc((l) => n(l).sights), (x) => ({ title: loc((l) => x[l].title), text: loc((l) => x[l].text) })),
    cruiseTitle: loc((l) => n(l).cruiseTitle),
    cruiseText: loc((l) => n(l).cruiseText),
    stripPhotos: nilePhotos.strip,
    faqTitle: loc((l) => n(l).faqTitle),
    faqs: zip(loc((l) => n(l).faqs), (x) => ({ q: loc((l) => x[l].q), a: loc((l) => x[l].a) })),
    ctaTitle: loc((l) => n(l).ctaTitle),
    ctaText: loc((l) => n(l).ctaText),
    seo: { ...emptySeo(), metaTitle: loc((l) => n(l).metaTitle), metaDescription: loc((l) => n(l).metaDescription) },
  });

  // ── Navigation ──────────────────────────────────────────────────────────
  await upsertEntry("navigation", "main", {
    header: navigation.filter((i) => i.header).map((i) => ({ label: loc((l) => dict(l).nav[i.key]), href: i.href, children: [] })),
    footer: navigation.map((i) => ({ label: loc((l) => dict(l).nav[i.key]), href: i.href })),
    legal: [
      { label: loc((l) => dict(l).footer.privacy), href: "/privacy" },
      { label: loc((l) => dict(l).footer.photoCredits), href: "/photo-credits" },
    ],
    showPorts: true,
  });

  // ── Settings ────────────────────────────────────────────────────────────
  await upsertEntry("settings", "main", {
    siteName: "Cruise Ship Arrivals",
    tagline: loc((l) => dict(l).meta.tagline),
    description: loc((l) => dict(l).meta.description),
    footerBlurb: loc((l) => dict(l).footer.blurb),
    legal: loc((l) => dict(l).footer.legal),
    logo: "logo",
    logoLight: "logoLight",
    favicon: "favicon",
    ogImage: "gizaSphinx",
    contact: {
      email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@narmertours.com",
      phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
      whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
    },
    socials: [],
    announcement: { enabled: false, text: loc(() => ""), href: "" },
    theme: { signal: "#c8312b", navy: "#102b3f" },
    allowIndexing: true,
  });

  // ── Pages: About, Contact, Privacy ─────────────────────────────────────
  const sid = (s: string) => s;
  await upsertEntry("page", "about", {
    title: loc((l) => dict(l).about.metaTitle),
    showBreadcrumb: true,
    sections: [
      { id: sid("about-hero"), type: "hero", hidden: false, data: { style: "plain", eyebrow: loc((l) => dict(l).about.eyebrow), title: loc((l) => dict(l).about.title), text: loc((l) => dict(l).about.text), image: "", primaryLabel: loc(() => ""), primaryHref: "", secondaryLabel: loc(() => ""), secondaryHref: "" } },
      { id: sid("about-photo"), type: "image", hidden: false, data: { image: "luxorFelucca", size: "full", showCaption: false } },
      { id: sid("about-approach"), type: "features", hidden: false, data: { eyebrow: loc((l) => dict(l).about.approachEyebrow), title: loc((l) => dict(l).about.approachTitle), numbered: true, items: zip(loc((l) => dict(l).about.principles), (x) => ({ title: loc((l) => x[l].title), text: loc((l) => x[l].text) })) } },
      { id: sid("about-company"), type: "text", hidden: false, data: { style: "boxed", eyebrow: loc((l) => dict(l).about.companyEyebrow), title: loc((l) => dict(l).about.companyTitle), body: loc((l) => [{ type: "p", text: dict(l).about.companyText }]) } },
      { id: sid("about-cta"), type: "cta", hidden: false, data: { tone: "light", title: loc((l) => dict(l).about.ready), text: loc(() => ""), buttonLabel: loc((l) => dict(l).cta.primary), buttonHref: "/enquire" } },
    ],
    seo: { ...emptySeo(), metaDescription: loc((l) => dict(l).about.metaDescription) },
  });
  await upsertEntry("page", "contact", {
    title: loc((l) => dict(l).contact.metaTitle),
    showBreadcrumb: true,
    sections: [
      { id: sid("contact-hero"), type: "hero", hidden: false, data: { style: "plain", eyebrow: loc((l) => dict(l).contact.eyebrow), title: loc((l) => dict(l).contact.title), text: loc((l) => dict(l).contact.text), image: "", primaryLabel: loc((l) => dict(l).cta.primary), primaryHref: "/enquire", secondaryLabel: loc(() => ""), secondaryHref: "" } },
      { id: sid("contact-details"), type: "contactDetails", hidden: false, data: { title: loc((l) => dict(l).contact.otherWays), fallback: loc((l) => dict(l).contact.noDirect), note: loc((l) => dict(l).contact.responseTimes) } },
      { id: sid("contact-faq"), type: "faq", hidden: false, data: { eyebrow: loc((l) => dict(l).contact.faqEyebrow), title: loc((l) => dict(l).contact.faqTitle), items: [] } },
    ],
    seo: { ...emptySeo(), metaDescription: loc((l) => dict(l).contact.metaDescription) },
  });
  await upsertEntry("page", "privacy", {
    title: loc((l) => dict(l).privacy.breadcrumb),
    showBreadcrumb: true,
    sections: [
      { id: sid("privacy-hero"), type: "hero", hidden: false, data: { style: "plain", eyebrow: loc(() => ""), title: loc((l) => dict(l).privacy.title), text: loc((l) => dict(l).privacy.draft), image: "", primaryLabel: loc(() => ""), primaryHref: "", secondaryLabel: loc(() => ""), secondaryHref: "" } },
      { id: sid("privacy-body"), type: "text", hidden: false, data: { style: "plain", eyebrow: loc(() => ""), title: loc(() => ""), body: loc((l) => dict(l).privacy.sections.flatMap((s) => [{ type: "h2", text: s.title }, { type: "p", text: s.text }])) } },
    ],
    seo: { ...emptySeo(), metaTitle: loc((l) => dict(l).privacy.metaTitle), metaDescription: loc((l) => dict(l).privacy.metaDescription) },
  });

  // ── Media usage index ───────────────────────────────────────────────────
  // Rebuilt by the app on every save; computed here for imported entries.
  const { collectMediaIds } = await import("../src/cms/fields");
  const { types } = await import("../src/cms/registry");
  for (const e of await db.entry.findMany({ where: { deletedAt: null } })) {
    const def = types.find((t) => t.type === e.type);
    if (!def) continue;
    const ids = collectMediaIds(def.fields, e.draft);
    collectMediaIds(def.fields, e.published, ids);
    await db.mediaUsage.deleteMany({ where: { entryId: e.id } });
    const existing = await db.media.findMany({ where: { id: { in: [...ids] } }, select: { id: true } });
    await db.mediaUsage.createMany({ data: existing.map((m) => ({ mediaId: m.id, entryId: e.id })), skipDuplicates: true });
  }

  await db.activityLog.create({ data: { action: "import", entityType: "system", summary: `Imported website content: ${created} entries added or updated, ${skipped} already present` } });
  console.log(`Imported: ${created} entries added or updated, ${skipped} already present (unchanged).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
