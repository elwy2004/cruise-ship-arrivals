/**
 * Deployment-level settings. Everything editable (name, contact details,
 * navigation, colours) lives in the CMS: /admin › Site settings.
 */

const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  siteEnv: process.env.NEXT_PUBLIC_SITE_ENV,
};

export const site = {
  name: "Cruise Ship Arrivals",
  /** Short name, used where space is tight (phone home screens). */
  shortName: "CSA",
  url: (env.siteUrl || "http://localhost:3000").replace(/\/$/, ""),
  /**
   * Only "production" allows search engines to index the site. Any other
   * value (or none) serves noindex headers and a disallow-all robots.txt,
   * so demo and preview deployments are never indexed by accident.
   */
  isProduction: env.siteEnv === "production",
};

/**
 * Site navigation. Labels come from the dictionary (`dict.nav[key]`).
 * `header: false` items appear in the footer only.
 */
export const navigation = [
  { key: "shoreExcursions", href: "/shore-excursions", header: true },
  { key: "nileCruises", href: "/nile-cruises", header: true },
  { key: "egyptTours", href: "/egypt-tours", header: true },
  { key: "ports", href: "/ports", header: true },
  { key: "blog", href: "/blog", header: true },
  { key: "howItWorks", href: "/#how-it-works", header: false },
  { key: "about", href: "/about", header: true },
  { key: "contact", href: "/contact", header: true },
] as const;

export const headerNavigation = navigation.filter((item) => item.header);

/** Enquiry values that are not excursion slugs. */
export const NILE_CRUISE = "nile-cruise";
export const EGYPT_TOUR = "egypt-tour";
/** Multi-day trips are not tied to an arrival port. */
export const isMultiDay = (excursion: string) => excursion === NILE_CRUISE || excursion === EGYPT_TOUR;
