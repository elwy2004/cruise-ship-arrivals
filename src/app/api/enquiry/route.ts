import { NextResponse } from "next/server";
import { coerceEnquiry, validateEnquiry } from "@/lib/enquiry";
import { deliverEnquiry, enquiryEmail, formSubmitRequest } from "@/lib/delivery";
import { asLocale } from "@/i18n/config";
import { getSiteData } from "@/cms/public";

/**
 * Receives enquiries from the two-step form.
 *
 * Spam protection: a hidden honeypot field, a minimum time-to-complete check,
 * and a small per-IP rate limit. The rate limit is held in memory, so on
 * multi-instance hosting it is per instance; use your host's firewall or a
 * shared store (e.g. Upstash) if you need stricter limits.
 *
 * No personal data is logged.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MIN_FILL_MS = 4000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string, now: number) {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const now = Date.now();
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "error", message: "We could not read your enquiry. Please try again." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip, now)) {
    return NextResponse.json(
      { status: "error", message: "Too many enquiries from this connection. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  // Honeypot filled or form completed implausibly fast: treat as spam, but
  // never report success. The visitor sees a neutral error.
  const elapsedMs = typeof body.elapsedMs === "number" && Number.isFinite(body.elapsedMs) ? body.elapsedMs : 0;
  if ((typeof body.website === "string" && body.website !== "") || elapsedMs < MIN_FILL_MS) {
    return NextResponse.json(
      { status: "error", message: "Your enquiry could not be accepted. Please review the form and try again." },
      { status: 400 },
    );
  }

  const data = coerceEnquiry(body.enquiry);
  const locale = asLocale(body.locale);
  // Allow one day of leeway so visitors in timezones ahead of the server are not rejected.
  const yesterday = new Date(now - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const site = await getSiteData("en");
  const catalog = { ports: site.ports.map((p) => p.slug), excursions: site.excursions.map((e) => ({ slug: e.slug, port: e.port })) };
  const errors = validateEnquiry(data, locale, catalog, yesterday);
  if (Object.keys(errors).length) {
    return NextResponse.json({ status: "invalid", errors }, { status: 422 });
  }

  try {
    const result = await deliverEnquiry(data, locale, site);
    // FormSubmit refuses servers, so the visitor's browser sends it; the ready-written email is the fallback.
    if (result.mode === "formsubmit") {
      return NextResponse.json({ status: "formsubmit", formsubmit: formSubmitRequest(data, locale, site), ...enquiryEmail(data, locale, site) });
    }
    if (result.mode === "mailto") {
      return NextResponse.json({ status: "mailto", ...enquiryEmail(data, locale, site) });
    }
    if (result.mode === "demo") {
      return NextResponse.json({ status: "demo" });
    }
    if (!result.ok) throw new Error("delivery failed");
    return NextResponse.json({ status: "sent" });
  } catch {
    return NextResponse.json(
      { status: "error", message: "We could not send your enquiry just now. Please try again shortly, or contact us directly." },
      { status: 502 },
    );
  }
}
