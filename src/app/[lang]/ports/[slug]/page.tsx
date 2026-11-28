import type { Metadata } from "next";
import { getRoutableSlugs, getSiteData } from "@/cms/public";
import { redirectOrNotFound } from "@/cms/redirects";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";
import { PortView } from "@/components/views/PortView";

/**
 * Content on this route comes from the CMS and can change after the build.
 * Rendering it at request time (from cached CMS data) lets pages regenerate
 * immediately after publishing instead of failing back to a stale copy.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getRoutableSlugs("port")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/ports/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const t = getDictionary(locale).port;
  const site = await getSiteData(locale);
  const port = site.ports.find((p) => p.slug === slug);
  if (!port) return {};
  const photo = site.media[port.seo.ogImage] ?? site.media[port.heroPhoto];
  const title = port.seo.metaTitle || t.metaTitle(port);
  const description = port.seo.metaDescription || t.metaDescription(port, port.focus);
  return {
    title,
    description,
    alternates: alternates(locale, `/ports/${port.slug}`),
    openGraph: { title, description, images: photo ? [{ url: ogImageUrl(photo.src), width: 1200, height: 630, alt: photo.alt }] : undefined },
    ...(port.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function PortPage({ params }: PageProps<"/[lang]/ports/[slug]">) {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const site = await getSiteData(locale);
  const port = site.ports.find((p) => p.slug === slug);
  if (!port) return redirectOrNotFound(`/ports/${slug}`, locale);
  return <PortView locale={locale} port={port} site={site} />;
}
