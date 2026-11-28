import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHome, getSiteData } from "@/cms/public";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { alternates } from "@/i18n/metadata";
import { HomeView } from "@/components/views/HomeView";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const [home, site] = await Promise.all([getHome(locale), getSiteData(locale)]);
  if (!home) return {};
  const og = site.media[home.seo.ogImage];
  return {
    ...(home.seo.metaTitle ? { title: { absolute: home.seo.metaTitle } } : {}),
    ...(home.seo.metaDescription ? { description: home.seo.metaDescription } : {}),
    alternates: alternates(locale, "/"),
    ...(og ? { openGraph: { images: [{ url: ogImageUrl(og.src), alt: og.alt }] } } : {}),
    ...(home.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const locale = asLocale((await params).lang);
  const [home, site] = await Promise.all([getHome(locale), getSiteData(locale)]);
  if (!home) notFound();
  return <HomeView locale={locale} home={home} site={site} />;
}
