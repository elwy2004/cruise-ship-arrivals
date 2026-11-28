import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "@/components/ui/Link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { asLocale, localeTags, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { findPayable, paymentsConnected } from "@/lib/payments";
import { formatAmount } from "@/lib/money";
import { PayButton } from "@/components/pay/PayButton";

/** Payment pages are private to the guest who received the link. */
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export const instant = false;

export default function PayPage({ params, searchParams }: PageProps<"/[lang]/pay/[token]">) {
  return (
    <div className="container-page max-w-2xl py-16 md:py-24">
      <Suspense fallback={<div className="h-80 animate-pulse bg-ivory-deep" aria-busy="true" />}>
        <PayContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function when(date: Date, locale: Locale) {
  return date.toLocaleDateString(localeTags[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Cairo" });
}

function Notice({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="bg-white p-8 text-center shadow-soft sm:p-12">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ivory-deep text-teal-deep">{icon}</div>
      <h1 className="mt-6 text-[2rem] leading-tight">{title}</h1>
      <p className="mx-auto mt-4 max-w-md text-charcoal/85">{text}</p>
      {children && <div className="mt-8">{children}</div>}
    </div>
  );
}

async function PayContent({ params, searchParams }: Pick<PageProps<"/[lang]/pay/[token]">, "params" | "searchParams">) {
  await connection();
  const { lang, token } = await params;
  const returned = (await searchParams).returned === "1";
  const locale = asLocale(lang);
  const t = getDictionary(locale).pay;
  const link = await findPayable(token);
  const contact = <Link href="/contact" className="btn btn-outline">{t.contact}</Link>;

  if (!link) return <Notice icon={<XCircle className="h-7 w-7" aria-hidden="true" />} title={t.notFoundTitle} text={t.notFoundText}>{contact}</Notice>;
  if (link.state === "paid") return <Notice icon={<CheckCircle2 className="h-7 w-7" aria-hidden="true" />} title={t.paidTitle} text={t.paidText(when(link.paidAt ?? new Date(), locale))} />;
  if (returned && link.state === "open") {
    return (
      <Notice icon={<Clock className="h-7 w-7" aria-hidden="true" />} title={t.checkingTitle} text={t.checkingText}>
        <Link href={`/pay/${token}?returned=1`} className="btn btn-outline">{t.checkAgain}</Link>
      </Notice>
    );
  }
  if (link.state === "expired") return <Notice icon={<Clock className="h-7 w-7" aria-hidden="true" />} title={t.expiredTitle} text={t.closedText}>{contact}</Notice>;
  if (link.state === "cancelled") return <Notice icon={<XCircle className="h-7 w-7" aria-hidden="true" />} title={t.cancelledTitle} text={t.closedText}>{contact}</Notice>;

  const connected = paymentsConnected();
  return (
    <div className="bg-white p-8 shadow-soft sm:p-12">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="mt-4 text-[2.2rem] leading-tight">{t.title(link.guestName)}</h1>
      <dl className="mt-8 space-y-5 border-y border-champagne/50 py-6">
        <div><dt className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-teal-deep">{t.forLabel}</dt><dd className="mt-1 text-lg">{link.description}</dd></div>
        <div>
          <dt className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-teal-deep">{t.amountLabel}</dt>
          <dd className="mt-1 text-[2rem] font-semibold text-navy">{formatAmount(link.amountCents, link.currency)} <span className="text-base font-normal text-slate">· {link.kind === "deposit" ? t.deposit : t.full}</span></dd>
        </div>
      </dl>
      {connected ? (
        <div className="mt-8 space-y-4">
          <PayButton token={token} lang={locale} label={t.button} busyLabel={t.busy} />
          <p className="text-[0.95rem] text-slate">{t.secureNote}</p>
          <p className="text-[0.9rem] text-slate">{t.validUntil(when(link.expiresAt, locale))}</p>
        </div>
      ) : (
        <div className="mt-8">
          <h2 className="text-[1.4rem]">{t.unavailableTitle}</h2>
          <p className="mt-2 text-charcoal/85">{t.unavailableText}</p>
          <div className="mt-6">{contact}</div>
        </div>
      )}
    </div>
  );
}
