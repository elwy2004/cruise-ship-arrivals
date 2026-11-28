import "server-only";
import type { SiteData } from "@/cms/types";
import { experienceLabel, type ExperienceType } from "@/content/taxonomy";
import type { EnquiryData } from "./enquiry";
import { EGYPT_TOUR, NILE_CRUISE, isMultiDay } from "@/content/site";
import { localeNames, type Locale } from "@/i18n/config";

/**
 * Enquiry delivery.
 *
 * One of two real destinations is used when configured:
 *   1. ENQUIRY_WEBHOOK_URL  – the enquiry is POSTed as JSON (Zapier, Make,
 *      a CRM, or your own endpoint). Optional ENQUIRY_WEBHOOK_SECRET is sent
 *      as a Bearer token.
 *   2. RESEND_API_KEY + ENQUIRY_TO_EMAIL + ENQUIRY_FROM_EMAIL – the enquiry
 *      is emailed through Resend (https://resend.com).
 *
 *   3. ENQUIRY_TO_EMAIL + ENQUIRY_VIA=formsubmit – the enquiry is emailed
 *      through FormSubmit (https://formsubmit.co), which needs no account: the
 *      first enquiry triggers a one-time "Activate form" email to that address.
 *      FormSubmit refuses requests from hosting servers (HTTP 403), so the
 *      server only checks the enquiry and the visitor's browser sends it. If
 *      FormSubmit does not accept it (not yet activated, or down), the visitor
 *      is handed the ready-written email instead, so nothing is lost.
 *
 * With only ENQUIRY_TO_EMAIL set, the enquiry is checked on the server and the
 * visitor is handed a ready-written email to that address (MAILTO MODE), so no
 * enquiry is lost while a sending service is not connected.
 *
 * With none of these the site runs in DEMO MODE: enquiries are validated but
 * not sent or stored, and the visitor is told so plainly.
 */

export type DeliveryMode = "webhook" | "email" | "formsubmit" | "mailto" | "demo";

export function deliveryMode(): DeliveryMode {
  if (process.env.ENQUIRY_WEBHOOK_URL) return "webhook";
  if (process.env.RESEND_API_KEY && process.env.ENQUIRY_TO_EMAIL && process.env.ENQUIRY_FROM_EMAIL) return "email";
  if (process.env.ENQUIRY_TO_EMAIL && process.env.ENQUIRY_VIA === "formsubmit") return "formsubmit";
  if (process.env.ENQUIRY_TO_EMAIL) return "mailto";
  return "demo";
}

/** The business receives enquiries in English, with the language the visitor used. */
export function enquirySummary(d: EnquiryData, locale: Locale, site: SiteData) {
  const excursion = d.excursion && d.excursion !== "tailored" && !isMultiDay(d.excursion) ? site.excursions.find((e) => e.slug === d.excursion) : undefined;
  return {
    language: localeNames[locale],
    port: site.ports.find((p) => p.slug === d.port)?.portName ?? (d.port || "Not given"),
    arrivalDate: d.date,
    travellers: Number(d.travellers),
    excursion: excursion ? excursion.title : d.excursion === NILE_CRUISE ? "Nile cruise" : d.excursion === EGYPT_TOUR ? "Egypt tour" : "Tailored itinerary",
    excursionSlug: excursion?.slug ?? null,
    interests: d.interests.map((i) => experienceLabel(i as ExperienceType, "en")),
    notes: d.notes.trim(),
    name: d.name.trim(),
    email: d.email.trim(),
    whatsapp: d.whatsapp.trim() || null,
    cruiseLine: d.cruiseLine.trim() || null,
    ship: d.ship.trim() || null,
    arrivalTime: d.arrivalTime || null,
    allAboardTime: d.allAboardTime || null,
    requests: d.requests.trim(),
    consent: d.consent,
  };
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Summary = ReturnType<typeof enquirySummary>;

const enquirySubject = (summary: Summary) => `Shore excursion enquiry: ${summary.port}, ${summary.arrivalDate}`;

function summaryFields(summary: Summary): Record<string, string> {
  return Object.fromEntries(
    Object.entries(summary)
      .filter(([k]) => k !== "excursionSlug" && k !== "consent")
      .map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : String(v ?? "-")]),
  );
}

/** What the visitor's browser posts to FormSubmit (FormSubmit mode). */
export function formSubmitRequest(d: EnquiryData, locale: Locale, site: SiteData) {
  const summary = enquirySummary(d, locale, site);
  return {
    endpoint: `https://formsubmit.co/ajax/${encodeURIComponent(process.env.ENQUIRY_TO_EMAIL!)}`,
    fields: { ...summaryFields(summary), _subject: enquirySubject(summary), _replyto: summary.email, _template: "table", _captcha: "false" },
  };
}

/** A ready-written email for the visitor to send themselves (mailto mode). */
export function enquiryEmail(d: EnquiryData, locale: Locale, site: SiteData) {
  const summary = enquirySummary(d, locale, site);
  const lines = Object.entries(summary)
    .filter(([k]) => k !== "excursionSlug" && k !== "consent")
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v ?? "-")}`);
  return {
    to: process.env.ENQUIRY_TO_EMAIL!,
    subject: `Shore excursion enquiry: ${summary.port}, ${summary.arrivalDate}`,
    body: lines.join("\n"),
  };
}

/** `site` is the English site data, so the business always receives enquiries in English. */
export async function deliverEnquiry(d: EnquiryData, locale: Locale, site: SiteData): Promise<{ ok: boolean; mode: DeliveryMode }> {
  const mode = deliveryMode();
  const summary = enquirySummary(d, locale, site);

  if (mode === "webhook") {
    const res = await fetch(process.env.ENQUIRY_WEBHOOK_URL!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.ENQUIRY_WEBHOOK_SECRET ? { Authorization: `Bearer ${process.env.ENQUIRY_WEBHOOK_SECRET}` } : {}),
      },
      body: JSON.stringify({ type: "shore-excursion-enquiry", receivedAt: new Date().toISOString(), enquiry: summary }),
      signal: AbortSignal.timeout(10_000),
    });
    return { ok: res.ok, mode };
  }

  if (mode === "email") {
    const ok = await emailOwner({ subject: enquirySubject(summary), heading: "New shore excursion enquiry", fields: summaryFields(summary), replyTo: summary.email });
    return { ok, mode };
  }

  // FormSubmit and mailto: the server has checked the enquiry; the visitor's browser sends it (see formSubmitRequest).
  return { ok: true, mode };
}

type OwnerEmail = { subject: string; heading: string; fields: Record<string, string>; replyTo?: string };

/**
 * Emails the business (ENQUIRY_TO_EMAIL) from the server through Resend. Returns
 * false when it was not sent (Resend not configured, or failed); never throws.
 * FormSubmit cannot be used here because it refuses requests from servers.
 * Used for enquiries and for "payment received" notices.
 */
export async function emailOwner({ subject, heading, fields, replyTo }: OwnerEmail): Promise<boolean> {
  const mode = deliveryMode();
  const to = process.env.ENQUIRY_TO_EMAIL;
  if (!to) return false;
  try {
    if (mode === "email") {
      const rows = Object.entries(fields)
        .map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0">${escape(k)}</th><td>${escape(v)}</td></tr>`)
        .join("");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.ENQUIRY_FROM_EMAIL, to, reply_to: replyTo, subject, html: `<h2>${escape(heading)}</h2><table>${rows}</table>` }),
        signal: AbortSignal.timeout(10_000),
      });
      return res.ok;
    }
  } catch (error) {
    console.warn(`The email service could not be reached: ${error instanceof Error ? error.message : String(error)}`);
  }
  return false;
}
