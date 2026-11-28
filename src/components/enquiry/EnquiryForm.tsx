"use client";

import Link from "@/components/ui/Link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Info, Pencil } from "lucide-react";
import { useSite } from "@/components/site/SiteProvider";
import { experienceLabel, getExperienceTypes, type ExperienceType } from "@/content/taxonomy";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import { EGYPT_TOUR, NILE_CRUISE, isMultiDay } from "@/content/site";
import {
  emptyEnquiry,
  stepOneFields,
  todayIso,
  validateStepOne,
  validateStepTwo,
  type EnquiryData,
  type EnquiryErrors,
} from "@/lib/enquiry";
import { formatDate } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { FeasibilityNote } from "@/components/trip/FeasibilityNote";
import { useTrip } from "@/components/trip/TripContext";

type Outcome =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "sent" }
  | { kind: "demo" }
  | { kind: "mailto"; to: string; href: string }
  | { kind: "error"; message: string };

/** Sends the checked enquiry to FormSubmit from the visitor's browser. False when it was not accepted (for example before the form is activated). */
async function sendThroughFormSubmit({ endpoint, fields }: { endpoint: string; fields: Record<string, string> }): Promise<boolean> {
  if (!endpoint.startsWith("https://formsubmit.co/ajax/")) return false;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(fields),
    });
    const json = (await res.json().catch(() => ({}))) as { success?: string | boolean };
    return res.ok && String(json.success) === "true";
  } catch {
    return false;
  }
}

export function EnquiryForm({ demoMode }: { demoMode: boolean }) {
  const params = useSearchParams();
  const locale = useLocale();
  const t = useDictionary();
  const f = t.form;
  const { trip, ready, updateTrip } = useTrip();
  const { excursions, ports, settings } = useSite();
  const getExcursion = (slug: string) => excursions.find((e) => e.slug === slug);
  const isPortSlug = (v: unknown): v is string => typeof v === "string" && ports.some((p) => p.slug === v);
  const catalog = { ports: ports.map((p) => p.slug), excursions: excursions.map((e) => ({ slug: e.slug, port: e.port })) };
  const uid = useId();
  const fid = (name: keyof EnquiryData) => `${uid}-${name}`;

  const [data, setData] = useState<EnquiryData>(emptyEnquiry);
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const [startedAt, setStartedAt] = useState(0);
  const [today, setToday] = useState<string | undefined>();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Prefill once from the saved trip and the URL (?excursion=, ?port=).
  useEffect(() => {
    if (!ready) return;
    const ex = getExcursion(params.get("excursion") ?? "");
    const urlPort = params.get("port");
    const port = ex?.port ?? (isPortSlug(urlPort) ? urlPort : trip.port);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData((d) => ({
      ...d,
      port: port || "",
      excursion: ex ? ex.slug : params.get("excursion") === "tailored" ? "tailored" : params.get("excursion") === NILE_CRUISE ? NILE_CRUISE : params.get("excursion") === EGYPT_TOUR ? EGYPT_TOUR : "",
      notes: params.get("notes")?.slice(0, 200) ?? d.notes,
      date: trip.date,
      travellers: trip.guests || d.travellers,
      arrivalTime: trip.arrivalTime,
      allAboardTime: trip.allAboardTime,
    }));
    setStartedAt(Date.now());
    setToday(todayIso());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function set<K extends keyof EnquiryData>(key: K, value: EnquiryData[K]) {
    setData((d) => {
      const next = { ...d, [key]: value };
      // Changing port clears an excursion from a different port.
      if (key === "port" && d.excursion && d.excursion !== "tailored" && !isMultiDay(d.excursion) && getExcursion(d.excursion)?.port !== value) {
        next.excursion = "";
      }
      return next;
    });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    // Keep the shared trip in step so other pages show the same details.
    if (key === "port") updateTrip({ port: isPortSlug(value) ? value : "" });
    if (key === "date") updateTrip({ date: value as string });
    if (key === "travellers") updateTrip({ guests: value as string });
    if (key === "arrivalTime") updateTrip({ arrivalTime: value as string });
    if (key === "allAboardTime") updateTrip({ allAboardTime: value as string });
  }

  const portExcursions = useMemo(() => excursions.filter((e) => e.port === data.port), [data.port, excursions]);
  const selectedExcursion = getExcursion(data.excursion);
  const port = ports.find((p) => p.slug === data.port);

  function focusFirstError(errs: EnquiryErrors) {
    requestAnimationFrame(() => summaryRef.current?.focus());
    return errs;
  }

  function goToStepTwo(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateStepOne(data, locale, catalog, today);
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError(errs);
      return;
    }
    setStep(2);
    requestAnimationFrame(() => {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ block: "start" });
    });
  }

  function backToStepOne() {
    setStep(1);
    setErrors({});
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errsTwo = validateStepTwo(data, locale);
    const errsOne = validateStepOne(data, locale, catalog, today);
    if (Object.keys(errsOne).length) {
      setErrors(errsOne);
      setStep(1);
      focusFirstError(errsOne);
      return;
    }
    setErrors(errsTwo);
    if (Object.keys(errsTwo).length) {
      focusFirstError(errsTwo);
      return;
    }
    setOutcome({ kind: "submitting" });
    const form = e.currentTarget as HTMLFormElement;
    const honeypot = (form.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Send elapsed time, measured on this device, so clock differences between
        // the visitor's computer and the server never matter.
        body: JSON.stringify({ enquiry: data, locale, website: honeypot, elapsedMs: startedAt ? Date.now() - startedAt : 0 }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        status?: string;
        message?: string;
        errors?: EnquiryErrors;
        to?: string;
        subject?: string;
        body?: string;
        formsubmit?: { endpoint: string; fields: Record<string, string> };
      };
      if (json.status === "formsubmit" && json.formsubmit && (await sendThroughFormSubmit(json.formsubmit))) setOutcome({ kind: "sent" });
      else if (json.status === "sent") setOutcome({ kind: "sent" });
      else if (json.status === "demo") setOutcome({ kind: "demo" });
      else if ((json.status === "mailto" || json.status === "formsubmit") && json.to) {
        const href = `mailto:${json.to}?subject=${encodeURIComponent(json.subject ?? "")}&body=${encodeURIComponent(json.body ?? "")}`;
        setOutcome({ kind: "mailto", to: json.to, href });
      }
      else if (json.status === "invalid" && json.errors) {
        setErrors(json.errors);
        const onStepOne = Object.keys(json.errors).some((k) => stepOneFields.includes(k as keyof EnquiryData));
        if (onStepOne) setStep(1);
        setOutcome({ kind: "idle" });
        focusFirstError(json.errors);
        return;
      } else {
        setOutcome({ kind: "error", message: res.status === 429 ? f.rateLimited : f.genericError });
      }
    } catch {
      setOutcome({ kind: "error", message: f.networkError });
    }
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  const errorEntries = Object.entries(errors).filter(([, v]) => v) as [keyof EnquiryData, string][];
  const describedBy = (name: keyof EnquiryData, hint = false) =>
    [hint ? `${fid(name)}-hint` : null, errors[name] ? `${fid(name)}-error` : null].filter(Boolean).join(" ") || undefined;

  // ── Result screens ────────────────────────────────────────────────────
  if (outcome.kind === "mailto") {
    return (
      <div ref={resultRef} tabIndex={-1} className="bg-white p-8 shadow-soft sm:p-12" role="status">
        <CheckCircle2 className="h-10 w-10 text-teal-deep" aria-hidden="true" />
        <h2 className="mt-5 text-[2.4rem]">{f.mailtoTitle}</h2>
        <p className="mt-4 max-w-xl text-lg text-charcoal/85">{f.mailtoText}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href={outcome.href} className="btn btn-primary">{f.mailtoButton}</a>
          <button type="button" className="btn btn-outline" onClick={() => setOutcome({ kind: "idle" })}>
            {f.editEnquiry}
          </button>
        </div>
        <p className="mt-6 text-[0.95rem] text-slate">
          {f.mailtoAlt} <a className="font-semibold text-navy underline" href={`mailto:${outcome.to}`}>{outcome.to}</a>
        </p>
        <div className="mt-8 border-t border-sand pt-6">
          <SummaryList data={data} />
        </div>
      </div>
    );
  }

  if (outcome.kind === "sent" || outcome.kind === "demo") {
    const sent = outcome.kind === "sent";
    const wa = whatsappLink(settings.contact.whatsapp, [
      t.whatsapp.afterEnquiry,
      selectedExcursion && t.whatsapp.excursion(selectedExcursion.title),
      port && t.whatsapp.port(port.portName),
      data.date && t.whatsapp.date(formatDate(data.date, locale) ?? data.date),
    ]);
    return (
      <div ref={resultRef} tabIndex={-1} className="bg-white p-8 shadow-soft sm:p-12" role="status">
        {sent ? (
          <>
            <CheckCircle2 className="h-10 w-10 text-teal-deep" aria-hidden="true" />
            <h2 className="mt-5 text-[2.4rem]">{f.sentTitle(data.name.split(" ")[0])}</h2>
            <p className="mt-4 max-w-xl text-lg text-charcoal/85">
              {f.sentTextBefore} <strong>{data.email}</strong> {f.sentTextAfter}
            </p>
          </>
        ) : (
          <>
            <Info className="h-10 w-10 text-[#7a5a1f]" aria-hidden="true" />
            <p className="eyebrow mt-5">{f.demoEyebrow}</p>
            <h2 className="mt-3 text-[2.4rem]">{f.demoTitle}</h2>
            <p className="mt-4 max-w-xl text-lg text-charcoal/85">
              {f.demoText}
            </p>
          </>
        )}
        <div className="mt-8 border-t border-sand pt-6">
          <SummaryList data={data} />
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/shore-excursions" className="btn btn-outline">{f.backToExcursions}</Link>
          {wa && sent && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-navy">
              {f.followUpWhatsapp}<span className="sr-only"> {t.common.opensNewTab}</span>
            </a>
          )}
          {!sent && (
            <button type="button" className="btn btn-navy" onClick={() => setOutcome({ kind: "idle" })}>
              {f.editEnquiry}
            </button>
          )}
        </div>
      </div>
    );
  }

  const label = "field-label";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
      <div className="min-w-0">
        {demoMode && (
          <p className="mb-8 flex gap-3 border border-champagne bg-champagne/10 p-4 text-[0.98rem] text-charcoal">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#7a5a1f]" aria-hidden="true" />
            <span>
              <strong className="text-navy">{f.demoBannerStrong}</strong> {f.demoBannerText}
            </span>
          </p>
        )}

        <ol className="mb-8 flex gap-3 text-[0.92rem]" aria-label={f.progress}>
          {f.steps.map((s, i) => {
            const n = (i + 1) as 1 | 2;
            const current = step === n;
            return (
              <li
                key={s}
                aria-current={current ? "step" : undefined}
                className={`flex flex-1 items-center gap-3 border-t-2 pt-3 ${current || step > n ? "border-teal text-navy" : "border-sand text-slate"}`}
              >
                <span className="font-semibold">{f.stepOf(n)}</span>
                <span>{s}</span>
              </li>
            );
          })}
        </ol>

        {errorEntries.length > 0 && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            className="mb-8 border border-alert/40 bg-alert/5 p-5"
            aria-labelledby={`${uid}-errsum`}
          >
            <p id={`${uid}-errsum`} className="flex items-center gap-2 font-semibold text-alert">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
              {f.checkDetails(errorEntries.length)}
            </p>
            <ul className="mt-3 space-y-1">
              {errorEntries.map(([k, msg]) => (
                <li key={k}>
                  <a href={`#${fid(k)}`} className="text-alert underline underline-offset-4">
                    {f.fields[k]}: {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={goToStepTwo} noValidate aria-labelledby={`${uid}-h1`}>
            <h2 id={`${uid}-h1`} ref={headingRef} tabIndex={-1} className="text-[2.2rem] focus:outline-none">
              {f.yourTrip}
            </h2>
            <div className="mt-8 space-y-8">
              <fieldset id={fid("port")} tabIndex={-1} aria-describedby={describedBy("port")}>
                <legend className={label}>
                  {f.fields.port}{" "}
                  <span className="font-normal text-slate">{isMultiDay(data.excursion) ? f.portNotNeeded : t.common.required}</span>
                </legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {ports.map((p) => (
                    <label
                      key={p.slug}
                      className={`flex min-h-16 cursor-pointer flex-col justify-center border bg-white px-4 py-3 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-teal ${
                        data.port === p.slug ? "border-teal bg-teal/5 shadow-soft" : errors.port ? "border-alert" : "border-[#b9b0a1] hover:border-navy"
                      }`}
                    >
                      <input
                        type="radio"
                        name="port"
                        value={p.slug}
                        className="sr-only"
                        checked={data.port === p.slug}
                        onChange={() => set("port", p.slug)}
                      />
                      <span className="font-semibold text-navy">{p.portName}</span>
                      <span className="text-[0.88rem] text-slate">{p.focus}</span>
                    </label>
                  ))}
                </div>
                {errors.port && <p id={`${fid("port")}-error`} className="field-error"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{errors.port}</p>}
              </fieldset>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor={fid("date")} className={label}>
                    {f.fields.date} <span className="font-normal text-slate">{t.common.required}</span>
                  </label>
                  <input
                    id={fid("date")}
                    type="date"
                    className="control"
                    min={today}
                    value={data.date}
                    aria-invalid={!!errors.date || undefined}
                    aria-describedby={describedBy("date")}
                    onChange={(e) => set("date", e.target.value)}
                  />
                  {errors.date && <p id={`${fid("date")}-error`} className="field-error"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{errors.date}</p>}
                </div>
                <div>
                  <label htmlFor={fid("travellers")} className={label}>
                    {f.fields.travellers} <span className="font-normal text-slate">{t.common.required}</span>
                  </label>
                  <input
                    id={fid("travellers")}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={60}
                    className="control"
                    value={data.travellers}
                    aria-invalid={!!errors.travellers || undefined}
                    aria-describedby={describedBy("travellers", true)}
                    onChange={(e) => set("travellers", e.target.value)}
                  />
                  <span id={`${fid("travellers")}-hint`} className="field-hint">{f.travellersHint}</span>
                  {errors.travellers && <p id={`${fid("travellers")}-error`} className="field-error"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{errors.travellers}</p>}
                </div>
              </div>

              <div>
                <label htmlFor={fid("excursion")} className={label}>{f.fields.excursion}</label>
                <select
                  id={fid("excursion")}
                  className="control"
                  value={data.excursion}
                  disabled={!data.port && !isMultiDay(data.excursion)}
                  aria-invalid={!!errors.excursion || undefined}
                  aria-describedby={describedBy("excursion", true)}
                  onChange={(e) => set("excursion", e.target.value)}
                >
                  <option value="">{data.port ? f.notSure : f.choosePortFirst}</option>
                  {portExcursions.map((ex) => (
                    <option key={ex.slug} value={ex.slug}>{ex.title}</option>
                  ))}
                  <option value="tailored">{f.tailoredOption}</option>
                  <option value={NILE_CRUISE}>{f.nileOption}</option>
                  <option value={EGYPT_TOUR}>{f.tourOption}</option>
                </select>
                <span id={`${fid("excursion")}-hint`} className="field-hint">{f.excursionHint}</span>
                {errors.excursion && <p id={`${fid("excursion")}-error`} className="field-error"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{errors.excursion}</p>}
              </div>

              <fieldset id={fid("interests")} tabIndex={-1}>
                <legend className={label}>
                  {f.fields.interests} <span className="font-normal text-slate">{t.common.optional}</span>
                </legend>
                <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
                  {getExperienceTypes(locale).map((type) => (
                    <label key={type.slug} className="flex min-h-11 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        className="h-5 w-5 accent-teal"
                        checked={data.interests.includes(type.slug)}
                        onChange={(e) =>
                          set("interests", e.target.checked ? [...data.interests, type.slug] : data.interests.filter((x) => x !== type.slug))
                        }
                      />
                      {type.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor={fid("notes")} className={label}>
                  {f.fields.notes} <span className="font-normal text-slate">{t.common.optional}</span>
                </label>
                <textarea
                  id={fid("notes")}
                  rows={3}
                  className="control"
                  value={data.notes}
                  aria-invalid={!!errors.notes || undefined}
                  aria-describedby={describedBy("notes")}
                  onChange={(e) => set("notes", e.target.value)}
                />
                {errors.notes && <p id={`${fid("notes")}-error`} className="field-error">{errors.notes}</p>}
              </div>
            </div>
            <div className="mt-10 flex flex-col-reverse gap-4 border-t border-sand pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[0.92rem] text-slate">{f.nextStep}</p>
              <button type="submit" className="btn btn-primary">
                {f.continue} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={submit} noValidate aria-labelledby={`${uid}-h2`}>
            <h2 id={`${uid}-h2`} ref={headingRef} tabIndex={-1} className="text-[2.2rem] focus:outline-none">
              {f.yourDetails}
            </h2>

            {/* Trip summary for small screens; desktop shows it in the sidebar. */}
            <div className="mt-6 border border-sand bg-white p-5 lg:hidden">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-navy">{f.yourTrip}</p>
                <button type="button" onClick={backToStepOne} className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-teal-deep underline underline-offset-4">
                  <Pencil className="h-4 w-4" aria-hidden="true" /> {t.common.edit}
                </button>
              </div>
              <button type="button" className="mt-2 text-[0.92rem] text-slate underline underline-offset-4" aria-expanded={showSummary} onClick={() => setShowSummary((s) => !s)}>
                {showSummary ? f.hideSummary : f.showSummary}
              </button>
              {showSummary && <div className="mt-3"><SummaryList data={data} /></div>}
            </div>

            <div className="mt-8 space-y-7">
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField id={fid("name")} label={f.fields.name} requiredLabel={t.common.required} required autoComplete="name" value={data.name} error={errors.name} onChange={(v) => set("name", v)} />
                <TextField id={fid("email")} label={f.fields.email} type="email" requiredLabel={t.common.required} required autoComplete="email" value={data.email} error={errors.email} onChange={(v) => set("email", v)} hint={f.emailHint} />
              </div>
              <TextField
                id={fid("whatsapp")}
                label={f.fields.whatsapp}
                type="tel"
                autoComplete="tel"
                value={data.whatsapp}
                error={errors.whatsapp}
                onChange={(v) => set("whatsapp", v)}
                hint={f.whatsappHint}
              />
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField id={fid("cruiseLine")} label={f.fields.cruiseLine} value={data.cruiseLine} error={errors.cruiseLine} onChange={(v) => set("cruiseLine", v)} hint={f.optionalHint} />
                <TextField id={fid("ship")} label={f.fields.ship} value={data.ship} error={errors.ship} onChange={(v) => set("ship", v)} hint={f.optionalHint} />
              </div>
              <fieldset>
                <legend className={label}>{f.shipTimes} <span className="font-normal text-slate">{f.shipTimesNote}</span></legend>
                <div className="mt-2 grid gap-6 sm:grid-cols-2">
                  <TextField id={fid("arrivalTime")} label={f.scheduledArrival} type="time" value={data.arrivalTime} error={errors.arrivalTime} onChange={(v) => set("arrivalTime", v)} />
                  <TextField id={fid("allAboardTime")} label={f.fields.allAboardTime} type="time" value={data.allAboardTime} error={errors.allAboardTime} onChange={(v) => set("allAboardTime", v)} />
                </div>
                <p className="field-hint">{f.shipTimesHint}</p>
                {selectedExcursion && (
                  <div className="mt-4">
                    <FeasibilityNote excursion={selectedExcursion} />
                  </div>
                )}
              </fieldset>
              <div>
                <label htmlFor={fid("requests")} className={label}>
                  {f.fields.requests} <span className="font-normal text-slate">{t.common.optional}</span>
                </label>
                <textarea
                  id={fid("requests")}
                  rows={4}
                  className="control"
                  value={data.requests}
                  aria-invalid={!!errors.requests || undefined}
                  aria-describedby={describedBy("requests", true)}
                  onChange={(e) => set("requests", e.target.value)}
                />
                <span id={`${fid("requests")}-hint`} className="field-hint">
                  {f.requestsHint}
                </span>
                {errors.requests && <p id={`${fid("requests")}-error`} className="field-error">{errors.requests}</p>}
              </div>

              {/* Honeypot: hidden from people and assistive technology. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  {f.honeypot}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
                </label>
              </div>

              <div>
                <label htmlFor={fid("consent")} className="flex cursor-pointer gap-3">
                  <input
                    id={fid("consent")}
                    type="checkbox"
                    className="mt-1 h-5 w-5 shrink-0 accent-teal"
                    checked={data.consent}
                    aria-invalid={!!errors.consent || undefined}
                    aria-describedby={describedBy("consent")}
                    onChange={(e) => set("consent", e.target.checked)}
                  />
                  <span>
                    {f.consentBefore(settings.siteName)}{" "}
                    <Link href="/privacy" className="font-semibold text-teal-deep underline underline-offset-4" target="_blank">
                      {f.privacyNotice}<span className="sr-only"> {t.common.opensNewTab}</span>
                    </Link>
                    . <span className="text-slate">{t.common.required}</span>
                  </span>
                </label>
                {errors.consent && <p id={`${fid("consent")}-error`} className="field-error"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{errors.consent}</p>}
              </div>
            </div>

            <p className="mt-8 border-l-2 border-champagne pl-4 text-[0.98rem] text-charcoal">
              {f.notReservation}
            </p>

            {outcome.kind === "error" && (
              <div ref={resultRef} tabIndex={-1} role="alert" className="mt-6 flex gap-3 border border-alert/40 bg-alert/5 p-4 text-alert">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <p className="font-semibold">{outcome.message}</p>
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-4 border-t border-sand pt-8 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" onClick={backToStepOne} className="btn btn-outline">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {f.back}
              </button>
              <button type="submit" className="btn btn-primary" disabled={outcome.kind === "submitting"} aria-busy={outcome.kind === "submitting"}>
                {outcome.kind === "submitting" ? f.sending : demoMode ? f.checkDemo : f.send}
              </button>
            </div>
          </form>
        )}
      </div>

      <aside aria-label={f.summaryLabel} className="hidden lg:block">
        <div className="sticky top-28 border border-sand bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="eyebrow">{f.yourEnquiry}</p>
            {step === 2 && (
              <button type="button" onClick={backToStepOne} className="inline-flex min-h-10 items-center gap-1.5 text-[0.92rem] font-semibold text-teal-deep underline underline-offset-4">
                <Pencil className="h-4 w-4" aria-hidden="true" /> {f.editTrip}
              </button>
            )}
          </div>
          <div className="mt-4">
            <SummaryList data={data} />
          </div>
          <p className="mt-6 border-t border-sand pt-4 text-[0.88rem] text-slate">
            {f.summaryNote}
          </p>
        </div>
      </aside>
    </div>
  );
}

function SummaryList({ data }: { data: EnquiryData }) {
  const locale = useLocale();
  const t = useDictionary();
  const { excursions, ports } = useSite();
  const s = t.form.summary;
  const ex = excursions.find((e) => e.slug === data.excursion);
  const rows: [string, string | null][] = [
    [s.port, ports.find((p) => p.slug === data.port)?.portName ?? null],
    [s.date, formatDate(data.date, locale)],
    [s.travellers, data.travellers || null],
    [s.excursion, ex ? ex.title : data.excursion === "tailored" ? s.tailored : data.excursion === NILE_CRUISE ? s.nileCruise : data.excursion === EGYPT_TOUR ? s.egyptTour : null],
    [s.interests, data.interests.length ? data.interests.map((i) => experienceLabel(i as ExperienceType, locale)).join(", ") : null],
    [s.shipTimes, data.arrivalTime && data.allAboardTime ? s.times(data.arrivalTime, data.allAboardTime) : null],
  ];
  return (
    <dl className="space-y-3 text-[0.98rem]">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[7rem_1fr] gap-2">
          <dt className="text-slate">{k}</dt>
          <dd className={v ? "font-semibold text-navy" : "text-slate"}>{v ?? t.common.notYetGiven}</dd>
        </div>
      ))}
    </dl>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  type = "text",
  required,
  requiredLabel,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  type?: string;
  required?: boolean;
  requiredLabel?: string;
  autoComplete?: string;
}) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {required && <span className="font-normal text-slate">{requiredLabel}</span>}
      </label>
      <input
        id={id}
        type={type}
        className="control"
        value={value}
        autoComplete={autoComplete}
        aria-invalid={!!error || undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span id={`${id}-hint`} className="field-hint">{hint}</span>}
      {error && (
        <p id={`${id}-error`} className="field-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
