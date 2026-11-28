import type { Metadata } from "next";
import { getDahabiyas, getRoutableSlugs, getSiteData } from "@/cms/public";
import { redirectOrNotFound } from "@/cms/redirects";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";
import { DahabiyaView } from "@/components/views/DahabiyaView";

/** Rendered at request time from cached CMS data, like the other CMS routes, so publishing shows immediately. */
export const instant = false;

export async function generateStaticParams() {
  return (await getRoutableSlugs("dahabiya")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/nile-cruises/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const [boats, site] = await Promise.all([getDahabiyas(locale), getSiteData(locale)]);
  const boat = boats.find((b) => b.slug === slug);
  if (!boat) return {};
  const photo = site.media[boat.seo.ogImage] ?? site.media[boat.heroPhoto];
  const title = boat.seo.metaTitle || getDictionary(locale).dahabiya.metaTitle(boat.name);
  const description = boat.seo.metaDescription || boat.summary;
  return {
    title,
    description,
    alternates: alternates(locale, `/nile-cruises/${boat.slug}`),
    openGraph: { title, description, images: photo ? [{ url: ogImageUrl(photo.src), width: 1200, height: 630, alt: photo.alt }] : undefined },
    ...(boat.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function DahabiyaPage({ params }: PageProps<"/[lang]/nile-cruises/[slug]">) {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const [boats, site] = await Promise.all([getDahabiyas(locale), getSiteData(locale)]);
  const boat = boats.find((b) => b.slug === slug);
  if (!boat) return redirectOrNotFound(`/nile-cruises/${slug}`, locale);
  return <DahabiyaView locale={locale} boat={boat} site={site} />;
}
