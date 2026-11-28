import type { Metadata } from "next";
import { getPostSlugs, getPosts, getSiteData } from "@/cms/public";
import { redirectOrNotFound } from "@/cms/redirects";
import { ogImageUrl } from "@/cms/og";
import { asLocale } from "@/i18n/config";
import { alternates } from "@/i18n/metadata";
import { PostView } from "@/components/views/PostView";

/**
 * Content on this route comes from the CMS and can change after the build.
 * Rendering it at request time (from cached CMS data) lets pages regenerate
 * immediately after publishing instead of failing back to a stale copy.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getPostSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const [posts, site] = await Promise.all([getPosts(locale), getSiteData(locale)]);
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  const photo = site.media[post.seo.ogImage] ?? site.media[post.heroPhoto];
  const title = post.seo.metaTitle || post.title;
  const description = post.seo.metaDescription || post.description;
  return {
    title,
    description,
    alternates: alternates(locale, `/blog/${post.slug}`),
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.published,
      images: photo ? [{ url: ogImageUrl(photo.src), width: 1200, height: 630, alt: photo.alt }] : undefined,
    },
    ...(post.seo.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function BlogPostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  const locale = asLocale(lang);
  const [posts, site] = await Promise.all([getPosts(locale), getSiteData(locale)]);
  const post = posts.find((p) => p.slug === slug);
  if (!post) return redirectOrNotFound(`/blog/${slug}`, locale);
  return <PostView locale={locale} post={post} posts={posts} site={site} />;
}
