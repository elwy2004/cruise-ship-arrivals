import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import type { SiteData } from "@/cms/types";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { SiteProvider } from "./SiteProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PreviewNotice } from "@/components/layout/PreviewNotice";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { TripProvider } from "@/components/trip/TripContext";
import { JsonLd } from "@/components/ui/JsonLd";

/**
 * Everything around a public page: providers, header, footer, announcement
 * bar and theme colours. Shared by the live site and admin previews.
 */
export function SiteShell({ locale, data, children }: { locale: Locale; data: SiteData; children: React.ReactNode }) {
  const t = getDictionary(locale);
  const { settings } = data;
  const logo = data.media[settings.logo];
  return (
    <>
      {/* Theme colours from Site settings; values are validated hex colours. */}
      <style>{`:root{--color-signal:${settings.theme.signal};--color-navy:${settings.theme.navy}}`}</style>
      <a
        href="#main"
        className="sr-only z-50 bg-navy px-4 py-3 font-semibold text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.common.skipToContent}
      </a>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: settings.siteName,
          url: site.url,
          inLanguage: locale,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TravelAgency",
          name: settings.siteName,
          url: site.url,
          ...(logo ? { logo: logo.src.startsWith("http") ? logo.src : `${site.url}${logo.src}` } : {}),
          ...(settings.contact.email ? { email: settings.contact.email } : {}),
          ...(settings.contact.phone ? { telephone: settings.contact.phone } : {}),
          ...(settings.socials.length ? { sameAs: settings.socials.map((s) => s.url) } : {}),
        }}
      />
      <LocaleProvider locale={locale}>
        <SiteProvider data={data}>
          <TripProvider>
            <PreviewNotice />
            <AnnouncementBar />
            {/* The header reads the current path (active link, language switcher), so it renders inside Suspense. */}
            <Suspense fallback={<div className="sticky top-0 z-40 h-[4.85rem] bg-navy-deep" aria-hidden="true" />}>
              <Header />
            </Suspense>
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
            <Suspense fallback={null}>
              <WhatsAppButton />
            </Suspense>
          </TripProvider>
        </SiteProvider>
      </LocaleProvider>
    </>
  );
}
