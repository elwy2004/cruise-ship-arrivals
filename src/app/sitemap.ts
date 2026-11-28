import type { MetadataRoute } from "next";
import { getDahabiyas, getTours, getPageSlugs, getPosts, getSiteData, getPage } from "@/cms/public";
import { site } from "@/content/site";
import { locales, localizePath } from "@/i18n/config";

/** Every published page in every language, with hreflang alternates. Items marked noindex are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [data, posts, pageSlugs, dahabiyas, tours] = await Promise.all([getSiteData("en"), getPosts("en"), getPageSlugs(), getDahabiyas("en"), getTours("en")]);
  const pages = (await Promise.all(pageSlugs.map((slug) => getPage(slug, "en")))).filter((p) => p && !p.seo.noindex);
  const entries = [
    ...["/", "/shore-excursions", "/nile-cruises", "/egypt-tours", "/ports", "/blog", "/enquire", "/photo-credits"].map((path) => ({ path, priority: path === "/" ? 1 : 0.7 })),
    ...pages.map((p) => ({ path: `/${p!.slug}`, priority: 0.6 })),
    ...data.ports.filter((p) => !p.seo.noindex).map((p) => ({ path: `/ports/${p.slug}`, priority: 0.9 })),
    ...data.excursions.filter((e) => !e.seo.noindex).map((e) => ({ path: `/shore-excursions/${e.slug}`, priority: 0.8 })),
    ...tours.filter((x) => !x.seo.noindex).map((x) => ({ path: `/egypt-tours/${x.slug}`, priority: 0.7 })),
    ...dahabiyas.filter((d) => !d.seo.noindex).map((d) => ({ path: `/nile-cruises/${d.slug}`, priority: 0.8 })),
    ...posts.filter((p) => !p.seo.noindex).map((p) => ({ path: `/blog/${p.slug}`, priority: 0.6 })),
  ];
  const url = (path: string) => `${site.url}${path === "/" ? "" : path}`;
  return entries.flatMap(({ path, priority }) =>
    locales.map((locale) => ({
      url: url(localizePath(locale, path)),
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, url(localizePath(l, path))])) },
    })),
  );
}
