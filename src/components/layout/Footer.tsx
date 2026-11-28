"use client";

import Link from "@/components/ui/Link";
import { useSite } from "@/components/site/SiteProvider";
import { useDictionary } from "@/i18n/LocaleProvider";
import { Wordmark } from "./Wordmark";

export function Footer() {
  const t = useDictionary();
  const { settings, navigation, ports } = useSite();
  const { email, phone } = settings.contact;
  return (
    <footer className="on-dark bg-navy-deep text-ivory/85">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Wordmark tone="light" size="footer" />
          {settings.footerBlurb && <p className="mt-6 max-w-sm text-ivory/75">{settings.footerBlurb}</p>}
          <Link href="/enquire" className="btn btn-light mt-8">
            {t.cta.primary}
          </Link>
          {settings.socials.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2" aria-label="Social media">
              {settings.socials.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center text-[0.95rem] font-semibold capitalize hover:text-champagne">
                    {s.platform}
                    <span className="sr-only"> {t.common.opensNewTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {navigation.showPorts && (
          <nav aria-label={t.footer.arrivalPorts} className="md:col-span-3">
            <p className="eyebrow">{t.footer.arrivalPorts}</p>
            <ul className="mt-4 space-y-1">
              {ports.map((p) => (
                <li key={p.slug}>
                  <Link href={`/ports/${p.slug}`} className="inline-flex min-h-10 items-center hover:text-champagne">
                    {p.portName}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-label={t.footer.footerNav} className="md:col-span-2">
          <p className="eyebrow">{t.footer.explore}</p>
          <ul className="mt-4 space-y-1">
            {navigation.footer.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <Link href={item.href} className="inline-flex min-h-10 items-center hover:text-champagne">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-2">
          <p className="eyebrow">{t.footer.contact}</p>
          <ul className="mt-4 space-y-1 break-words">
            {email && (
              <li>
                <a href={`mailto:${email}`} className="inline-flex min-h-10 items-center hover:text-champagne">
                  {email}
                </a>
              </li>
            )}
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-10 items-center hover:text-champagne">
                  {phone}
                </a>
              </li>
            )}
            <li>
              <Link href="/contact" className="inline-flex min-h-10 items-center hover:text-champagne">
                {t.footer.contactPage}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-ivory/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {settings.siteName}. {settings.legal}</p>
          <ul className="flex gap-5">
            {navigation.legal.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <Link href={item.href} className="hover:text-champagne">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
