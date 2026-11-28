import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { deliveryMode } from "@/lib/delivery";
import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/enquire">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const t = getDictionary(locale).enquirePage;
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(locale, "/enquire") };
}

export default async function EnquirePage({ params }: PageProps<"/[lang]/enquire">) {
  const locale = asLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.enquirePage;
  const demoMode = deliveryMode() === "demo";
  return (
    <div className="pb-24">
      <div className="container-page pt-10 md:pt-14">
        <Breadcrumbs items={[{ name: dict.common.home, href: "/" }, { name: t.breadcrumb }]} />
        <div className="mt-6 mb-12">
          <SectionHeading as="h1" eyebrow={t.eyebrow} title={t.title} text={t.text} />
        </div>
        <Suspense fallback={<div className="h-[40rem] animate-pulse bg-ivory-deep" aria-busy="true" aria-label={t.loading} />}>
          <EnquiryForm demoMode={demoMode} />
        </Suspense>
      </div>
    </div>
  );
}
