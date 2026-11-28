import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDahabiyas, getNile, getSiteData } from "@/cms/public";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { alternates } from "@/i18n/metadata";
import { NileView } from "@/components/views/NileView";

export async function generateMetadata({ params }: PageProps<"/[lang]/nile-cruises">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const [nile, site] = await Promise.all([getNile(locale), getSiteData(locale)]);
  if (!nile) return {};
  const photo = site.media[nile.seo.ogImage] ?? site.media[nile.heroPhoto];
  const title = nile.seo.metaTitle || nile.title;
  const description = nile.seo.metaDescription || nile.text;
  return {
    title,
    description,
    alternates: alternates(locale, "/nile-cruises"),
    openGraph: { title, description, images: photo ? [{ url: ogImageUrl(photo.src), width: 1200, height: 630, alt: photo.alt }] : undefined },
    ...(nile.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function NileCruisesPage({ params }: PageProps<"/[lang]/nile-cruises">) {
  const locale = asLocale((await params).lang);
  const [nile, site, dahabiyas] = await Promise.all([getNile(locale), getSiteData(locale), getDahabiyas(locale)]);
  if (!nile) notFound();
  return <NileView locale={locale} nile={nile} site={site} dahabiyas={dahabiyas} />;
}
