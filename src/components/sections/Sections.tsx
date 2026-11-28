import { ArrowRight, Mail, Phone } from "lucide-react";
import Link from "@/components/ui/Link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Block, Section, SiteData } from "@/cms/types";
import { whatsappLink } from "@/lib/whatsapp";
import { Photo } from "@/components/ui/Photo";
import { GuestPhotos } from "@/components/ui/GuestPhotos";
import { RichText } from "@/components/ui/RichText";
import { FaqList } from "@/components/ui/FaqList";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ExcursionCard } from "@/components/excursions/ExcursionCard";
import { Testimonials } from "./Testimonials";

/**
 * Page-builder sections. Each section type has a fixed, validated set of
 * fields (src/cms/registry.ts); nothing here renders raw HTML or scripts.
 */

type Ctx = { locale: Locale; site: SiteData; first: boolean };
type D = Record<string, unknown>;
const s = (v: unknown) => (typeof v === "string" ? v : "");
const list = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5 text-[1.08rem] leading-relaxed text-charcoal/90">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h2 key={i} className="pt-4 text-[1.8rem] leading-tight">{b.text}</h2>;
          case "h3":
            return <h3 key={i} className="pt-2 text-[1.4rem] leading-tight">{b.text}</h3>;
          case "ul":
          case "ol": {
            const Tag = b.type;
            return (
              <Tag key={i} className={b.type === "ol" ? "list-decimal space-y-2 pl-6" : "space-y-2"}>
                {b.items.map((item, j) => (
                  <li key={j} className={b.type === "ul" ? "flex gap-3" : ""}>
                    {b.type === "ul" && <span className="mt-3 h-1.5 w-1.5 shrink-0 rotate-45 bg-champagne" aria-hidden="true" />}
                    <span><RichText text={item} /></span>
                  </li>
                ))}
              </Tag>
            );
          }
          case "tip":
            return <p key={i} className="border-l-2 border-champagne bg-white px-5 py-4 shadow-soft"><RichText text={b.text} /></p>;
          case "quote":
            return <blockquote key={i} className="border-l-4 border-navy pl-5 font-display text-[1.4rem] italic text-navy"><RichText text={b.text} /></blockquote>;
          default:
            return <p key={i}><RichText text={b.text} /></p>;
        }
      })}
    </div>
  );
}

function Hero({ data, first }: { data: D } & Ctx) {
  const Heading = first ? "h1" : "h2";
  const buttons = (light: boolean) =>
    (s(data.primaryLabel) && s(data.primaryHref)) || (s(data.secondaryLabel) && s(data.secondaryHref)) ? (
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {s(data.primaryLabel) && s(data.primaryHref) && (
          <Link href={s(data.primaryHref)} className="btn btn-primary">
            {s(data.primaryLabel)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
        {s(data.secondaryLabel) && s(data.secondaryHref) && (
          <Link href={s(data.secondaryHref)} className={light ? "btn btn-ghost-light" : "btn btn-outline"}>{s(data.secondaryLabel)}</Link>
        )}
      </div>
    ) : null;
  if (data.style === "photo" && s(data.image)) {
    return (
      <section className="on-dark relative isolate bg-navy-deep">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo photo={s(data.image)} sizes="100vw" preload={first} />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/85 via-navy-deep/45 to-navy-deep/10" />
        </div>
        <div className="container-page flex min-h-[min(70svh,40rem)] flex-col justify-end pb-14 pt-24">
          {s(data.eyebrow) && <p className="eyebrow">{s(data.eyebrow)}</p>}
          <Heading className="mt-4 max-w-3xl text-[2.6rem] leading-[1.04] text-white sm:text-[3.8rem]">{s(data.title)}</Heading>
          {s(data.text) && <p className="mt-5 max-w-2xl text-lg text-ivory/90">{s(data.text)}</p>}
          {buttons(true)}
        </div>
      </section>
    );
  }
  return (
    <section className="container-page pt-6">
      <SectionHeading as={Heading} eyebrow={s(data.eyebrow) || undefined} title={s(data.title)} text={s(data.text) || undefined} />
      {buttons(false)}
    </section>
  );
}

function Text({ data }: { data: D } & Ctx) {
  const body = list<Block>(data.body);
  const inner = (
    <>
      {s(data.eyebrow) && <p className="eyebrow">{s(data.eyebrow)}</p>}
      {s(data.title) && <h2 className="mt-3 text-[1.9rem]">{s(data.title)}</h2>}
      <div className={s(data.title) ? "mt-5" : ""}><Blocks blocks={body} /></div>
    </>
  );
  return (
    <section className="container-page">
      {data.style === "boxed" ? <div className="max-w-3xl border border-dashed border-champagne bg-white p-8">{inner}</div> : <div className="max-w-3xl">{inner}</div>}
    </section>
  );
}

function ImageText({ data }: { data: D } & Ctx) {
  const right = data.imagePosition !== "left";
  return (
    <section className="container-page grid items-center gap-10 lg:grid-cols-2">
      <div className={`relative aspect-[4/3] overflow-hidden bg-navy ${right ? "lg:order-2" : ""}`}>
        {s(data.image) && <Photo photo={s(data.image)} sizes="(min-width: 1024px) 50vw, 100vw" />}
      </div>
      <div>
        {s(data.eyebrow) && <p className="eyebrow">{s(data.eyebrow)}</p>}
        {s(data.title) && <h2 className="mt-3 text-[2.2rem]">{s(data.title)}</h2>}
        <div className="mt-5"><Blocks blocks={list<Block>(data.body)} /></div>
        {s(data.buttonLabel) && s(data.buttonHref) && (
          <Link href={s(data.buttonHref)} className="btn btn-primary mt-8">{s(data.buttonLabel)}</Link>
        )}
      </div>
    </section>
  );
}

function Image({ data, site, locale }: { data: D } & Ctx) {
  const photo = site.media[s(data.image)];
  if (!photo) return null;
  const caption = data.showCaption ? (
    <figcaption className="container-page mt-2 text-[0.85rem] text-slate">
      {photo.location}{photo.photographer ? ` · ${getDictionary(locale).common.photo}: ${photo.photographer}` : ""}
    </figcaption>
  ) : null;
  return data.size === "contained" ? (
    <figure className="container-page">
      <div className="relative aspect-[16/9] overflow-hidden bg-navy"><Photo photo={photo.id} sizes="(min-width: 1280px) 1200px, 100vw" /></div>
      {caption}
    </figure>
  ) : (
    <figure>
      <div className="relative h-[55svh] min-h-[22rem] overflow-hidden bg-navy"><Photo photo={photo.id} sizes="100vw" /></div>
      {caption}
    </figure>
  );
}

function Gallery({ data }: { data: D } & Ctx) {
  const images = list<string>(data.images);
  if (!images.length) return null;
  return (
    <section className="container-page">
      {s(data.title) && <h2 className="mb-6 text-[2rem]">{s(data.title)}</h2>}
      <GuestPhotos items={images} sizes="(min-width: 640px) 33vw, 50vw" />
    </section>
  );
}

function Features({ data }: { data: D } & Ctx) {
  const items = list<{ title: string; text: string }>(data.items);
  return (
    <section className="container-page">
      <SectionHeading eyebrow={s(data.eyebrow) || undefined} title={s(data.title)} />
      <ul className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-2">
        {items.map((item, i) => (
          <li key={i} className="border-t border-sand pt-6">
            {data.numbered === true && (
              <span className="font-display text-[2.2rem] leading-none text-champagne" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            )}
            <h3 className="mt-3 text-[1.6rem]">{item.title}</h3>
            {item.text && <p className="mt-3 text-charcoal/85">{item.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Cards({ data, site }: { data: D } & Ctx) {
  const ids = list<string>(data.excursions);
  const excursions = ids.map((id) => site.excursions.find((e) => e.id === id)).filter((e) => e !== undefined);
  const items = list<{ title: string; text: string; image: string; href: string }>(data.items);
  if (!excursions.length && !items.length) return null;
  return (
    <section className="container-page">
      {(s(data.title) || s(data.eyebrow)) && <SectionHeading eyebrow={s(data.eyebrow) || undefined} title={s(data.title)} text={s(data.text) || undefined} />}
      <ul className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {excursions.map((e) => <li key={e.id}><ExcursionCard excursion={e} /></li>)}
        {items.map((item, i) => (
          <li key={`c-${i}`}>
            <article className="group relative flex h-full flex-col bg-white shadow-soft">
              <div className="relative aspect-[4/3] overflow-hidden bg-navy">{item.image && <Photo photo={item.image} sizes="(min-width: 1024px) 400px, 100vw" className="photo-zoom" />}</div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-[1.6rem] leading-tight">
                  {item.href ? <Link href={item.href} className="after:absolute after:inset-0 hover:text-teal-deep">{item.title}</Link> : item.title}
                </h3>
                {item.text && <p className="mt-3 text-charcoal/85">{item.text}</p>}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Faq({ data, site }: { data: D } & Ctx) {
  const custom = list<{ q: string; a: string }>(data.items);
  const faqs = custom.length ? custom : site.faqs;
  return (
    <section className="container-page grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <SectionHeading eyebrow={s(data.eyebrow) || undefined} title={s(data.title)} />
      </div>
      <div className="lg:col-span-8"><FaqList faqs={faqs} /></div>
    </section>
  );
}

/** Only YouTube and Vimeo, embedded through their privacy-friendly players. */
export function videoEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^www\./, "");
    let id: string | null = null;
    if (host === "youtube.com" || host === "m.youtube.com") id = u.pathname.startsWith("/shorts/") ? u.pathname.split("/")[2] : u.searchParams.get("v");
    else if (host === "youtu.be") id = u.pathname.slice(1);
    if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    if (host === "vimeo.com") {
      const vid = u.pathname.split("/").filter(Boolean)[0];
      if (vid && /^\d+$/.test(vid)) return `https://player.vimeo.com/video/${vid}?dnt=1`;
    }
  } catch {
    /* invalid URL */
  }
  return null;
}

function Video({ data }: { data: D } & Ctx) {
  const src = videoEmbed(s(data.url));
  if (!src) return null;
  return (
    <section className="container-page max-w-5xl">
      {s(data.title) && <h2 className="mb-6 text-[2rem]">{s(data.title)}</h2>}
      <div className="relative aspect-video overflow-hidden bg-navy">
        <iframe
          src={src}
          title={s(data.title) || "Video"}
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        />
      </div>
      {s(data.caption) && <p className="mt-2 text-[0.9rem] text-slate">{s(data.caption)}</p>}
    </section>
  );
}

function ContactDetails({ data, site, locale }: { data: D } & Ctx) {
  const t = getDictionary(locale);
  const { email, phone, whatsapp } = site.settings.contact;
  const wa = whatsappLink(whatsapp, [t.whatsapp.question]);
  const has = email || phone || wa;
  return (
    <section className="container-page">
      <div className="max-w-xl border border-sand bg-white p-7 shadow-soft">
        {s(data.title) && <h2 className="text-[1.8rem]">{s(data.title)}</h2>}
        {has ? (
          <ul className="mt-5 space-y-3">
            {email && (
              <li><a href={`mailto:${email}`} className="flex min-h-11 items-center gap-3 font-semibold text-navy hover:text-teal-deep"><Mail className="h-5 w-5 text-teal-deep" aria-hidden="true" /> {email}</a></li>
            )}
            {phone && (
              <li><a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex min-h-11 items-center gap-3 font-semibold text-navy hover:text-teal-deep"><Phone className="h-5 w-5 text-teal-deep" aria-hidden="true" /> {phone}</a></li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 font-semibold text-navy hover:text-teal-deep">
                  <span className="inline-block h-5 w-5 rounded-full bg-[#1f7a4d]" aria-hidden="true" /> WhatsApp<span className="sr-only"> {t.common.opensNewTab}</span>
                </a>
              </li>
            )}
          </ul>
        ) : (
          s(data.fallback) && <p className="mt-4 text-charcoal/85">{s(data.fallback)}</p>
        )}
        {s(data.note) && <p className="mt-6 border-t border-sand pt-5 text-[0.92rem] text-slate">{s(data.note)}</p>}
      </div>
    </section>
  );
}

function Cta({ data }: { data: D } & Ctx) {
  const dark = data.tone === "dark";
  return (
    <section className={dark ? "on-dark bg-navy-deep py-16" : "container-page"}>
      <div className={`${dark ? "container-page" : ""} flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between`}>
        <div className="max-w-xl">
          <p className={`font-display text-[2rem] font-bold leading-tight ${dark ? "text-white" : "text-navy"}`}>{s(data.title)}</p>
          {s(data.text) && <p className={`mt-3 text-lg ${dark ? "text-ivory/85" : "text-charcoal/85"}`}>{s(data.text)}</p>}
        </div>
        {s(data.buttonLabel) && s(data.buttonHref) && (
          <Link href={s(data.buttonHref)} className={dark ? "btn btn-light shrink-0" : "btn btn-primary shrink-0"}>
            {s(data.buttonLabel)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}

const renderers: Record<string, (props: { data: D } & Ctx) => React.ReactNode> = {
  hero: Hero,
  text: Text,
  imageText: ImageText,
  image: Image,
  gallery: Gallery,
  features: Features,
  cards: Cards,
  faq: Faq,
  testimonials: ({ data, site }) => <Testimonials eyebrow={s(data.eyebrow)} title={s(data.title)} items={site.testimonials} />,
  video: Video,
  contactDetails: ContactDetails,
  cta: Cta,
};

/** Renders a page's visible sections in order; unknown section types are skipped. */
export function SectionList({ sections, locale, site }: { sections: Section[]; locale: Locale; site: SiteData }) {
  return (
    <div className="space-y-20 pb-24 md:space-y-28">
      {sections.map((section, i) => {
        const Render = renderers[section.type];
        if (!Render) return null;
        return <Render key={section.id} data={section.data} locale={locale} site={site} first={i === 0} />;
      })}
    </div>
  );
}
