import Link from "@/components/ui/Link";
import { Check, Clock, Footprints, MapPin, Minus, Compass } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Excursion, SiteData } from "@/cms/types";
import { relatedExcursions } from "@/cms/related";
import { activityLabel, experienceLabel } from "@/content/taxonomy";
import { site as siteConfig } from "@/content/site";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { durationLabel, formatDuration } from "@/lib/format";
import { formatHours } from "@/lib/feasibility";
import { Photo } from "@/components/ui/Photo";
import { GuestPhotos } from "@/components/ui/GuestPhotos";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { FaqList } from "@/components/ui/FaqList";
import { JsonLd, breadcrumbLd } from "@/components/ui/JsonLd";
import { ExcursionCard } from "@/components/excursions/ExcursionCard";
import { EnquiryPanel, MobileEnquiryBar } from "@/components/excursions/EnquiryPanel";

/** An excursion page. Used by the live page and the admin preview. */
export function ExcursionView({ locale, excursion: e, site }: { locale: Locale; excursion: Excursion; site: SiteData }) {
  const dict = getDictionary(locale);
  const t = dict.excursion;
  const port = site.ports.find((p) => p.slug === e.port);
  if (!port) return null;
  const related = relatedExcursions(e, site.excursions);
  const hero = site.media[e.heroPhoto];

  const facts = [
    { icon: MapPin, label: t.departsFrom, value: port.portName },
    { icon: Compass, label: t.destinations, value: e.destinations.join(", ") },
    { icon: Clock, label: e.duration.status === "estimate" ? t.estimatedDuration : t.duration, value: formatDuration(e.duration, locale) },
    { icon: Footprints, label: t.activityLevel, value: activityLabel(e.activity, locale) },
  ];

  return (
    <article>
      <JsonLd
        data={breadcrumbLd(siteConfig.url, [
          { name: dict.common.home, path: localizePath(locale, "/") },
          { name: dict.nav.shoreExcursions, path: localizePath(locale, "/shore-excursions") },
          { name: port.portName, path: localizePath(locale, `/ports/${port.slug}`) },
          { name: e.title, path: localizePath(locale, `/shore-excursions/${e.slug}`) },
        ])}
      />

      {/* ── Photographic header ──────────────────────────────────────── */}
      <header className="on-dark relative isolate bg-navy-deep">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo photo={e.heroPhoto} sizes="100vw" preload />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/35 to-navy-deep/20" />
        </div>
        <div className="container-page flex min-h-[min(72svh,40rem)] flex-col justify-end pb-12 pt-24">
          <Breadcrumbs
            tone="light"
            items={[
              { name: dict.common.home, href: "/" },
              { name: dict.nav.shoreExcursions, href: "/shore-excursions" },
              { name: port.name, href: `/ports/${port.slug}` },
              { name: e.title },
            ]}
          />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <p className="eyebrow">{t.from(port)}</p>
            <SampleBadge excursion={e} tone="dark" />
          </div>
          <h1 className="mt-4 max-w-4xl text-[2.6rem] leading-[1.04] text-ivory sm:text-[3.6rem] lg:text-[4.4rem]">{e.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-ivory/90 sm:text-xl">{e.hook}</p>
          <p className="mt-8 text-[0.8rem] text-ivory/60">
            {hero && <>{hero.location} · {dict.common.photo}: {hero.photographer}</>}
          </p>
        </div>
      </header>

      {/* ── Key facts ────────────────────────────────────────────────── */}
      <div className="border-b border-sand bg-white">
        <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-6 py-7 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex gap-3">
              <f.icon className="mt-1 h-5 w-5 shrink-0 text-teal-deep" aria-hidden="true" />
              <div>
                <dt className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-slate">{f.label}</dt>
                <dd className="mt-1 font-semibold text-navy">{f.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      <div className="container-page grid gap-14 py-16 lg:grid-cols-[1fr_24rem] lg:gap-16 lg:py-20">
        <div className="min-w-0 space-y-16">
          {e.status === "sample" && (
            <p className="border-l-2 border-champagne bg-white px-5 py-4 text-[0.98rem] text-charcoal shadow-soft">
              <strong className="text-navy">{t.sampleStrong}</strong> {t.sampleText}
            </p>
          )}

          <section aria-labelledby="overview">
            <h2 id="overview" className="text-[2.2rem]">{t.overview}</h2>
            <div className="mt-5 space-y-4 text-[1.08rem] text-charcoal/90">
              {e.overview.map((p) => <p key={p}>{p}</p>)}
            </div>
            <p className="mt-6 text-[0.95rem] text-slate">
              {t.experience} {e.types.map((type) => experienceLabel(type, locale)).join(" · ")}
            </p>
          </section>

          {/* Gallery */}
          <section aria-label={t.gallery} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {e.gallery.map((key, i) => (
              <figure key={key} className={`relative overflow-hidden bg-navy ${i === 0 ? "col-span-2 aspect-[16/10] sm:col-span-2 sm:row-span-2 sm:aspect-auto" : "aspect-[4/3]"}`}>
                <Photo photo={key} sizes={i === 0 ? "(min-width: 1024px) 520px, 100vw" : "(min-width: 1024px) 260px, 50vw"} />
                <figcaption className="sr-only">{site.media[key]?.alt}</figcaption>
              </figure>
            ))}
          </section>

          {e.guestPhotos && e.guestPhotos.length > 0 && (
            <section aria-labelledby="guests-on-tour">
              <h2 id="guests-on-tour" className="text-[2.2rem]">{t.guestsOnRoute}</h2>
              <div className="mt-6">
                <GuestPhotos items={e.guestPhotos} sizes="(min-width: 1024px) 380px, 50vw" />
              </div>
            </section>
          )}

          <section aria-labelledby="highlights">
            <h2 id="highlights" className="text-[2.2rem]">{t.highlights}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {e.highlights.map((h) => (
                <li key={h} className="flex gap-3 border-t border-sand pt-4 text-[1.05rem]">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-champagne" aria-hidden="true" />
                  {h}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="itinerary">
            <h2 id="itinerary" className="text-[2.2rem]">{t.itinerary}</h2>
            <p className="mt-3 text-slate">{t.itineraryNote}</p>
            <ol className="relative mt-8 space-y-0 border-l border-sand pl-8">
              {e.itinerary.map((step, i) => (
                <li key={`${step.title}-${i}`} className="relative pb-9 last:pb-0">
                  <span
                    className="absolute -left-[2.45rem] top-1 flex h-5 w-5 items-center justify-center rounded-full border border-champagne bg-ivory"
                    aria-hidden="true"
                  >
                    <span className="h-2 w-2 rounded-full bg-teal" />
                  </span>
                  {step.when && <p className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-teal-deep">{step.when}</p>}
                  <h3 className="mt-1 text-[1.5rem]">{step.title}</h3>
                  <p className="mt-1.5 text-charcoal/85">{step.detail}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="included" className="grid gap-10 sm:grid-cols-2">
            <div>
              <h2 id="included" className="text-[1.9rem]">{t.inclusions}</h2>
              <ul className="mt-5 space-y-3">
                {e.inclusions.map((x) => (
                  <li key={x.item} className="flex gap-3">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-teal-deep" aria-hidden="true" />
                    <span>
                      {x.item}
                      {x.confirm && <span className="ml-1.5 text-[0.85rem] text-slate">{dict.common.toBeConfirmed}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[1.9rem]">{t.notIncluded}</h2>
              <ul className="mt-5 space-y-3">
                {e.exclusions.map((x) => (
                  <li key={x.item} className="flex gap-3">
                    <Minus className="mt-1 h-5 w-5 shrink-0 text-slate" aria-hidden="true" />
                    <span>
                      {x.item}
                      {x.confirm && <span className="ml-1.5 text-[0.85rem] text-slate">{dict.common.toBeConfirmed}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="logistics" className="bg-white p-7 shadow-soft sm:p-9">
            <h2 id="logistics" className="text-[1.9rem]">{t.logistics}</h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="text-[1.35rem]">{t.pickup}</h3>
                <p className="mt-2 text-charcoal/85">{e.pickup}</p>
              </div>
              <div>
                <h3 className="text-[1.35rem]">{t.returnPlanning}</h3>
                <p className="mt-2 text-charcoal/85">{e.returnPlanning}</p>
              </div>
            </div>
            <p className="mt-6 border-t border-sand pt-5 text-[0.98rem] text-charcoal">
              <strong className="text-navy">{t.timeNeededLabel}</strong>{" "}
              {t.timeNeeded(formatHours(e.requiredTimeAshoreHours), durationLabel(e.duration, locale).toLowerCase())}
            </p>
          </section>

          <section aria-labelledby="mobility">
            <h2 id="mobility" className="text-[1.9rem]">{t.mobility}</h2>
            <p className="mt-3 font-semibold text-navy">{activityLabel(e.activity, locale)}</p>
            <ul className="mt-4 space-y-2 text-charcoal/90">
              {e.accessibility.map((a) => (
                <li key={a} className="flex gap-3">
                  <span className="mt-2.5 h-1 w-3 shrink-0 bg-champagne" aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-slate">{t.mobilityNote}</p>
          </section>

          {e.faqs.length > 0 && (
            <section aria-labelledby="questions">
              <h2 id="questions" className="mb-6 text-[1.9rem]">{t.questions}</h2>
              <FaqList faqs={e.faqs} />
            </section>
          )}
        </div>

        <aside aria-label={t.enquireAside} className="hidden lg:block">
          <div className="sticky top-28">
            <EnquiryPanel excursion={e} />
          </div>
        </aside>
      </div>

      {/* Mobile: time-ashore check inline, since the sticky panel is desktop-only. */}
      <div className="container-page -mt-6 mb-16 lg:hidden">
        <EnquiryPanel excursion={e} />
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="bg-ivory-deep py-20">
          <div className="container-page">
            <p className="eyebrow">{t.alsoWorth}</p>
            <h2 id="related" className="mt-3 text-[2.2rem]">{t.related}</h2>
            <ul className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}><ExcursionCard excursion={r} /></li>
              ))}
            </ul>
            <Link href={`/ports/${port.slug}`} className="link-arrow mt-10">
              {t.allFrom(port)}
            </Link>
          </div>
        </section>
      )}

      <MobileEnquiryBar excursion={e} />
    </article>
  );
}
