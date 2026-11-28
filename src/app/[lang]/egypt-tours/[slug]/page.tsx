import type { Metadata } from "next";
import { getRoutableSlugs, getSiteData, getTours } from "@/cms/public";
import { redirectOrNotFound } from "@/cms/redirects";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { alternates } from "@/i18n/metadata";
import { TourView } from "@/components/views/TourView";

/** Rendered at request time from cached CMS data, like the other CMS routes. */
export const instant = false;

export async function generateStaticParams() {
  return (await getRoutableSlugs("tour")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/egypt-tours/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const [tours, site] = await Promise.all([getTours(locale), getSiteData(locale)]);
  const tour = tours.find((x) => x.slug === slug);
  if (!tour) return {};
  const photo = site.media[tour.seo.ogImage] ?? site.media[tour.heroPhoto];
  const title = tour.seo.metaTitle || `${tour.title} (${tour.duration})`;
  const description = tour.seo.metaDescription || tour.summary;
  return {
    title,
    description,
    alternates: alternates(locale, `/egypt-tours/${tour.slug}`),
    openGraph: { title, description, images: photo ? [{ url: ogImageUrl(photo.src), width: 1200, height: 630, alt: photo.alt }] : undefined },
    ...(tour.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function TourPage({ params }: PageProps<"/[lang]/egypt-tours/[slug]">) {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const [tours, site] = await Promise.all([getTours(locale), getSiteData(locale)]);
  const tour = tours.find((x) => x.slug === slug);
  if (!tour) return redirectOrNotFound(`/egypt-tours/${slug}`, locale);
  return <TourView locale={locale} tour={tour} site={site} />;
}
