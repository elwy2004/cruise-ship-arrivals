import Link from "@/components/ui/Link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { SiteData, Tour } from "@/cms/types";
import { EGYPT_TOUR, site as siteConfig } from "@/content/site";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Photo } from "@/components/ui/Photo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd, breadcrumbLd } from "@/components/ui/JsonLd";

/** One Egypt tour's page. Used by the live page and the admin preview. */
export function TourView({ locale, tour, site }: { locale: Locale; tour: Tour; site: SiteData }) {
  const dict = getDictionary(locale);
  const t = dict.tours;
  const hero = site.media[tour.heroPhoto];
  const enquire = `/enquire?excursion=${EGYPT_TOUR}&notes=${encodeURIComponent(`Egypt tour: ${tour.title} (${tour.duration})`)}`;
  const price = tour.price.enabled && tour.price.from ? `${dict.common.fromPrice(tour.price.currency, tour.price.from)} ${tour.price.basis}`.trim() : t.priceOnRequest;

  return (
    <>
      <JsonLd
        data={breadcrumbLd(siteConfig.url, [
          { name: dict.common.home, path: localizePath(locale, "/") },
          { name: dict.nav.egyptTours, path: localizePath(locale, "/egypt-tours") },
          { name: tour.title, path: localizePath(locale, `/egypt-tours/${tour.slug}`) },
        ])}
      />

      <header className="on-dark relative isolate bg-navy-deep">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo photo={tour.heroPhoto} sizes="100vw" preload />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/85 via-navy-deep/45 to-navy-deep/10" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-deep/80 to-transparent" />
        </div>
        <div className="container-page flex min-h-[min(70svh,40rem)] flex-col justify-end pb-14 pt-24">
          <Breadcrumbs tone="light" items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.egyptTours, href: "/egypt-tours" }, { name: tour.title }]} />
          <p className="eyebrow mt-8">{tour.duration}</p>
          <h1 className="mt-4 max-w-3xl text-[2.6rem] leading-[1.05] text-ivory sm:text-[3.6rem] lg:text-[4.2rem]">{tour.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-ivory/90 sm:text-xl">{tour.summary}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={enquire} className="btn btn-primary">{t.ctaTitle}</Link>
            <span className="text-ivory/85">{price}</span>
          </div>
          <p className="mt-6 text-[0.95rem] font-semibold text-champagne">{t.operatedBy}</p>
          <p className="mt-4 text-[0.8rem] text-ivory/60">{hero && <>{hero.location} · {dict.common.photo}: {hero.photographer}</>}</p>
        </div>
      </header>

      <section aria-labelledby="tour-days" className="py-20 md:py-28">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionHeading id="tour-days" title={t.days} />
            <ol className="mt-10 space-y-10 border-l border-champagne/60 pl-8">
              {tour.days.map((d, i) => (
                <li key={`${i}-${d.title}`} className="relative">
                  <span className="absolute -left-[2.45rem] top-1 h-5 w-5 rounded-full border border-champagne bg-ivory" aria-hidden="true" />
                  <p className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-teal-deep">{t.day(i + 1)}</p>
                  <h3 className="mt-1 text-[1.5rem]">{d.title}</h3>
                  {d.text && <p className="mt-2 text-charcoal/85">{d.text}</p>}
                  {d.meals && <p className="mt-2 text-[0.95rem] text-slate"><strong className="text-navy">{t.meals}:</strong> {d.meals}</p>}
                  {d.optional.map((o) => (
                    <p key={o} className="mt-2 text-[0.95rem] text-slate"><strong className="text-navy">{t.optional}:</strong> {o}</p>
                  ))}
                </li>
              ))}
            </ol>
          </div>
          <aside className="space-y-8 self-start lg:col-span-4">
            {tour.included.length > 0 && (
              <div className="bg-white p-7 shadow-soft">
                <h2 className="text-[1.6rem]">{t.included}</h2>
                <ul className="mt-5 space-y-3">
                  {tour.included.map((i) => (
                    <li key={i} className="flex gap-3 text-[0.98rem]">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-teal-deep" aria-hidden="true" />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {tour.gallery.length > 0 && (
              <ul className="grid grid-cols-2 gap-3">
                {tour.gallery.map((p) => (
                  <li key={p} className="relative aspect-[4/3] overflow-hidden bg-navy">
                    <Photo photo={p} sizes="(min-width: 1024px) 15vw, 50vw" />
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </section>

      {(tour.cancellation.length > 0 || tour.children.length > 0) && (
        <section aria-label={t.cancellation} className="bg-ivory-deep py-16 md:py-20">
          <div className="container-page grid gap-10 md:grid-cols-2">
            {[{ title: t.cancellation, items: tour.cancellation }, { title: t.children, items: tour.children }].map((g) => g.items.length > 0 && (
              <div key={g.title}>
                <h2 className="text-[1.6rem]">{g.title}</h2>
                <ul className="mt-4 space-y-2 text-charcoal/90">
                  {g.items.map((i) => (
                    <li key={i} className="flex gap-3">
                      <span className="mt-2.5 h-1 w-3 shrink-0 bg-champagne" aria-hidden="true" />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="tour-cta" className="on-dark bg-navy-deep py-20 md:py-24">
        <div className="container-page flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 id="tour-cta" className="text-[2.4rem] text-ivory">{t.ctaTitle}</h2>
            <p className="mt-3 text-lg text-ivory/85">{t.ctaText}</p>
            <Link href="/egypt-tours" className="mt-5 inline-flex items-center gap-2 text-ivory/85 underline underline-offset-4 hover:text-ivory">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
            </Link>
          </div>
          <Link href={enquire} className="btn btn-light shrink-0">
            {t.ctaTitle} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
