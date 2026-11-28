import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource-variable/source-sans-3";
import "../globals.css";
import { site } from "@/content/site";
import { getSiteData } from "@/cms/public";
import { asLocale, locales, ogLocales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";
import { SiteShell } from "@/components/site/SiteShell";
import { ogImageUrl } from "@/cms/og";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const t = getDictionary(locale);
  const data = await getSiteData(locale);
  const { settings, media } = data;
  const photo = media[settings.ogImage];
  const favicon = media[settings.favicon];
  const title = t.meta.defaultTitle.replace("Cruise Ship Arrivals", settings.siteName);
  const description = settings.description || t.meta.description;
  const indexable = site.isProduction && settings.allowIndexing;
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${settings.siteName}` },
    description,
    applicationName: settings.siteName,
    appleWebApp: { title: site.shortName },
    alternates: alternates(locale, "/"),
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      title,
      description,
      images: photo ? [{ url: ogImageUrl(photo.src), width: 1200, height: 630, alt: photo.alt }] : undefined,
    },
    twitter: { card: "summary_large_image" },
    // Non-production deployments are never indexed; production follows Site settings.
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    icons: { icon: favicon?.src ?? "/icon.svg" },
  };
}

export const viewport: Viewport = {
  themeColor: "#102B3F",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const locale = asLocale((await params).lang);
  const data = await getSiteData(locale);
  return (
    <html lang={locale}>
      <body className="flex min-h-dvh flex-col">
        <SiteShell locale={locale} data={data}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
