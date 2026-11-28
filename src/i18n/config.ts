/**
 * Languages.
 *
 * English is served without a prefix (/ports); other languages live under
 * their code (/it/ports, /es/ports). src/proxy.ts rewrites unprefixed URLs
 * to the English route internally and redirects /en/... to the unprefixed URL.
 */

export const locales = ["en", "it", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = { en: "English", it: "Italiano", es: "Español" };
/** BCP 47 tags for dates and numbers. */
export const localeTags: Record<Locale, string> = { en: "en-GB", it: "it-IT", es: "es-ES" };
export const ogLocales: Record<Locale, string> = { en: "en_GB", it: "it_IT", es: "es_ES" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Narrows a route param; anything unknown falls back to English. */
export function asLocale(value: unknown): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/** Adds the language prefix to a site path ("/ports" → "/it/ports"; "/#finder" → "/it#finder"). */
export function localizePath(locale: Locale, path: string): string {
  if (locale === defaultLocale || !path.startsWith("/") || path.startsWith("/api/")) return path;
  if (path === "/" || path.startsWith("/#") || path.startsWith("/?")) return `/${locale}${path.slice(1)}`;
  return `/${locale}${path}`;
}

/** Removes a language prefix from a browser path ("/it/ports" → "/ports"). */
export function stripLocale(pathname: string): string {
  const match = /^\/(en|it|es)(?=\/|$)/.exec(pathname);
  if (!match) return pathname || "/";
  return pathname.slice(match[0].length) || "/";
}
