import Link from "@/components/ui/Link";
import type { Locale } from "@/i18n/config";
import type { Post, SiteData } from "@/cms/types";
import { readingMinutes } from "@/cms/reading";
import { ogImageUrl } from "@/cms/og";
import { site as siteConfig } from "@/content/site";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatDate } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Blocks } from "@/components/sections/Sections";
import { JsonLd, breadcrumbLd } from "@/components/ui/JsonLd";
import { ExcursionCard } from "@/components/excursions/ExcursionCard";

/** A blog article. Used by the live page and the admin preview. */
export function PostView({ locale, post, posts, site }: { locale: Locale; post: Post; posts: Post[]; site: SiteData }) {
  const dict = getDictionary(locale);
  const t = dict.blog;
  const text = post;
  const hero = site.media[post.heroPhoto];
  const url = `${siteConfig.url}${localizePath(locale, `/blog/${post.slug}`)}`;
  const related = post.related.map((s) => site.excursions.find((e) => e.slug === s)).filter((e) => e !== undefined);
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: text.title,
          description: text.description,
          inLanguage: locale,
          datePublished: post.published,
          dateModified: post.published,
          mainEntityOfPage: url,
          ...(hero ? { image: ogImageUrl(hero.src) } : {}),
          author: { "@type": "Organization", name: site.settings.siteName, url: siteConfig.url },
          publisher: { "@type": "Organization", name: site.settings.siteName, url: siteConfig.url },
        }}
      />
      <JsonLd
        data={breadcrumbLd(siteConfig.url, [
          { name: dict.common.home, path: localizePath(locale, "/") },
          { name: dict.nav.blog, path: localizePath(locale, "/blog") },
          { name: text.title, path: localizePath(locale, `/blog/${post.slug}`) },
        ])}
      />

      <div className="container-page max-w-3xl pt-10 md:pt-14">
        <Breadcrumbs items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.blog, href: "/blog" }, { name: text.title }]} />
        <h1 className="mt-6 text-[2.5rem] leading-[1.08] sm:text-[3.2rem]">{text.title}</h1>
        <p className="mt-5 text-lg text-slate">{text.description}</p>
        <p className="mt-5 text-[0.92rem] text-slate">
          {t.published} <time dateTime={post.published}>{formatDate(post.published, locale)}</time> · {t.minutes(readingMinutes(text))}
        </p>
      </div>

      <figure className="container-page mt-10 max-w-5xl">
        <div className="relative aspect-[16/9] overflow-hidden bg-navy">
          <Photo photo={post.heroPhoto} sizes="(min-width: 1024px) 1024px, 100vw" preload />
        </div>
        <figcaption className="mt-2 text-[0.8rem] text-slate">
          {hero && <>{hero.location} · {dict.common.photo}: {hero.photographer}</>}
        </figcaption>
      </figure>

      <div className="container-page mt-12 max-w-3xl space-y-6 text-[1.1rem] leading-relaxed text-charcoal/90">
        <Blocks blocks={text.body} />
      </div>

      <section aria-labelledby="post-cta" className="container-page mt-16 max-w-3xl">
        <div className="on-dark bg-navy-deep p-8 sm:p-10">
          <h2 id="post-cta" className="text-[2rem] text-ivory">{t.ctaTitle}</h2>
          <p className="mt-3 text-ivory/85">{t.ctaText}</p>
          <Link href="/enquire" className="btn btn-light mt-6">{dict.cta.primary}</Link>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="post-related" className="mt-20 bg-ivory-deep py-20">
          <div className="container-page">
            <h2 id="post-related" className="text-[2.2rem]">{t.related}</h2>
            <ul className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {related.map((e) => (
                <li key={e.slug}><ExcursionCard excursion={e} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="post-more" className="container-page py-20">
        <div className="flex items-end justify-between gap-6">
          <h2 id="post-more" className="text-[2.2rem]">{t.more}</h2>
          <Link href="/blog" className="link-arrow shrink-0">{t.back} →</Link>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {others.map((p) => (
            <li key={p.slug} className="border-t border-sand pt-5">
              <Link href={`/blog/${p.slug}`} className="font-display text-[1.5rem] leading-snug text-navy hover:text-teal-deep">
                {p.title}
              </Link>
              <p className="mt-2 text-[0.95rem] text-slate">{t.minutes(readingMinutes(p))}</p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
