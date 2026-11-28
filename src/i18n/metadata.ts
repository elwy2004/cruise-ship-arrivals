import type { Metadata } from "next";
import { locales, localizePath, type Locale } from "./config";

/** Canonical URL for this language plus hreflang links to the same page in every language. */
export function alternates(locale: Locale, path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localizePath(locale, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, localizePath(l, path)])),
      "x-default": path,
    },
  };
}
