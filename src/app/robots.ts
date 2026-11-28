import type { MetadataRoute } from "next";
import { getSiteData } from "@/cms/public";
import { site } from "@/content/site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { settings } = await getSiteData("en");
  // Indexing needs both a production deployment (NEXT_PUBLIC_SITE_ENV=production) and Site settings › Allow indexing.
  if (!site.isProduction || !settings.allowIndexing) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/pay/", "/it/pay/", "/es/pay/"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
