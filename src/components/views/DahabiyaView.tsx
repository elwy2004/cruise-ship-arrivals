import Link from "@/components/ui/Link";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dahabiya, SiteData } from "@/cms/types";
import { NILE_CRUISE, site as siteConfig } from "@/content/site";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Photo } from "@/components/ui/Photo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd, breadcrumbLd } from "@/components/ui/JsonLd";

/** One dahabiya's page. Used by the live page and the admin preview. */
export function DahabiyaView({ locale, boat, site }: { locale: Locale; boat: Dahabiya; site: SiteData }) {
  const dict = getDictionary(locale);
  const t = dict.dahabiya;
  const hero = site.media[boat.heroPhoto];
  const programmes = boat.routes.filter((r) => r.days?.length > 0);
  const enquire = `/enquire?excursion=${NILE_CRUISE}&notes=${encodeURIComponent(`Dahabiya: ${boat.name}`)}`;

  return (
    <>
      <JsonLd
        data={breadcrumbLd(siteConfig.url, [
          { name: dict.common.home, path: localizePath(locale, "/") },
          { name: dict.nav.nileCruises, path: localizePath(locale, "/nile-cruises") },
          { name: boat.name, path: localizePath(locale, `/nile-cruises/${boat.slug}`) },
        ])}
      />

      <header className="on-dark relative isolate bg-navy-deep">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo photo={boat.heroPhoto} sizes="100vw" preload />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/85 via-navy-deep/45 to-navy-deep/10" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-deep/80 to-transparent" />
        </div>
        <div className="container-page flex min-h-[min(76svh,44rem)] flex-col justify-end pb-14 pt-24">
          <Breadcrumbs tone="light" items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.nileCruises, href: "/nile-cruises" }, { name: boat.name }]} />
          <p className="eyebrow mt-8">{boat.tagline}</p>
          <h1 className="mt-4 max-w-3xl text-[2.8rem] leading-[1.03] text-ivory sm:text-[4rem] lg:text-[4.8rem]">{boat.name}</h1>
          <p className="mt-5 max-w-2xl text-lg text-ivory/90 sm:text-xl">{boat.summary}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={enquire} className="btn btn-primary">{dict.cta.planNile}</Link>
            <a href="#routes" className="btn btn-ghost-light">{t.routesTitle}</a>
          </div>
          <p className="mt-10 text-[0.8rem] text-ivory/60">{hero && <>{hero.location} · {dict.common.photo}: {hero.photographer}</>}</p>
        </div>
      </header>

      <section aria-labelledby="boat-about" className="py-20 md:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="boat-about" className="text-[2.2rem] sm:text-[2.7rem]">{t.aboutTitle}</h2>
            <div className="mt-6 space-y-5 text-[1.1rem] text-charcoal/90">
              {boat.story.map((p) => <p key={p}>{p}</p>)}
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {boat.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-teal-deep" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-7 self-start bg-ivory-deep p-8 lg:col-span-5">
            {boat.facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[0.85rem] text-slate">{f.label}</dt>
                <dd className="mt-1 text-[1.7rem] leading-tight text-navy">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {boat.gallery.length > 0 && (
        <section aria-label={t.galleryTitle} className="pb-20 md:pb-28">
          <ul className="container-page grid gap-4 sm:grid-cols-2">
            {boat.gallery.map((photo) => (
              <li key={photo} className="relative aspect-[3/2] overflow-hidden bg-navy">
                <Photo photo={photo} sizes="(min-width: 640px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="routes" aria-labelledby="boat-routes" className="scroll-mt-24 bg-ivory-deep py-20 md:py-28">
        <div className="container-page">
          <SectionHeading id="boat-routes" title={t.routesTitle} />
          <ul className="mt-12 grid gap-7 md:grid-cols-2">
            {boat.routes.map((r) => (
              <li key={r.name} className="bg-white p-8 shadow-soft">
                <p className="eyebrow">{r.length}</p>
                <h3 className="mt-2 text-[1.8rem]">{r.name}</h3>
                {r.intro && <p className="mt-2 text-charcoal/85">{r.intro}</p>}
                <p className="mt-3 font-semibold text-navy">{r.price}</p>
              </li>
            ))}
          </ul>
          {boat.ratesNote && <p className="mt-8 border-l-2 border-champagne bg-white px-5 py-4 text-[0.98rem] text-charcoal shadow-soft">{boat.ratesNote}</p>}
          {boat.departures.length > 0 && (
            <div className="mt-12">
              <h3 className="text-[1.8rem]">{t.departuresTitle}</h3>
              <ul className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                {boat.departures.map((d) => (
                  <li key={`${d.dates}-${d.length}`} className="flex justify-between gap-4 border-b border-charcoal/15 py-2">
                    <span>{d.dates}</span>
                    <span className="text-slate">{d.length}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {boat.days.length > 0 && (
        <section aria-labelledby="boat-days" className="py-20 md:py-28">
          <div className="container-page">
            <SectionHeading id="boat-days" title={t.daysTitle} text={t.daysNote} />
            <ol className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {boat.days.map((d) => (
                <li key={d.title} className="border-t-2 border-champagne pt-5">
                  <h3 className="text-[1.5rem]">{d.title}</h3>
                  <p className="mt-2 text-charcoal/85">{d.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {programmes.length > 0 && (
        <section aria-labelledby="boat-programmes" className="py-20 md:py-28">
          <div className="container-page">
            <SectionHeading id="boat-programmes" title={t.programmesTitle} text={t.daysNote} />
            {programmes.map((r) => (
              <div key={r.name} className="mt-14">
                <h3 className="text-[1.9rem]">{r.name}</h3>
                <p className="eyebrow mt-1">{r.length}</p>
                <ol className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {r.days.map((d) => (
                    <li key={d.title} className="border-t-2 border-champagne pt-5">
                      <h4 className="text-[1.35rem]">{d.title}</h4>
                      <p className="mt-2 text-charcoal/85">{d.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="boat-included" className="on-dark bg-navy py-20 text-ivory md:py-28">
        <div className="container-page grid gap-12 md:grid-cols-2">
          <div>
            <h2 id="boat-included" className="text-[2.25rem] text-ivory">{t.included}</h2>
            <ul className="mt-8 space-y-3">
              {boat.included.map((i) => (
                <li key={i} className="flex gap-3 text-ivory/90">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-champagne" aria-hidden="true" />
                  {i}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[2.25rem] text-ivory">{t.notIncluded}</h2>
            <ul className="mt-8 space-y-3">
              {boat.excluded.map((i) => (
                <li key={i} className="flex gap-3 text-ivory/90">
                  <X className="mt-1 h-5 w-5 shrink-0 text-ivory/60" aria-hidden="true" />
                  {i}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {boat.reviews.length > 0 && (
        <section aria-labelledby="boat-reviews" className="py-20 md:py-28">
          <div className="container-page">
            <SectionHeading id="boat-reviews" title={t.reviewsTitle} text={t.reviewsNote} />
            <ul className="mt-12 grid gap-7 md:grid-cols-3">
              {boat.reviews.map((r) => (
                <li key={r.author} className="bg-white p-8 shadow-soft">
                  <blockquote lang="en" className="text-charcoal">“{r.quote}”</blockquote>
                  <p className="mt-4 font-semibold text-navy">{r.author}</p>
                  <p className="text-[0.9rem] text-slate">{r.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="boat-cta" className="on-dark bg-navy-deep py-20 md:py-24">
        <div className="container-page flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 id="boat-cta" className="text-[2.4rem] text-ivory">{t.ctaTitle(boat.name)}</h2>
            <p className="mt-3 text-lg text-ivory/85">{t.ctaText}</p>
            <Link href="/nile-cruises" className="mt-5 inline-flex items-center gap-2 text-ivory/85 underline underline-offset-4 hover:text-ivory">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
            </Link>
          </div>
          <Link href={enquire} className="btn btn-light shrink-0">
            {dict.cta.planNile} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
