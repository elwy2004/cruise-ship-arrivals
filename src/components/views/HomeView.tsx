import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Home, SiteData } from "@/cms/types";
import { getDictionary } from "@/i18n/dictionaries";
import { Testimonials } from "@/components/sections/Testimonials";
import { Photo } from "@/components/ui/Photo";
import { GuestPhotos } from "@/components/ui/GuestPhotos";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqList } from "@/components/ui/FaqList";
import { ExcursionFinder } from "@/components/home/ExcursionFinder";
import { QuickEnquiry } from "@/components/home/QuickEnquiry";
import { PromoTiles } from "@/components/home/PromoTiles";
import { ExcursionCarousel } from "@/components/home/ExcursionCarousel";
import { DestinationSlider } from "@/components/home/DestinationSlider";

/** The homepage, rendered from the Homepage entry. Used by the live page and the admin preview. */
export function HomeView({ locale, home, site }: { locale: Locale; home: Home; site: SiteData }) {
  const t = getDictionary(locale);
  const heroPhoto = site.media[home.hero.photo];
  const editorialPhoto = site.media[home.editorial.photo];
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="hero-title" className="on-dark relative isolate bg-navy-deep">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo photo={home.hero.photo} sizes="100vw" preload />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/90 via-navy-deep/55 to-navy-deep/10" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-deep/85 to-transparent" />
        </div>
        <div className="container-page flex min-h-[min(88svh,52rem)] flex-col justify-end pb-36 pt-28 md:pb-44">
          <p className="eyebrow reveal-up">{home.hero.eyebrow}</p>
          <h1
            id="hero-title"
            className="reveal-up mt-5 max-w-[16ch] text-[2.7rem] leading-[1.02] text-white sm:text-[3.8rem] lg:text-[4.8rem]"
          >
            {home.hero.headline}
          </h1>
          <p className="reveal-up-delay mt-6 max-w-xl text-lg text-ivory/90 sm:text-xl">{home.hero.text}</p>
          <div className="reveal-up-delay-2 mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#finder" className="btn btn-primary">
              {t.cta.find}
            </a>
            <Link href="/ports" className="btn btn-ghost-light">
              {t.cta.explorePorts}
            </Link>
          </div>
          <p className="mt-10 text-[0.8rem] text-ivory/60">
            {heroPhoto && <>{heroPhoto.location} · {t.common.photo}: {heroPhoto.photographer}</>}
          </p>
        </div>
      </section>

      {/* ── Finder, overlapping the hero ─────────────────────────────── */}
      <section id="finder" aria-label={t.home.finderLabel} className="relative z-10 -mt-24 scroll-mt-28 md:-mt-28">
        <div className="container-page">
          <ExcursionFinder />
          <p className="mt-3 text-[0.9rem] text-slate">
            {t.home.finderNote}
          </p>
          <div className="mt-10">
            <PromoTiles tiles={home.promo} />
          </div>
        </div>
      </section>

      {/* ── Explore by port ──────────────────────────────────────────── */}
      <section aria-labelledby="ports-title" className="py-24 md:py-32">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading id="ports-title" eyebrow={home.ports.eyebrow} title={home.ports.title} text={home.ports.text} />
            <Link href="/ports" className="link-arrow shrink-0">
              {t.home.comparePorts} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {site.ports.map((port, i) => (
              <li key={port.slug}>
                <article className="group relative flex h-full flex-col">
                  <div className={`relative overflow-hidden bg-navy ${i % 2 === 1 ? "aspect-[4/5] lg:mt-12" : "aspect-[4/5]"}`}>
                    <Photo photo={port.cardPhoto} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" className="photo-zoom" />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-navy-deep/10 to-transparent" />
                    <div className="on-dark absolute inset-x-0 bottom-0 p-6">
                      <p className="eyebrow">{port.coast}</p>
                      <h3 className="mt-2 text-[2.3rem] text-ivory">{port.name}</h3>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col pt-5">
                    <p className="text-[0.92rem] font-semibold text-navy">{port.focus}</p>
                    <p className="mt-2 text-charcoal/85">{port.intro}</p>
                    <Link
                      href={`/ports/${port.slug}`}
                      className="link-arrow mt-4 after:absolute after:inset-0"
                    >
                      {t.home.exploreFrom} <span className="sr-only">{t.home.fromPortSr(port)}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Excursions by port: tabs over a swipeable card row ───────── */}
      <section aria-labelledby="featured-title" className="bg-white py-24 md:py-32">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading id="featured-title" eyebrow={home.featured.eyebrow} title={home.featured.title} text={home.featured.text} />
            <Link href="/shore-excursions" className="link-arrow shrink-0">
              {t.home.viewAll(site.excursions.length)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-12">
            <ExcursionCarousel excursions={site.excursions} />
          </div>
        </div>
      </section>

      {/* ── Cruise-focused reassurance ───────────────────────────────── */}
      <section aria-labelledby="planning-title" className="py-24 md:py-32">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="planning-title" eyebrow={home.reassurance.eyebrow} title={home.reassurance.title} />
            <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden bg-navy lg:block">
              {home.reassurance.photo && <Photo photo={home.reassurance.photo} sizes="40vw" />}
            </div>
          </div>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-7 lg:self-center">
            {home.reassurance.items.map((item, i) => (
              <li key={item.title}>
                <span className="font-display text-[2.6rem] leading-none text-champagne" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[1.65rem]">{item.title}</h3>
                <p className="mt-3 text-charcoal/85">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section id="how-it-works" aria-labelledby="how-title" className="on-dark scroll-mt-24 bg-navy py-24 text-ivory md:py-28">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">{home.howItWorks.eyebrow}</p>
            <h2 id="how-title" className="mt-3 text-[2.25rem] text-ivory sm:text-[2.75rem] lg:text-[3.1rem]">
              {home.howItWorks.title}
            </h2>
          </div>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
            {home.howItWorks.steps.map((step, i) => (
              <li key={step.title} className="md:border-l md:border-ivory/15 md:px-8 md:first:border-l-0 md:first:pl-0">
                <p className="flex items-center gap-4">
                  <span className="font-display text-[3.4rem] leading-none text-champagne">{i + 1}</span>
                  <span className="rule-champagne" aria-hidden="true" />
                </p>
                <h3 className="mt-5 text-[1.7rem] text-ivory">{step.title}</h3>
                <p className="mt-3 text-ivory/80">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14">
            <Link href="/enquire" className="btn btn-light">
              {t.cta.primary}
            </Link>
          </div>
        </div>
      </section>

      <DestinationSlider {...home.destinations} />

      {/* ── Editorial feature ────────────────────────────────────────── */}
      <section aria-labelledby="editorial-title" className="relative">
        <div className="relative h-[70svh] min-h-[28rem] w-full overflow-hidden bg-navy md:h-[88svh]">
          <Photo photo={home.editorial.photo} sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/40 to-transparent" />
        </div>
        <div className="container-page relative">
          <div className="-mt-40 bg-ivory p-8 shadow-lift sm:p-12 md:-mt-56 md:ml-auto md:max-w-xl">
            <p className="eyebrow">{home.editorial.eyebrow}</p>
            <h2 id="editorial-title" className="mt-4 text-[2.4rem] sm:text-[3rem]">
              {home.editorial.title}
            </h2>
            <p className="mt-5 text-lg text-charcoal/85">{home.editorial.text}</p>
            <Link href={home.editorial.linkHref || "/shore-excursions"} className="link-arrow mt-7">
              {home.editorial.linkLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="mt-8 text-[0.8rem] text-slate">
              {editorialPhoto && <>{editorialPhoto.location} · {t.common.photo}: {editorialPhoto.photographer}</>}
            </p>
          </div>
        </div>
      </section>

      {/* ── Guest photos ─────────────────────────────────────────────── */}
      <section aria-labelledby="guests-title" className="pt-24 md:pt-32">
        <div className="container-page">
          <SectionHeading id="guests-title" eyebrow={home.guests.eyebrow} title={home.guests.title} />
          <div className="mt-10">
            <GuestPhotos items={home.guests.photos} sizes="(min-width: 640px) 33vw, 50vw" />
          </div>
        </div>
      </section>

      {/* ── Testimonials (only when published testimonials exist) ───── */}
      <Testimonials eyebrow={home.testimonials.eyebrow} title={home.testimonials.title} items={site.testimonials} />

      {/* ── FAQs ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="faq-title" className="py-24 md:py-32">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="faq-title" eyebrow={home.faqs.eyebrow} title={home.faqs.title} />
            <p className="mt-5 text-slate">
              {t.home.faqMore}{" "}
              <Link href="/contact" className="font-semibold text-teal-deep underline underline-offset-4">
                {t.home.contactUs}
              </Link>
              .
            </p>
          </div>
          <div className="lg:col-span-8">
            <FaqList faqs={site.faqs} />
          </div>
        </div>
      </section>

      {/* ── Final conversion ─────────────────────────────────────────── */}
      <section aria-labelledby="final-title" className="on-dark relative isolate overflow-hidden bg-navy-deep py-24 md:py-32">
        <div className="absolute inset-0 -z-10 opacity-30">
          {home.final.photo && <Photo photo={home.final.photo} sizes="100vw" decorative />}
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-deep/70 to-navy-deep" />
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="rule-champagne" aria-hidden="true" />
            <h2 id="final-title" className="mt-6 text-[2.6rem] text-ivory sm:text-[3.4rem]">
              {home.final.title}
            </h2>
            <p className="mt-5 max-w-lg text-lg text-ivory/85">{home.final.text}</p>
          </div>
          <QuickEnquiry />
        </div>
      </section>
    </>
  );
}
