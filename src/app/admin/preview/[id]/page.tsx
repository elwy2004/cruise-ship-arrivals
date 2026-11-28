import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { buildSiteData, getDahabiyas, getTours, getHome, getNile, getPage, getPosts, type Overrides } from "@/cms/public";
import { asLocale, localeNames, locales } from "@/i18n/config";
import { SiteShell } from "@/components/site/SiteShell";
import { HomeView } from "@/components/views/HomeView";
import { PageView } from "@/components/views/PageView";
import { ExcursionView } from "@/components/views/ExcursionView";
import { PortView } from "@/components/views/PortView";
import { PostView } from "@/components/views/PostView";
import { NileView } from "@/components/views/NileView";
import { DahabiyaView } from "@/components/views/DahabiyaView";
import { TourView } from "@/components/views/TourView";

export const metadata = { title: "Preview", robots: { index: false, follow: false } };

/**
 * Shows an entry's saved draft exactly as the public page would render it,
 * inside otherwise-published data. Only signed-in admins can open it, and
 * nothing here is cached or reachable from the public site.
 */
export default async function PreviewPage({ params, searchParams }: PageProps<"/admin/preview/[id]">) {
  await requirePage("VIEWER");
  const { id } = await params;
  const locale = asLocale((await searchParams).lang);
  const entry = await db.entry.findUnique({ where: { id } });
  if (!entry) notFound();
  const overrides: Overrides = { [entry.type]: [{ id: entry.id, slug: entry.slug, data: entry.draft }] };
  const site = await buildSiteData(locale, overrides);

  let view: React.ReactNode = null;
  switch (entry.type) {
    case "page": {
      const page = await getPage(entry.slug, locale, overrides);
      if (page) view = <PageView locale={locale} page={page} site={site} />;
      break;
    }
    case "excursion": {
      const excursion = site.excursions.find((e) => e.id === entry.id);
      view = excursion ? <ExcursionView locale={locale} excursion={excursion} site={site} /> : <Missing text="Choose a port for this excursion to preview it." />;
      break;
    }
    case "port": {
      const port = site.ports.find((p) => p.id === entry.id);
      if (port) view = <PortView locale={locale} port={port} site={site} />;
      break;
    }
    case "post": {
      const posts = await getPosts(locale, overrides);
      const post = posts.find((p) => p.id === entry.id);
      if (post) view = <PostView locale={locale} post={post} posts={posts} site={site} />;
      break;
    }
    case "nile": {
      const nile = await getNile(locale, overrides);
      if (nile) view = <NileView locale={locale} nile={nile} site={site} dahabiyas={await getDahabiyas(locale)} />;
      break;
    }
    case "tour": {
      const tour = (await getTours(locale, overrides)).find((x) => x.id === entry.id);
      if (tour) view = <TourView locale={locale} tour={tour} site={site} />;
      break;
    }
    case "dahabiya": {
      const boat = (await getDahabiyas(locale, overrides)).find((b) => b.id === entry.id);
      if (boat) view = <DahabiyaView locale={locale} boat={boat} site={site} />;
      break;
    }
    default: {
      // Homepage, navigation, settings, FAQs and testimonials all show on the homepage.
      const home = await getHome(locale, overrides);
      if (home) view = <HomeView locale={locale} home={home} site={site} />;
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-ivory">
      <div className="sticky top-0 z-[70] flex flex-wrap items-center gap-3 bg-amber-400 px-4 py-2 text-[0.88rem] font-semibold text-amber-950">
        <span>Preview of the saved draft. Visitors do not see this until it is published.</span>
        <span className="flex gap-1" aria-label="Preview language">
          {locales.map((l) => (
            <a key={l} href={`/admin/preview/${id}?lang=${l}`} aria-current={l === locale ? "true" : undefined} className={`rounded px-2 py-0.5 ${l === locale ? "bg-amber-950 text-amber-50" : "underline"}`}>
              {localeNames[l]}
            </a>
          ))}
        </span>
        <a href={`/admin/content/${entry.type}/${entry.id}`} className="ml-auto underline">Back to the editor</a>
      </div>
      <SiteShell locale={locale} data={site}>
        {view ?? <Missing text="This item cannot be previewed yet. Fill in the required fields and save the draft." />}
      </SiteShell>
    </div>
  );
}

function Missing({ text }: { text: string }) {
  return <p className="container-page py-24 text-lg text-slate">{text}</p>;
}
