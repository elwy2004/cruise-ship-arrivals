import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import { getTours } from "@/cms/public";
import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";
import { Photo } from "@/components/ui/Photo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Rendered at request time from cached CMS data, like the other CMS routes. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/egypt-tours">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const t = getDictionary(locale).tours;
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(locale, "/egypt-tours") };
}

export default async function EgyptToursPage({ params }: PageProps<"/[lang]/egypt-tours">) {
  const locale = asLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.tours;
  const tours = await getTours(locale);

  return (
    <div className="pb-24">
      <div className="container-page pt-10 md:pt-14">
        <Breadcrumbs items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.egyptTours }]} />
        <div className="mt-6">
          <SectionHeading as="h1" eyebrow={t.eyebrow} title={t.title} text={t.text} />
          <p className="mt-4 font-semibold text-teal-deep">{t.operatedBy}</p>
        </div>
        <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <li key={tour.id}>
              <article className="group relative flex h-full flex-col">
                <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                  <Photo photo={tour.heroPhoto} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="photo-zoom" />
                </div>
                <p className="eyebrow mt-5">{tour.duration}</p>
                <h2 className="mt-2 text-[1.7rem] leading-tight">{tour.title}</h2>
                <p className="mt-2 flex-1 text-charcoal/85">{tour.summary}</p>
                <Link href={`/egypt-tours/${tour.slug}`} className="link-arrow mt-4 after:absolute after:inset-0">
                  {t.view} <span className="sr-only">: {tour.title}, {tour.duration}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
