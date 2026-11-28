import Link from "@/components/ui/Link";
import { ArrowRight, Check } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dahabiya, Nile, SiteData } from "@/cms/types";
import { NILE_CRUISE, site as siteConfig } from "@/content/site";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Photo } from "@/components/ui/Photo";
import { GuestPhotos } from "@/components/ui/GuestPhotos";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqList } from "@/components/ui/FaqList";
import { JsonLd, breadcrumbLd } from "@/components/ui/JsonLd";

/** The Nile cruises page. Used by the live page and the admin preview. */
export function NileView({ locale, nile: t, site, dahabiyas }: { locale: Locale; nile: Nile; site: SiteData; dahabiyas: Dahabiya[] }) {
  const dict = getDictionary(locale);
  const hero = site.media[t.heroPhoto];
  const enquire = `/enquire?excursion=${NILE_CRUISE}`;

  return (
    <>
      <JsonLd
        data={breadcrumbLd(siteConfig.url, [
          { name: dict.common.home, path: localizePath(locale, "/") },
          { name: dict.nav.nileCruises, path: localizePath(locale, "/nile-cruises") },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: locale,
          mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />

      <header className="on-dark relative isolate bg-navy-deep">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo photo={t.heroPhoto} sizes="100vw" preload />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/85 via-navy-deep/45 to-navy-deep/10" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-deep/80 to-transparent" />
        </div>
        <div className="container-page flex min-h-[min(76svh,44rem)] flex-col justify-end pb-14 pt-24">
          <Breadcrumbs tone="light" items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.nileCruises }]} />
          <p className="eyebrow mt-8">{t.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl text-[2.8rem] leading-[1.03] text-ivory sm:text-[4rem] lg:text-[4.8rem]">{t.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-ivory/90 sm:text-xl">{t.text}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={enquire} className="btn btn-primary">{dict.cta.planNile}</Link>
            <a href="#routes" className="btn btn-ghost-light">{dict.nile.routes}</a>
          </div>
          <p className="mt-10 text-[0.8rem] text-ivory/60">{hero && <>{hero.location} · {dict.common.photo}: {hero.photographer}</>}</p>
        </div>
      </header>

      <section aria-labelledby="intro" className="py-20 md:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h2 id="intro" className="text-[2.2rem] sm:text-[2.7rem]">{t.introTitle}</h2>
            <div className="mt-6 space-y-5 text-[1.1rem] text-charcoal/90">
              {t.intro.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-navy lg:col-span-6">
            {t.introPhoto && <Photo photo={t.introPhoto} sizes="(min-width: 1024px) 50vw, 100vw" />}
          </div>
        </div>
      </section>

      <section aria-labelledby="ways" className="bg-ivory-deep py-20 md:py-28">
        <div className="container-page">
          <SectionHeading id="ways" title={t.waysTitle} />
          <ul className="mt-12 grid gap-7 md:grid-cols-2">
            {t.ways.map((w) => (
              <li key={w.title} className="bg-white p-8 shadow-soft">
                <h3 className="text-[1.9rem]">{w.title}</h3>
                <p className="mt-3 text-charcoal/85">{w.text}</p>
                <ul className="mt-5 space-y-2">
                  {w.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <Check className="mt-1 h-5 w-5 shrink-0 text-teal-deep" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {dahabiyas.length > 0 && (
        <section id="dahabiyas" aria-labelledby="dahabiyas-title" className="scroll-mt-24 py-20 md:py-28">
          <div className="container-page">
            <SectionHeading id="dahabiyas-title" title={dict.nile.fleetTitle} text={dict.nile.fleetText} />
            <ul className="mt-12 grid gap-10 md:grid-cols-2">
              {dahabiyas.map((boat) => (
                <li key={boat.id}>
                  <Link href={`/nile-cruises/${boat.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                      <Photo photo={boat.heroPhoto} sizes="(min-width: 768px) 50vw, 100vw" className="photo-zoom" />
                    </div>
                    <p className="eyebrow mt-5">{boat.tagline}</p>
                    <h3 className="mt-2 text-[1.9rem] group-hover:text-teal-deep">{boat.name}</h3>
                  </Link>
                  <p className="mt-2 text-charcoal/85">{boat.summary}</p>
                  <Link href={`/nile-cruises/${boat.slug}`} className="mt-3 inline-flex items-center gap-2 font-semibold text-teal-deep underline underline-offset-4">
                    {dict.nile.viewBoat(boat.name)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section id="routes" aria-labelledby="routes-title" className="scroll-mt-24 bg-ivory-deep py-20 md:py-28">
        <div className="container-page">
          <SectionHeading id="routes-title" title={t.routesTitle} text={t.routesText} />
          <ul className="mt-12 grid gap-7 md:grid-cols-2">
            {t.routes.map((r) => (
              <li key={r.name} className="border-t-2 border-champagne pt-6">
                <p className="eyebrow">{r.length}</p>
                <h3 className="mt-2 text-[1.8rem]">{r.name}</h3>
                <p className="mt-2 text-charcoal/85">{r.text}</p>
                <ol className="mt-4 space-y-1.5 text-[0.98rem] text-charcoal">
                  {r.stops.map((s) => (
                    <li key={s} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-champagne" aria-hidden="true" />
                      {s}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
          <p className="mt-10 border-l-2 border-champagne bg-white px-5 py-4 text-[0.98rem] text-charcoal shadow-soft">{t.sampleNote}</p>
        </div>
      </section>

      <section aria-labelledby="sights" className="on-dark bg-navy py-20 text-ivory md:py-28">
        <div className="container-page">
          <h2 id="sights" className="text-[2.25rem] text-ivory sm:text-[2.75rem]">{t.sightsTitle}</h2>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {t.sights.map((s) => (
              <li key={s.title}>
                <span className="rule-champagne" aria-hidden="true" />
                <h3 className="mt-4 text-[1.7rem] text-ivory">{s.title}</h3>
                <p className="mt-2 text-ivory/80">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="combine" className="py-20 md:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="combine" className="text-[2.2rem] sm:text-[2.7rem]">{t.cruiseTitle}</h2>
            <div className="mt-6 space-y-5 text-[1.08rem] text-charcoal/90">
              {t.cruiseText.map((p) => <p key={p}>{p}</p>)}
            </div>
            <Link href={enquire} className="btn btn-primary mt-8">
              {dict.cta.planNile} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <GuestPhotos items={t.stripPhotos} sizes="(min-width: 1024px) 20vw, 50vw" />
          </div>
        </div>
      </section>

      <section aria-labelledby="nile-faq" className="bg-ivory-deep py-20 md:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="nile-faq" title={t.faqTitle} />
          </div>
          <div className="lg:col-span-8">
            <FaqList faqs={t.faqs} />
          </div>
        </div>
      </section>

      <section aria-labelledby="nile-cta" className="on-dark bg-navy-deep py-20 md:py-24">
        <div className="container-page flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 id="nile-cta" className="text-[2.4rem] text-ivory">{t.ctaTitle}</h2>
            <p className="mt-3 text-lg text-ivory/85">{t.ctaText}</p>
          </div>
          <Link href={enquire} className="btn btn-light shrink-0">
            {dict.cta.planNile} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
