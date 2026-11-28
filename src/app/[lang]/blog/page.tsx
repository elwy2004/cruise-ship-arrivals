import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import { getPosts } from "@/cms/public";
import { readingMinutes } from "@/cms/reading";
import { site } from "@/content/site";
import { asLocale, localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";
import { formatDate } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd } from "@/components/ui/JsonLd";

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const t = getDictionary(locale).blog;
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(locale, "/blog") };
}

export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  const locale = asLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.blog;
  const posts = await getPosts(locale);
  const [first, ...rest] = posts;

  return (
    <div className="pb-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: t.metaTitle,
          inLanguage: locale,
          url: `${site.url}${localizePath(locale, "/blog")}`,
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            url: `${site.url}${localizePath(locale, `/blog/${p.slug}`)}`,
            datePublished: p.published,
          })),
        }}
      />
      <div className="container-page pt-10 md:pt-14">
        <Breadcrumbs items={[{ name: dict.common.home, href: "/" }, { name: dict.nav.blog }]} />
        <div className="mt-6">
          <SectionHeading as="h1" eyebrow={t.eyebrow} title={t.title} text={t.text} />
        </div>

        {first && (
          <article className="group relative mt-14 grid overflow-hidden bg-white shadow-soft md:grid-cols-2">
            <div className="relative aspect-[4/3] bg-navy md:aspect-auto md:min-h-[24rem]">
              <Photo photo={first.heroPhoto} sizes="(min-width: 768px) 50vw, 100vw" className="photo-zoom" />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-10">
              <p className="text-[0.9rem] text-slate">
                {formatDate(first.published, locale)} · {t.minutes(readingMinutes(first))}
              </p>
              <h2 className="mt-3 text-[2.2rem] leading-tight">
                <Link href={`/blog/${first.slug}`} className="after:absolute after:inset-0 hover:text-teal-deep">
                  {first.title}
                </Link>
              </h2>
              <p className="mt-4 text-charcoal/85">{first.description}</p>
              <span className="link-arrow mt-6" aria-hidden="true">
                {t.readMore} <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </article>
        )}

        <ul className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-4">
          {rest.map((post) => (
            <li key={post.slug}>
              <article className="group relative flex h-full flex-col bg-white shadow-soft transition-shadow hover:shadow-lift">
                <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                  <Photo photo={post.heroPhoto} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" className="photo-zoom" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[0.85rem] text-slate">{t.minutes(readingMinutes(post))}</p>
                  <h2 className="mt-2 text-[1.5rem] leading-tight">
                    <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 hover:text-teal-deep">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-3 text-[0.95rem] text-charcoal/85">{post.description}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
