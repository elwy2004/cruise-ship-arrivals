import type { Metadata } from "next";
import { getPage, getPageSlugs, getSiteData } from "@/cms/public";
import { redirectOrNotFound } from "@/cms/redirects";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { alternates } from "@/i18n/metadata";
import { PageView } from "@/components/views/PageView";

/**
 * Pages built in the admin (About, Contact, Privacy and any new page) are
 * served at their slug. Unknown paths follow a redirect if one exists, and
 * otherwise show this language's not-found page.
 */

/**
 * Content on this route comes from the CMS and can change after the build.
 * Rendering it at request time (from cached CMS data) lets pages regenerate
 * immediately after publishing instead of failing back to a stale copy.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getPageSlugs()).map((slug) => ({ rest: slug.split("/") }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[...rest]">): Promise<Metadata> {
  const { lang, rest } = await params;
  const locale = asLocale(lang);
  const slug = rest.join("/");
  const [page, site] = await Promise.all([getPage(slug, locale), getSiteData(locale)]);
  if (!page) return {};
  const og = site.media[page.seo.ogImage];
  return {
    title: page.seo.metaTitle || page.title,
    ...(page.seo.metaDescription ? { description: page.seo.metaDescription } : {}),
    alternates: alternates(locale, `/${slug}`),
    ...(og ? { openGraph: { images: [{ url: ogImageUrl(og.src), alt: og.alt }] } } : {}),
    ...(page.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CmsPage({ params }: PageProps<"/[lang]/[...rest]">) {
  const { lang, rest } = await params;
  const locale = asLocale(lang);
  const slug = rest.join("/");
  const [page, site] = await Promise.all([getPage(slug, locale), getSiteData(locale)]);
  if (!page) return redirectOrNotFound(`/${slug}`, locale);
  return <PageView locale={locale} page={page} site={site} />;
}
