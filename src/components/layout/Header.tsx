"use client";

import Link from "@/components/ui/Link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import type { NavLink } from "@/cms/types";
import { useSite } from "@/components/site/SiteProvider";
import { stripLocale } from "@/i18n/config";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Wordmark } from "./Wordmark";

function isActive(pathname: string, href: string) {
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = stripLocale(usePathname());
  const locale = useLocale();
  const t = useDictionary();
  const { ports, navigation } = useSite();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Close the mobile menu after navigating.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname, locale]);

  return (
    <header className="sticky top-0 z-40 border-b border-ivory/10 bg-navy-deep/95 backdrop-blur supports-[backdrop-filter]:bg-navy-deep/85">
      <div className="on-dark container-page flex h-[4.75rem] items-center justify-between gap-6">
        <Link href="/" className="shrink-0 rounded-sm" aria-label={t.header.home}>
          <Wordmark tone="light" />
        </Link>

        <nav aria-label={t.header.mainNav} className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {navigation.header.map((item) => {
              const active = isActive(pathname, item.href) || item.children.some((c) => isActive(pathname, c.href));
              return (
                <li key={`${item.href}-${item.label}`} className="relative">
                  {item.children.length > 0 ? (
                    <Dropdown item={item} active={active} />
                  ) : (
                    <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className={navClass(active)}>
                      {item.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher tone="dark" className="hidden sm:flex" />
          <Link href="/enquire" className="btn btn-primary hidden 2xl:inline-flex">
            {t.cta.primary}
          </Link>
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-sm text-ivory hover:bg-ivory/10 xl:hidden"
            aria-label={t.header.openMenu}
            aria-haspopup="dialog"
            onClick={() => dialogRef.current?.showModal()}
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={t.header.menu}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-ivory p-0 text-charcoal backdrop:bg-navy-deep/60 open:flex open:flex-col"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="flex h-[4.75rem] items-center justify-between border-b border-sand px-5">
          <Wordmark />
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-sm text-navy hover:bg-ivory-deep"
            aria-label={t.header.closeMenu}
            onClick={() => dialogRef.current?.close()}
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={t.header.mobileNav} className="flex-1 overflow-y-auto px-5 py-6">
          <ul className="space-y-1">
            {navigation.header.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <Link
                  href={item.href}
                  onClick={() => dialogRef.current?.close()}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="flex min-h-14 items-center border-b border-sand/70 font-display text-[1.75rem] text-navy aria-[current=page]:text-teal-deep"
                >
                  {item.label}
                </Link>
                {item.children.length > 0 && (
                  <ul className="border-b border-sand/70 py-2 pl-4">
                    {item.children.map((c) => (
                      <li key={`${c.href}-${c.label}`}>
                        <Link href={c.href} onClick={() => dialogRef.current?.close()} className="flex min-h-11 items-center text-lg text-navy hover:text-teal-deep">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-8">{t.header.arrivalPorts}</p>
          <ul className="mt-3 grid gap-1">
            {ports.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/ports/${p.slug}`}
                  onClick={() => dialogRef.current?.close()}
                  className="flex min-h-12 items-center justify-between text-lg font-semibold text-navy hover:text-teal-deep"
                >
                  {p.portName}
                  <span className="text-sm font-normal text-slate">{p.coast}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-8">{t.common.language}</p>
          <LanguageSwitcher className="mt-3" />
        </nav>
        <div className="border-t border-sand p-5">
          <Link href="/enquire" onClick={() => dialogRef.current?.close()} className="btn btn-primary w-full">
            {t.cta.primary}
          </Link>
        </div>
      </dialog>
    </header>
  );
}

function navClass(active: boolean) {
  return `relative inline-flex min-h-11 items-center gap-1 whitespace-nowrap px-2.5 text-[0.98rem] font-semibold transition-colors hover:text-white ${
    active ? "text-white" : "text-ivory/80"
  } after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-px after:origin-left after:bg-champagne after:transition-transform after:duration-300 ${
    active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
  }`;
}

/** A header item with a dropdown: opens on click or keyboard, closes on Escape or when focus leaves. */
function Dropdown({ item, active }: { item: NavLink & { children: NavLink[] }; active: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return (
    <div
      ref={ref}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget as Node) && setOpen(false)}
    >
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={navClass(active)}>
        {item.label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <ul className="absolute left-0 top-full z-50 mt-1 min-w-56 border border-ivory/10 bg-navy-deep py-2 shadow-lift">
          {item.href && (
            <li>
              <Link href={item.href} onClick={() => setOpen(false)} className="block px-4 py-2.5 font-semibold text-white hover:bg-navy-soft">
                {item.label}
              </Link>
            </li>
          )}
          {item.children.map((c) => (
            <li key={`${c.href}-${c.label}`}>
              <Link href={c.href} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-ivory/85 hover:bg-navy-soft hover:text-white">
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
