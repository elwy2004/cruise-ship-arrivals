import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { Locale } from "@/i18n/config";
import {
  resolveDahabiya,
  resolveTour,
  resolveExcursion,
  resolveFaq,
  resolveHome,
  resolveMedia,
  resolveNavigation,
  resolveNile,
  resolvePage,
  resolvePort,
  resolvePost,
  resolveSettings,
  resolveTestimonial,
} from "./resolve";
import type { Tour, Dahabiya, Home, Nile, Page, Post, SiteData } from "./types";

/**
 * Public content reads. Only PUBLISHED, non-deleted entries are returned, and
 * only their published copy, so drafts and trashed items never reach the
 * website. Results are cached and tagged "cms"; admin actions call
 * updateTag("cms") after any change that affects the live site.
 */

export const CMS_TAG = "cms";

type Row = { id: string; slug: string; data: unknown };

async function published(type: string): Promise<Row[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  const rows = await db.entry.findMany({
    where: { type, status: "PUBLISHED", deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, publishedSlug: true, slug: true, published: true },
  });
  return rows.map((e) => ({ id: e.id, slug: e.publishedSlug ?? e.slug, data: e.published }));
}

async function mediaRows() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  return db.media.findMany({
    where: { deletedAt: null },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { id: true, url: true, alt: true, caption: true, photographer: true, sourceUrl: true, license: true, position: true, width: true, height: true, mimeType: true },
  });
}

/** Overrides let the admin preview show one entry's draft inside otherwise-published data. */
export type Overrides = Partial<Record<string, Row[]>>;

async function rowsFor(type: string, overrides?: Overrides): Promise<Row[]> {
  const base = await published(type);
  const extra = overrides?.[type];
  if (!extra) return base;
  const ids = new Set(extra.map((e) => e.id));
  return [...base.filter((e) => !ids.has(e.id)), ...extra];
}

export async function buildSiteData(locale: Locale, overrides?: Overrides): Promise<SiteData> {
  const [portRows, excursionRows, faqRows, testimonialRows, settingsRows, navRows, media] = await Promise.all([
    rowsFor("port", overrides),
    rowsFor("excursion", overrides),
    rowsFor("faq", overrides),
    rowsFor("testimonial", overrides),
    rowsFor("settings", overrides),
    rowsFor("navigation", overrides),
    mediaRows(),
  ]);
  const portSlugs = Object.fromEntries(portRows.map((p) => [p.id, p.slug]));
  const excursionSlugs = Object.fromEntries(excursionRows.map((e) => [e.id, e.slug]));
  return {
    locale,
    settings: resolveSettings(settingsRows[0]?.data, locale),
    navigation: resolveNavigation(navRows[0]?.data, locale),
    ports: portRows.map((p) => resolvePort(p.id, p.slug, p.data, locale)),
    excursions: excursionRows.map((e) => resolveExcursion(e.id, e.slug, e.data, locale, portSlugs)).filter((e) => e.port),
    media: Object.fromEntries(media.map((m) => [m.id, resolveMedia(m, locale)])),
    faqs: faqRows.map((f) => resolveFaq(f.data, locale)),
    testimonials: testimonialRows.map((t) => resolveTestimonial(t.id, t.data, locale, excursionSlugs)),
  };
}

export async function getSiteData(locale: Locale): Promise<SiteData> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  return buildSiteData(locale);
}

export async function getPosts(locale: Locale, overrides?: Overrides): Promise<Post[]> {
  const [rows, excursions] = await Promise.all([rowsFor("post", overrides), rowsFor("excursion", overrides)]);
  const excursionSlugs = Object.fromEntries(excursions.map((e) => [e.id, e.slug]));
  return rows
    .map((p) => resolvePost(p.id, p.slug, p.data, locale, excursionSlugs))
    .sort((a, b) => b.published.localeCompare(a.published));
}

export async function getPostSlugs(): Promise<string[]> {
  return (await published("post")).map((p) => p.slug);
}

export async function getHome(locale: Locale, overrides?: Overrides): Promise<Home | null> {
  const row = (await rowsFor("home", overrides))[0];
  return row ? resolveHome(row.data, locale) : null;
}

export async function getNile(locale: Locale, overrides?: Overrides): Promise<Nile | null> {
  const row = (await rowsFor("nile", overrides))[0];
  return row ? resolveNile(row.data, locale) : null;
}

export async function getTours(locale: Locale, overrides?: Overrides): Promise<Tour[]> {
  return (await rowsFor("tour", overrides)).map((d) => resolveTour(d.id, d.slug, d.data, locale));
}

export async function getDahabiyas(locale: Locale, overrides?: Overrides): Promise<Dahabiya[]> {
  return (await rowsFor("dahabiya", overrides)).map((d) => resolveDahabiya(d.id, d.slug, d.data, locale));
}

export async function getPage(slug: string, locale: Locale, overrides?: Overrides): Promise<Page | null> {
  const row = (await rowsFor("page", overrides)).find((p) => p.slug === slug);
  return row ? resolvePage(row.id, row.slug, row.data, locale) : null;
}

export async function getPageSlugs(): Promise<string[]> {
  return (await published("page")).map((p) => p.slug);
}

export async function getRoutableSlugs(type: "excursion" | "port" | "dahabiya" | "tour"): Promise<string[]> {
  return (await published(type)).map((p) => p.slug);
}

async function redirectRows() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  return db.redirect.findMany({ select: { fromPath: true, toPath: true, permanent: true } });
}

/** A redirect for a path that no longer exists (path without language prefix). */
export async function findRedirect(path: string) {
  const rows = await redirectRows();
  return rows.find((r) => r.fromPath === path) ?? null;
}
