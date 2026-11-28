"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Copy, Image as ImageIcon, Plus, Trash2, X } from "lucide-react";
import { emptyObject, type Field } from "@/cms/fields";
import { locales } from "@/i18n/config";
import { Button, hint, input, label as labelClass } from "../ui";
import { MediaPicker } from "../media/MediaPicker";
import { useEditor } from "./context";
import { RichTextEditor } from "./RichTextEditor";
import { SectionsEditor } from "./SectionsEditor";

/**
 * Renders the input for one field. Localized fields read and write the
 * current editing language; other fields are shared by all languages.
 */

type Props = { field: Field; value: unknown; onChange: (v: unknown) => void };

export function FieldInput({ field, value, onChange }: Props) {
  const { locale } = useEditor();
  if (!field.localized) return <ValueInput field={field} value={value} onChange={onChange} />;
  const obj = (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, unknown>;
  const english = obj.en;
  return (
    <ValueInput
      field={field}
      value={obj[locale]}
      onChange={(v) => onChange({ ...Object.fromEntries(locales.map((l) => [l, obj[l]])), [locale]: v })}
      fallback={locale !== "en" ? english : undefined}
      localized
    />
  );
}

function Label({ field, htmlFor, localized }: { field: Field; htmlFor?: string; localized?: boolean }) {
  const { locale } = useEditor();
  return (
    <span className={`${labelClass} flex items-center gap-2`}>
      {htmlFor ? <label htmlFor={htmlFor}>{field.label}</label> : <span>{field.label}</span>}
      {field.required && <span className="text-[0.75rem] font-normal text-alert">required</span>}
      {localized && <span className="rounded bg-slate-100 px-1.5 text-[0.7rem] font-bold uppercase text-slate-500" title="This field is translated">{locale}</span>}
    </span>
  );
}

function ValueInput({ field, value, onChange, fallback, localized }: Props & { fallback?: unknown; localized?: boolean }) {
  const { readOnly } = useEditor();
  const id = useId();
  const help = field.help ? <span className={hint}>{field.help}</span> : null;
  const fallbackText = typeof fallback === "string" && fallback ? fallback : undefined;

  switch (field.kind) {
    case "text":
    case "link": {
      const multiline = field.kind === "text" && field.multiline;
      const v = typeof value === "string" ? value : "";
      const common = {
        id,
        className: input,
        value: v,
        disabled: readOnly,
        placeholder: fallbackText ? `English: ${fallbackText.slice(0, 90)}` : field.kind === "link" ? field.placeholder ?? "/page, https://…, mailto:… or tel:…" : field.kind === "text" ? field.placeholder : undefined,
        maxLength: field.kind === "text" ? field.max ?? (multiline ? 5000 : 300) : 500,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
      };
      return (
        <div>
          <Label field={field} htmlFor={id} localized={localized} />
          {multiline ? <textarea rows={Math.min(8, Math.max(3, Math.ceil(v.length / 90)))} {...common} /> : <input type="text" {...common} />}
          {field.kind === "text" && field.max && v.length > field.max * 0.8 && (
            <span className={hint}>{v.length} / {field.max} characters</span>
          )}
          {fallbackText && !v && <span className={hint}>Empty: the English text is shown in this language.</span>}
          {help}
        </div>
      );
    }
    case "number":
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <input
            id={id}
            type="number"
            className={`${input} max-w-[12rem]`}
            disabled={readOnly}
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            value={typeof value === "number" ? value : ""}
            onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          />
          {help}
        </div>
      );
    case "boolean":
      return (
        <div>
          <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[0.92rem] text-slate-800">
            <input type="checkbox" className="h-5 w-5 accent-navy" disabled={readOnly} checked={value === true} onChange={(e) => onChange(e.target.checked)} />
            {field.label}
          </label>
          {help}
        </div>
      );
    case "select":
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <select id={id} className={input} disabled={readOnly} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)}>
            {!field.required && <option value="">—</option>}
            {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {help}
        </div>
      );
    case "multiselect": {
      const v = Array.isArray(value) ? (value as string[]) : [];
      return (
        <fieldset>
          <legend className={labelClass}>{field.label}</legend>
          <div className="grid gap-1 sm:grid-cols-2">
            {field.options.map((o) => (
              <label key={o.value} className="flex min-h-9 cursor-pointer items-center gap-2 text-[0.9rem]">
                <input type="checkbox" className="h-4 w-4 accent-navy" disabled={readOnly} checked={v.includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...v, o.value] : v.filter((x) => x !== o.value))} />
                {o.label}
              </label>
            ))}
          </div>
          {help}
        </fieldset>
      );
    }
    case "color":
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <div className="flex items-center gap-2">
            <input id={id} type="color" className="h-10 w-14 cursor-pointer rounded border border-slate-300" disabled={readOnly} value={typeof value === "string" ? value : "#000000"} onChange={(e) => onChange(e.target.value)} />
            <input className={`${input} max-w-[9rem] font-mono`} aria-label={`${field.label} hex value`} disabled={readOnly} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} />
          </div>
          {help}
        </div>
      );
    case "richtext":
      return (
        <div>
          <Label field={field} localized={localized} />
          <RichTextEditor value={Array.isArray(value) ? value : []} onChange={onChange} />
          {Array.isArray(fallback) && fallback.length > 0 && (!Array.isArray(value) || value.length === 0) && (
            <span className={hint}>Empty: the English text is shown in this language.</span>
          )}
        </div>
      );
    case "media":
      return (
        <div>
          <Label field={field} />
          <MediaInput value={typeof value === "string" ? value : ""} onChange={onChange} />
          {help}
        </div>
      );
    case "mediaList":
      return (
        <div>
          <Label field={field} />
          <MediaListInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />
          {help}
        </div>
      );
    case "stringList":
      return (
        <div>
          <Label field={field} localized={localized} />
          <StringListInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} fallback={Array.isArray(fallback) ? (fallback as string[]) : undefined} />
          {help}
        </div>
      );
    case "list":
      return (
        <div>
          <Label field={field} localized={localized} />
          <ListInput field={field} value={Array.isArray(value) ? (value as Record<string, unknown>[]) : []} onChange={onChange} />
          {help}
        </div>
      );
    case "group": {
      const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
      return (
        <fieldset className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <legend className="px-1 text-[0.9rem] font-bold text-slate-800">{field.label}</legend>
          {help}
          <div className="mt-2 space-y-4">
            {field.fields.map((sub) => (
              <FieldInput key={sub.name} field={sub} value={v[sub.name]} onChange={(nv) => onChange({ ...v, [sub.name]: nv })} />
            ))}
          </div>
        </fieldset>
      );
    }
    case "reference":
    case "referenceList":
      return <ReferenceInput field={field} value={value} onChange={onChange} />;
    case "sections":
      return <SectionsEditor value={Array.isArray(value) ? (value as never[]) : []} onChange={onChange} />;
  }
}

// ── Lists ───────────────────────────────────────────────────────────────────

function move<T>(list: T[], i: number, dir: number): T[] {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function StringListInput({ value, onChange, fallback }: { value: string[]; onChange: (v: string[]) => void; fallback?: string[] }) {
  const { readOnly } = useEditor();
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="flex gap-2">
          <textarea
            rows={item.length > 110 ? 3 : 1}
            className={input}
            aria-label={`Item ${i + 1}`}
            disabled={readOnly}
            value={item}
            onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
          />
          {!readOnly && (
            <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
              <Button size="sm" variant="ghost" aria-label={`Move item ${i + 1} up`} disabled={i === 0} onClick={() => onChange(move(value, i, -1))}><ArrowUp className="h-4 w-4" aria-hidden="true" /></Button>
              <Button size="sm" variant="ghost" aria-label={`Move item ${i + 1} down`} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}><ArrowDown className="h-4 w-4" aria-hidden="true" /></Button>
              <Button size="sm" variant="ghost" aria-label={`Remove item ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}><X className="h-4 w-4" aria-hidden="true" /></Button>
            </div>
          )}
        </div>
      ))}
      {!value.length && fallback?.length ? <p className={hint}>Empty: the English list is shown in this language.</p> : null}
      {!readOnly && (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => onChange([...value, ""])}><Plus className="h-4 w-4" aria-hidden="true" /> Add item</Button>
          {!value.length && fallback?.length ? <Button size="sm" variant="ghost" onClick={() => onChange([...fallback])}>Copy from English</Button> : null}
        </div>
      )}
    </div>
  );
}

function itemTitle(field: Extract<Field, { kind: "list" }>, item: Record<string, unknown>, index: number, locale: string): string {
  for (const f of field.fields) {
    const v = item[f.name];
    const text = typeof v === "string" ? v : v && typeof v === "object" && !Array.isArray(v) ? ((v as Record<string, string>)[locale] || (v as Record<string, string>).en) : "";
    if (typeof text === "string" && text.trim()) return text.trim().slice(0, 80);
  }
  return `${field.itemLabel ?? "Item"} ${index + 1}`;
}

function ListInput({ field, value, onChange }: { field: Extract<Field, { kind: "list" }>; value: Record<string, unknown>[]; onChange: (v: unknown) => void }) {
  const { readOnly, locale } = useEditor();
  const [open, setOpen] = useState<number | null>(value.length <= 1 ? 0 : null);
  const max = field.max ?? 100;
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center gap-1 px-2 py-1.5">
            <button
              type="button"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
              className="flex min-h-9 min-w-0 flex-1 basis-[12rem] items-center gap-2 rounded px-2 text-left text-[0.92rem] font-semibold text-slate-800 hover:bg-slate-50"
            >
              {open === i ? <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" /> : <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
              <span className="truncate">{itemTitle(field, item, i, locale)}</span>
            </button>
            {!readOnly && (
              <>
                <Button size="sm" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}><ArrowUp className="h-4 w-4" aria-hidden="true" /></Button>
                <Button size="sm" variant="ghost" aria-label="Move down" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}><ArrowDown className="h-4 w-4" aria-hidden="true" /></Button>
                <Button size="sm" variant="ghost" aria-label="Duplicate" disabled={value.length >= max} onClick={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}><Copy className="h-4 w-4" aria-hidden="true" /></Button>
                <Button size="sm" variant="ghost" aria-label="Remove" onClick={() => { onChange(value.filter((_, j) => j !== i)); setOpen(null); }}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
              </>
            )}
          </div>
          {open === i && (
            <div className="space-y-4 border-t border-slate-100 px-4 py-4">
              {field.fields.map((sub) => (
                <FieldInput key={sub.name} field={sub} value={item[sub.name]} onChange={(nv) => onChange(value.map((x, j) => (j === i ? { ...x, [sub.name]: nv } : x)))} />
              ))}
            </div>
          )}
        </div>
      ))}
      {!readOnly && value.length < max && (
        <Button size="sm" onClick={() => { onChange([...value, emptyObject(field.fields)]); setOpen(value.length); }}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add {(field.itemLabel ?? "item").toLowerCase()}
        </Button>
      )}
    </div>
  );
}

// ── Media ───────────────────────────────────────────────────────────────────

function Thumb({ id }: { id: string }) {
  const { media } = useEditor();
  const m = media.find((x) => x.id === id);
  if (!m) return <span className="flex h-20 w-28 items-center justify-center rounded bg-red-50 text-center text-[0.7rem] text-red-700">Missing or in trash</span>;
  return m.mimeType.startsWith("image/") ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={thumbUrl(m.url)} alt={m.alt} className="h-20 w-28 rounded object-cover" loading="lazy" />
  ) : (
    <span className="flex h-20 w-28 items-center justify-center rounded bg-slate-100 px-1 text-center text-[0.7rem] text-slate-600">{m.filename}</span>
  );
}

export function thumbUrl(url: string) {
  if (url.startsWith("https://images.unsplash.com/")) return `${url}?w=240&q=60&auto=format&fit=crop`;
  if (url.startsWith("/photos/")) return url.replace(/\.jpg$/, "-800.jpg");
  return url;
}

function MediaInput({ value, onChange }: { value: string; onChange: (v: unknown) => void }) {
  const { readOnly } = useEditor();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-3">
      {value ? <Thumb id={value} /> : <span className="flex h-20 w-28 items-center justify-center rounded border border-dashed border-slate-300 text-slate-400"><ImageIcon className="h-6 w-6" aria-hidden="true" /></span>}
      {!readOnly && (
        <div className="flex flex-col gap-1.5">
          <Button size="sm" onClick={() => setOpen(true)}>{value ? "Change" : "Choose"}</Button>
          {value && <Button size="sm" variant="ghost" onClick={() => onChange("")}>Remove</Button>}
        </div>
      )}
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={(ids) => { onChange(ids[0]); setOpen(false); }} />
    </div>
  );
}

function MediaListInput({ value, onChange }: { value: string[]; onChange: (v: unknown) => void }) {
  const { readOnly } = useEditor();
  const [open, setOpen] = useState(false);
  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-3">
          {value.map((id, i) => (
            <li key={`${id}-${i}`} className="rounded-lg border border-slate-200 bg-white p-1.5">
              <Thumb id={id} />
              {!readOnly && (
                <div className="mt-1 flex justify-center">
                  <Button size="sm" variant="ghost" aria-label="Move left" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}><ArrowUp className="h-3.5 w-3.5 -rotate-90" aria-hidden="true" /></Button>
                  <Button size="sm" variant="ghost" aria-label="Move right" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}><ArrowDown className="h-3.5 w-3.5 -rotate-90" aria-hidden="true" /></Button>
                  <Button size="sm" variant="ghost" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}><X className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {!readOnly && <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" aria-hidden="true" /> Add photos</Button>}
      <MediaPicker open={open} multiple onClose={() => setOpen(false)} onSelect={(ids) => { onChange([...value, ...ids.filter((x) => !value.includes(x))]); setOpen(false); }} />
    </div>
  );
}

// ── References ──────────────────────────────────────────────────────────────

function ReferenceInput({ field, value, onChange }: Props) {
  const { refs, readOnly } = useEditor();
  const id = useId();
  if (field.kind !== "reference" && field.kind !== "referenceList") return null;
  const options = refs[field.refType] ?? [];
  if (field.kind === "reference") {
    const v = typeof value === "string" ? value : "";
    return (
      <div>
        <Label field={field} htmlFor={id} />
        <select id={id} className={input} disabled={readOnly} value={v} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {options.map((o) => <option key={o.id} value={o.id}>{o.title}{o.status === "DRAFT" ? " (draft)" : ""}</option>)}
        </select>
        {v && !options.some((o) => o.id === v) && <span className="mt-1 block text-[0.8rem] text-alert">The linked item was deleted. Choose another.</span>}
      </div>
    );
  }
  const v = Array.isArray(value) ? (value as string[]) : [];
  return (
    <fieldset>
      <legend className={labelClass}>{field.label}</legend>
      <div className="grid gap-1 sm:grid-cols-2">
        {options.map((o) => (
          <label key={o.id} className="flex min-h-9 cursor-pointer items-center gap-2 text-[0.9rem]">
            <input type="checkbox" className="h-4 w-4 accent-navy" disabled={readOnly} checked={v.includes(o.id)} onChange={(e) => onChange(e.target.checked ? [...v, o.id] : v.filter((x) => x !== o.id))} />
            {o.title}{o.status === "DRAFT" ? <span className="text-slate-500"> (draft)</span> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
