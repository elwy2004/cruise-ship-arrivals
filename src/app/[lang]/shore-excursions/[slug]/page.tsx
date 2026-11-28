import type { Metadata } from "next";
import { getRoutableSlugs, getSiteData } from "@/cms/public";
import { redirectOrNotFound } from "@/cms/redirects";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";
import { ExcursionView } from "@/components/views/ExcursionView";

/**
 * Content on this route comes from the CMS and can change after the build.
 * Rendering it at request time (from cached CMS data) lets pages regenerate
 * immediately after publishing instead of failing back to a stale copy.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getRoutableSlugs("excursion")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/shore-excursions/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const t = getDictionary(locale).excursion;
  const site = await getSiteData(locale);
  const e = site.excursions.find((x) => x.slug === slug);
  const port = e && site.ports.find((p) => p.slug === e.port);
  if (!e || !port) return {};
  const title = e.seo.metaTitle || t.metaTitle(e.title, port);
  const description = e.seo.metaDescription || t.metaDescription(e.hook, port);
  const photo = site.media[e.seo.ogImage] ?? site.media[e.heroPhoto];
  return {
    title,
    description,
    alternates: alternates(locale, `/shore-excursions/${e.slug}`),
    openGraph: { title, description: e.hook, images: photo ? [{ url: ogImageUrl(photo.src), width: 1200, height: 630, alt: photo.alt }] : undefined },
    ...(e.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ExcursionPage({ params }: PageProps<"/[lang]/shore-excursions/[slug]">) {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const site = await getSiteData(locale);
  const excursion = site.excursions.find((x) => x.slug === slug);
  if (!excursion) return redirectOrNotFound(`/shore-excursions/${slug}`, locale);
  return <ExcursionView locale={locale} excursion={excursion} site={site} />;
}
