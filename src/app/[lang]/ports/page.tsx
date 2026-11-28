import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import { getSiteData } from "@/cms/public";
import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";
import { Photo } from "@/components/ui/Photo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";

export async function generateMetadata({ params }: PageProps<"/[lang]/ports">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const t = getDictionary(locale).portsPage;
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(locale, "/ports") };
}

export default async function PortsPage({ params }: PageProps<"/[lang]/ports">) {
  const locale = asLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.portsPage;
  const site = await getSiteData(locale);
  return (
    <div className="pb-24">
      <div className="container-page pt-10 md:pt-14">
        <Breadcrumbs items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.ports }]} />
        <div className="mt-6">
          <SectionHeading as="h1" eyebrow={t.eyebrow} title={t.title} text={t.text} />
        </div>
      </div>
      <div className="container-page mt-16 space-y-20 md:space-y-28">
        {site.ports.map((port, i) => {
          const count = site.excursions.filter((e) => e.port === port.slug).length;
          return (
            <section key={port.slug} aria-labelledby={`port-${port.slug}`} className="grid items-center gap-10 md:grid-cols-12">
              <div className={`relative aspect-[4/3] overflow-hidden bg-navy md:col-span-7 ${i % 2 ? "md:order-2" : ""}`}>
                <Photo photo={port.heroPhoto} sizes="(min-width: 768px) 58vw, 100vw" />
              </div>
              <div className="md:col-span-5">
                <p className="eyebrow">{port.coast}</p>
                <h2 id={`port-${port.slug}`} className="mt-3 text-[2.6rem] sm:text-[3.2rem]">{port.portName}</h2>
                <p className="mt-3 font-semibold text-navy">{port.focus}</p>
                <p className="mt-4 text-lg text-charcoal/85">{port.intro}</p>
                <dl className="mt-6 space-y-3 border-t border-sand pt-5">
                  {port.transfer.map((t) => (
                    <div key={t.label} className="grid grid-cols-[9.5rem_1fr] gap-3 text-[0.98rem]">
                      <dt className="text-slate">{t.label}</dt>
                      <dd className="text-charcoal">{t.value}</dd>
                    </div>
                  ))}
                </dl>
                <Link href={`/ports/${port.slug}`} className="btn btn-navy mt-8">
                  {t.nFrom(count, port.name)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
