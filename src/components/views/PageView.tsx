import type { Locale } from "@/i18n/config";
import type { Page, SiteData } from "@/cms/types";
import { getDictionary } from "@/i18n/dictionaries";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionList } from "@/components/sections/Sections";

/** A page built from sections in the admin (About, Contact, Privacy and any new pages). */
export function PageView({ locale, page, site }: { locale: Locale; page: Page; site: SiteData }) {
  const t = getDictionary(locale);
  const startsWithPhoto = page.sections[0]?.type === "hero" && page.sections[0].data.style === "photo";
  return (
    <div className={startsWithPhoto ? "" : "pt-10 md:pt-14"}>
      {page.showBreadcrumb && !startsWithPhoto && (
        <div className="container-page">
          <Breadcrumbs items={[{ name: t.common.home, href: "/" }, { name: page.title }]} />
        </div>
      )}
      <SectionList sections={page.sections} locale={locale} site={site} />
    </div>
  );
}
