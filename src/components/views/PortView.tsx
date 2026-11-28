import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Port, SiteData } from "@/cms/types";
import { site as siteConfig } from "@/content/site";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Photo } from "@/components/ui/Photo";
import { GuestPhotos } from "@/components/ui/GuestPhotos";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd, breadcrumbLd } from "@/components/ui/JsonLd";
import { ExcursionCard } from "@/components/excursions/ExcursionCard";
import { FeasibilityNote } from "@/components/trip/FeasibilityNote";
import { PortTripSetter } from "@/components/trip/PortTripSetter";
import { TimeAshoreFields } from "@/components/trip/TimeAshoreFields";

/** A port page. Used by the live page and the admin preview. */
export function PortView({ locale, port, site }: { locale: Locale; port: Port; site: SiteData }) {
  const dict = getDictionary(locale);
  const t = dict.port;
  const list = site.excursions.filter((e) => e.port === port.slug);
  const hero = site.media[port.heroPhoto];

  return (
    <>
      <PortTripSetter port={port.slug} />
      <JsonLd
        data={breadcrumbLd(siteConfig.url, [
          { name: dict.common.home, path: localizePath(locale, "/") },
          { name: dict.nav.ports, path: localizePath(locale, "/ports") },
          { name: port.portName, path: localizePath(locale, `/ports/${port.slug}`) },
        ])}
      />
      <header className="on-dark relative isolate bg-navy-deep">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo photo={port.heroPhoto} sizes="100vw" preload />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/85 via-navy-deep/45 to-navy-deep/10" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-deep/80 to-transparent" />
        </div>
        <div className="container-page flex min-h-[min(76svh,44rem)] flex-col justify-end pb-14 pt-24">
          <Breadcrumbs tone="light" items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.ports, href: "/ports" }, { name: port.portName }]} />
          <p className="eyebrow mt-8">{port.portName} · {port.coast}</p>
          <h1 className="mt-4 max-w-3xl text-[2.8rem] leading-[1.03] text-ivory sm:text-[4rem] lg:text-[4.8rem]">{port.headline}</h1>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#excursions" className="btn btn-primary">{t.viewN(list.length)}</a>
            <Link href={`/enquire?port=${port.slug}`} className="btn btn-ghost-light">{dict.cta.primary}</Link>
          </div>
          <p className="mt-10 text-[0.8rem] text-ivory/60">{hero && <>{hero.location} · {dict.common.photo}: {hero.photographer}</>}</p>
        </div>
      </header>

      <section aria-labelledby="intro" className="py-20 md:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">{t.focus(port.focus)}</p>
            <h2 id="intro" className="mt-3 text-[2.2rem] sm:text-[2.7rem]">{t.arriving(port)}</h2>
            <div className="mt-6 space-y-5 text-[1.1rem] text-charcoal/90">
              {port.story.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
          <div className="lg:col-span-5">
            <dl className="divide-y divide-sand border-y border-sand">
              {port.transfer.map((t) => (
                <div key={t.label} className="py-4">
                  <dt className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-slate">{t.label}</dt>
                  <dd className="mt-1 text-[1.05rem] font-semibold text-navy">{t.value}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-6 space-y-3 text-charcoal/85">
              {port.planningNotes.map((n) => (
                <li key={n} className="flex gap-3">
                  <span className="mt-2.5 h-1 w-3 shrink-0 bg-champagne" aria-hidden="true" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="container-page mt-16 grid grid-cols-3 gap-3">
          {port.detailPhotos.map((key) => (
            <div key={key} className="relative aspect-[4/5] overflow-hidden bg-navy sm:aspect-[4/3]">
              <Photo photo={key} sizes="33vw" />
            </div>
          ))}
        </div>
        {port.guestPhotos.length > 0 && (
          <div className="container-page mt-16">
            <h2 className="text-[2rem]">{t.guestsAshore(port.name)}</h2>
            <div className="mt-6">
              <GuestPhotos items={port.guestPhotos} sizes="(min-width: 640px) 33vw, 50vw" />
            </div>
          </div>
        )}
      </section>

      <section id="excursions" aria-labelledby="excursions-title" className="scroll-mt-24 bg-ivory-deep py-20 md:py-28">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">{t.excursionsFrom(port.name)}</p>
              <h2 id="excursions-title" className="mt-3 text-[2.2rem] sm:text-[2.7rem]">{t.choose}</h2>
              <p className="mt-4 max-w-xl text-lg text-slate">{t.chooseText}</p>
            </div>
            <div className="bg-white p-5 shadow-soft lg:col-span-5">
              <TimeAshoreFields compact />
            </div>
          </div>
          <ul className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {list.map((e) => (
              <li key={e.slug}>
                <ExcursionCard excursion={e} extra={<FeasibilityNote excursion={e} variant="chip" />} />
              </li>
            ))}
          </ul>
          <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-sand pt-10 md:flex-row md:items-center">
            <div>
              <h3 className="text-[1.7rem]">{t.tailoredTitle}</h3>
              <p className="mt-2 text-charcoal/85">{t.tailoredText(port)}</p>
            </div>
            <Link href={`/enquire?port=${port.slug}&excursion=tailored`} className="btn btn-primary shrink-0">
              {dict.cta.requestTailored} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
