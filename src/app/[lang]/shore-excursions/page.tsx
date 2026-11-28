import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ExcursionListing } from "@/components/excursions/ExcursionListing";
import { JsonLd, breadcrumbLd } from "@/components/ui/JsonLd";
import { site } from "@/content/site";
import { asLocale, localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/shore-excursions">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const t = getDictionary(locale).listingPage;
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(locale, "/shore-excursions") };
}

function ListingSkeleton({ label }: { label: string }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-14" aria-busy="true" aria-label={label}>
      <div className="hidden h-96 animate-pulse bg-ivory-deep lg:block" />
      <div className="grid gap-7 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[30rem] animate-pulse bg-ivory-deep" />
        ))}
      </div>
    </div>
  );
}

export default async function ShoreExcursionsPage({ params }: PageProps<"/[lang]/shore-excursions">) {
  const locale = asLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.listingPage;
  return (
    <div className="pb-24">
      <JsonLd
        data={breadcrumbLd(site.url, [
          { name: dict.common.home, path: localizePath(locale, "/") },
          { name: dict.nav.shoreExcursions, path: localizePath(locale, "/shore-excursions") },
        ])}
      />
      <div className="container-page pt-10 md:pt-14">
        <Breadcrumbs items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.shoreExcursions }]} />
        <div className="mt-6 mb-12 md:mb-16">
          <SectionHeading as="h1" eyebrow={t.eyebrow} title={t.title} text={t.text} />
        </div>
        <Suspense fallback={<ListingSkeleton label={t.loading} />}>
          <ExcursionListing />
        </Suspense>
      </div>
    </div>
  );
}
