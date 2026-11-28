import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isMultiDay } from "@/content/site";
import { experienceTypes } from "@/content/taxonomy";
import { parseTime } from "./feasibility";

/**
 * Enquiry fields and validation, shared by the browser form and the server
 * route so both apply exactly the same rules. `Catalog` is the published list
 * of ports and excursions the enquiry may refer to.
 */

export type Catalog = { ports: string[]; excursions: { slug: string; port: string }[] };

export type EnquiryData = {
  port: string;
  date: string;
  travellers: string;
  excursion: string;
  interests: string[];
  notes: string;
  name: string;
  email: string;
  whatsapp: string;
  cruiseLine: string;
  ship: string;
  arrivalTime: string;
  allAboardTime: string;
  requests: string;
  consent: boolean;
};

export const emptyEnquiry: EnquiryData = {
  port: "",
  date: "",
  travellers: "2",
  excursion: "",
  interests: [],
  notes: "",
  name: "",
  email: "",
  whatsapp: "",
  cruiseLine: "",
  ship: "",
  arrivalTime: "",
  allAboardTime: "",
  requests: "",
  consent: false,
};

export type EnquiryErrors = Partial<Record<keyof EnquiryData, string>>;

export const stepOneFields: (keyof EnquiryData)[] = ["port", "date", "travellers", "excursion", "interests", "notes"];
export const stepTwoFields: (keyof EnquiryData)[] = [
  "name", "email", "whatsapp", "cruiseLine", "ship", "arrivalTime", "allAboardTime", "requests", "consent",
];

const limits = { short: 100, notes: 600, requests: 1500 };

/** Today's date as YYYY-MM-DD in the visitor's or server's local time. */
export function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function validateStepOne(d: EnquiryData, locale: Locale, catalog: Catalog, today = todayIso()): EnquiryErrors {
  const isPort = (v: string) => catalog.ports.includes(v);
  const m = getDictionary(locale).validation;
  const e: EnquiryErrors = {};
  // A Nile cruise is planned before or after the voyage, so no arrival port is needed.
  if (!isPort(d.port) && !(isMultiDay(d.excursion) && !d.port)) e.port = m.port;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) e.date = m.date;
  else if (d.date < today) e.date = m.datePast;
  const n = Number(d.travellers);
  if (!Number.isInteger(n) || n < 1) e.travellers = m.travellers;
  else if (n > 60) e.travellers = m.travellersMax;
  if (d.excursion && d.excursion !== "tailored" && !isMultiDay(d.excursion)) {
    const ex = catalog.excursions.find((x) => x.slug === d.excursion);
    if (!ex) e.excursion = m.excursion;
    else if (isPort(d.port) && ex.port !== d.port)
      e.excursion = m.excursionPort;
  }
  if (d.interests.some((i) => !experienceTypes.some((t) => t.slug === i))) e.interests = m.interests;
  if (d.notes.length > limits.notes) e.notes = m.tooLong(limits.notes);
  return e;
}

export function validateStepTwo(d: EnquiryData, locale: Locale): EnquiryErrors {
  const m = getDictionary(locale).validation;
  const e: EnquiryErrors = {};
  const name = d.name.trim();
  if (name.length < 2) e.name = m.name;
  else if (name.length > limits.short) e.name = m.nameLong;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = m.email;
  if (d.whatsapp.trim()) {
    const digits = d.whatsapp.replace(/[^\d]/g, "");
    if (!/^[+\d\s().-]+$/.test(d.whatsapp.trim()) || digits.length < 8 || digits.length > 15)
      e.whatsapp = m.whatsapp;
  }
  if (d.cruiseLine.length > limits.short) e.cruiseLine = m.shorten;
  if (d.ship.length > limits.short) e.ship = m.shorten;
  const a = d.arrivalTime ? parseTime(d.arrivalTime) : null;
  const b = d.allAboardTime ? parseTime(d.allAboardTime) : null;
  if (d.arrivalTime && a === null) e.arrivalTime = m.arrivalTime;
  if (d.allAboardTime && b === null) e.allAboardTime = m.allAboardTime;
  if (a !== null && b !== null && b <= a) e.allAboardTime = m.allAboardOrder;
  if (d.requests.length > limits.requests) e.requests = m.tooLong(limits.requests);
  if (!d.consent) e.consent = m.consent;
  return e;
}

export function validateEnquiry(d: EnquiryData, locale: Locale, catalog: Catalog, today?: string): EnquiryErrors {
  return { ...validateStepOne(d, locale, catalog, today), ...validateStepTwo(d, locale) };
}

/** Coerces untrusted JSON into EnquiryData without trusting its shape. */
export function coerceEnquiry(input: unknown): EnquiryData {
  const o = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const str = (k: string, max = 2000) => (typeof o[k] === "string" ? (o[k] as string).slice(0, max) : "");
  return {
    port: str("port", 40),
    date: str("date", 10),
    travellers: str("travellers", 4),
    excursion: str("excursion", 120),
    interests: Array.isArray(o.interests)
      ? (o.interests as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 10)
      : [],
    notes: str("notes"),
    name: str("name", 200),
    email: str("email", 200),
    whatsapp: str("whatsapp", 40),
    cruiseLine: str("cruiseLine", 200),
    ship: str("ship", 200),
    arrivalTime: str("arrivalTime", 5),
    allAboardTime: str("allAboardTime", 5),
    requests: str("requests", 3000),
    consent: o.consent === true,
  };
}
