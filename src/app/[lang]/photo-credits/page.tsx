import type { Metadata } from "next";
import { getSiteData } from "@/cms/public";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/photo-credits">): Promise<Metadata> {
  const locale = asLocale((await params).lang);
  const t = getDictionary(locale).credits;
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(locale, "/photo-credits") };
}

export default async function PhotoCreditsPage({ params }: PageProps<"/[lang]/photo-credits">) {
  const locale = asLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.credits;
  const site = await getSiteData(locale);
  // Logos and icons are not photographs, so they are not credited.
  const photos = Object.values(site.media).filter((p) => p.mimeType.startsWith("image/") && p.mimeType !== "image/svg+xml" && !["logo", "logoLight"].includes(p.id));
  return (
    <div className="container-page max-w-4xl pb-24 pt-10 md:pt-14">
      <Breadcrumbs items={[{ name: dict.common.home, href: "/" }, { name: t.title }]} />
      <h1 className="mt-6 text-[2.8rem]">{t.title}</h1>
      <p className="mt-4 text-lg text-slate">{t.intro}</p>
      <table className="mt-10 w-full border-collapse text-left text-[0.98rem]">
        <caption className="sr-only">{t.caption}</caption>
        <thead>
          <tr className="border-b border-navy/30">
            <th scope="col" className="py-3 pr-4 font-semibold text-navy">{t.subject}</th>
            <th scope="col" className="py-3 pr-4 font-semibold text-navy">{t.photographer}</th>
            <th scope="col" className="py-3 font-semibold text-navy">{t.licence}</th>
          </tr>
        </thead>
        <tbody>
          {photos.map((p) => {
            return (
              <tr key={p.id} className="border-b border-sand align-top">
                <td className="py-3 pr-4">{p.location}</td>
                <td className="py-3 pr-4">
                  {p.sourceUrl ? (
                    <a href={p.sourceUrl} className="text-teal-deep underline underline-offset-4" target="_blank" rel="noopener noreferrer">
                      {p.photographer}<span className="sr-only">{t.onUnsplash}</span>
                    </a>
                  ) : (
                    p.photographer
                  )}
                </td>
                <td className="py-3">{t.licences[p.license as keyof typeof t.licences] ?? p.license}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
