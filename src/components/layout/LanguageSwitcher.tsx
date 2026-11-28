"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { localeNames, locales, localizePath, stripLocale } from "@/i18n/config";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";

/** Links to the current page in each language. */
export function LanguageSwitcher({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const locale = useLocale();
  const t = useDictionary();
  const path = stripLocale(usePathname());
  return (
    <nav aria-label={t.common.language} className={className}>
      <ul className="flex items-center gap-1">
        {locales.map((l) => (
          <li key={l}>
            <NextLink
              href={localizePath(l, path)}
              hrefLang={l}
              lang={l}
              aria-current={l === locale ? "true" : undefined}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.85rem] font-semibold uppercase tracking-[0.08em] transition-colors ${
                l === locale
                  ? `${tone === "dark" ? "text-white" : "text-teal-deep"} underline decoration-champagne decoration-2 underline-offset-[6px]`
                  : tone === "dark"
                    ? "text-ivory/65 hover:text-white"
                    : "text-slate hover:text-navy"
              }`}
            >
              {l}
              <span className="sr-only"> {localeNames[l]}</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
