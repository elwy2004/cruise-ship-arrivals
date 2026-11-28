import { z } from "zod";
import { locales, type Locale } from "@/i18n/config";

/**
 * Field definitions.
 *
 * Every content type is described by a list of fields. The same definition
 * drives: server-side validation (`schemaFor`), the admin form, resolving a
 * stored entry into the plain shape the public site renders (`resolve`), and
 * finding which media an entry uses (`collectMediaIds`).
 *
 * Storage rule: a field with `localized: true` stores `{ en, it, es }` of its
 * value; every other field stores the value directly.
 */

export type Option = { value: string; label: string };

type Base = { name: string; label: string; help?: string; localized?: boolean; required?: boolean };

export type Field =
  | (Base & { kind: "text"; max?: number; multiline?: boolean; placeholder?: string })
  | (Base & { kind: "richtext" })
  | (Base & { kind: "number"; min?: number; max?: number; step?: number })
  | (Base & { kind: "boolean" })
  | (Base & { kind: "select"; options: Option[] })
  | (Base & { kind: "multiselect"; options: Option[] })
  | (Base & { kind: "media" })
  | (Base & { kind: "mediaList" })
  | (Base & { kind: "stringList"; max?: number })
  | (Base & { kind: "list"; fields: Field[]; itemLabel?: string; max?: number })
  | (Base & { kind: "group"; fields: Field[] })
  | (Base & { kind: "reference"; refType: string })
  | (Base & { kind: "referenceList"; refType: string })
  | (Base & { kind: "link"; placeholder?: string })
  | (Base & { kind: "color" })
  | (Base & { kind: "sections" });

// ── Rich text ───────────────────────────────────────────────────────────────

/**
 * Rich text is stored as structured blocks, never HTML. Inline text supports
 * [label](/path) or [label](https://…) links and **bold**, rendered by
 * RichText with React (no dangerouslySetInnerHTML).
 */
export const blockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), text: z.string().max(4000) }),
  z.object({ type: z.literal("h2"), text: z.string().max(300) }),
  z.object({ type: z.literal("h3"), text: z.string().max(300) }),
  z.object({ type: z.literal("ul"), items: z.array(z.string().max(1000)).max(50) }),
  z.object({ type: z.literal("ol"), items: z.array(z.string().max(1000)).max(50) }),
  z.object({ type: z.literal("tip"), text: z.string().max(2000) }),
  z.object({ type: z.literal("quote"), text: z.string().max(2000) }),
]);
export type Block = z.infer<typeof blockSchema>;

// ── Validation ──────────────────────────────────────────────────────────────

/** Site paths, page anchors, mailto/tel, or https URLs. Never javascript: or data:. */
export const hrefSchema = z
  .string()
  .max(500)
  .refine((v) => v === "" || /^(\/(?!\/)[^\s]*|#[\w-]*|https:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d\s()-]+)$/.test(v), {
    message: "Use a site path like /ports, an https:// address, mailto: or tel:",
  });

const colorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #c8312b");
const idSchema = z.string().max(100);

export type SectionDef = { type: string; label: string; description: string; fields: Field[] };

/** Section definitions are registered by the registry to avoid a circular import. */
let sectionDefs: SectionDef[] = [];
export function registerSections(defs: SectionDef[]) {
  sectionDefs = defs;
}
export function getSectionDefs() {
  return sectionDefs;
}

function valueSchema(field: Field, strict: boolean): z.ZodType {
  switch (field.kind) {
    case "text": {
      let s = z.string().max(field.max ?? (field.multiline ? 5000 : 300));
      if (strict && field.required) s = s.min(1, `${field.label} is required`);
      return s;
    }
    case "richtext":
      return z.array(blockSchema).max(200);
    case "number": {
      let s = z.number({ error: `${field.label} must be a number` });
      if (field.min !== undefined) s = s.min(field.min);
      if (field.max !== undefined) s = s.max(field.max);
      return field.required ? s : s.nullable();
    }
    case "boolean":
      return z.boolean();
    case "select": {
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      const s = z.enum(values);
      return field.required ? s : z.union([s, z.literal("")]);
    }
    case "multiselect": {
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      return z.array(z.enum(values)).max(50);
    }
    case "media":
      return field.required && strict ? idSchema.min(1, `${field.label} is required`) : idSchema;
    case "mediaList":
      return z.array(idSchema).max(60);
    case "stringList":
      return z.array(z.string().max(field.max ?? 1000)).max(60);
    case "list":
      return z.array(objectSchema(field.fields, strict)).max(field.max ?? 100);
    case "group":
      return objectSchema(field.fields, strict);
    case "reference":
      return field.required && strict ? idSchema.min(1, `${field.label} is required`) : idSchema;
    case "referenceList":
      return z.array(idSchema).max(60);
    case "link":
      return hrefSchema;
    case "color":
      return colorSchema;
    case "sections":
      return z
        .array(
          z
            .object({ id: z.string().max(50), type: z.string(), hidden: z.boolean(), data: z.record(z.string(), z.unknown()) })
            .superRefine((section, ctx) => {
              const def = sectionDefs.find((d) => d.type === section.type);
              if (!def) {
                ctx.addIssue({ code: "custom", message: `Unknown section type "${section.type}"` });
                return;
              }
              const result = objectSchema(def.fields, strict).safeParse(section.data);
              if (!result.success) {
                for (const issue of result.error.issues) ctx.addIssue({ ...issue, path: ["data", ...issue.path] } as never);
              }
            }),
        )
        .max(60);
  }
}

function fieldSchema(field: Field, strict: boolean): z.ZodType {
  const value = valueSchema(field, strict);
  if (!field.localized) return value;
  // English is required when the field is required; Italian and Spanish fall back to English.
  const relaxed = valueSchema({ ...field, required: false } as Field, strict);
  return z.object({ en: value, it: relaxed, es: relaxed });
}

export function objectSchema(fields: Field[], strict = true): z.ZodObject {
  return z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f, strict)])));
}

// ── Empty values ────────────────────────────────────────────────────────────

function emptyValue(field: Field): unknown {
  switch (field.kind) {
    case "text":
    case "media":
    case "reference":
    case "link":
      return "";
    case "select":
      return field.required ? field.options[0]?.value ?? "" : "";
    case "color":
      return "#000000";
    case "number":
      return field.required ? field.min ?? 0 : null;
    case "boolean":
      return false;
    case "group":
      return emptyObject(field.fields);
    default:
      return [];
  }
}

export function emptyFieldValue(field: Field): unknown {
  if (!field.localized) return emptyValue(field);
  return Object.fromEntries(locales.map((l) => [l, emptyValue(field)]));
}

export function emptyObject(fields: Field[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => [f.name, emptyFieldValue(f)]));
}

/** Fills in fields added to a type after an entry was saved, so forms never meet undefined. */
export function withDefaults(fields: Field[], data: unknown): Record<string, unknown> {
  const source = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = source[f.name];
    if (v === undefined || v === null) {
      out[f.name] = f.kind === "number" && v === null ? null : emptyFieldValue(f);
    } else if (f.kind === "group" && !f.localized) {
      out[f.name] = withDefaults(f.fields, v);
    } else if (f.kind === "list" && Array.isArray(v)) {
      out[f.name] = v.map((item) => withDefaults(f.fields, item));
    } else if (f.localized && typeof v === "object" && !Array.isArray(v)) {
      const lv = v as Record<string, unknown>;
      out[f.name] = Object.fromEntries(locales.map((l) => [l, lv[l] ?? emptyValue(f)]));
    } else {
      out[f.name] = v;
    }
  }
  return out;
}

// ── Resolving for the public site ───────────────────────────────────────────

function isEmpty(v: unknown): boolean {
  return v === "" || v === null || v === undefined || (Array.isArray(v) && v.length === 0);
}

function resolveValue(field: Field, value: unknown, locale: Locale): unknown {
  switch (field.kind) {
    case "list":
      return Array.isArray(value) ? value.map((item) => resolve(field.fields, item, locale)) : [];
    case "group":
      return resolve(field.fields, value, locale);
    case "sections":
      return Array.isArray(value)
        ? (value as { id: string; type: string; hidden: boolean; data: unknown }[])
            .filter((s) => !s.hidden)
            .map((s) => {
              const def = sectionDefs.find((d) => d.type === s.type);
              return { id: s.id, type: s.type, data: def ? resolve(def.fields, s.data, locale) : {} };
            })
        : [];
    default:
      return value;
  }
}

/** Turns stored data into the plain, single-language object the public site renders. */
export function resolve(fields: Field[], data: unknown, locale: Locale): Record<string, unknown> {
  const source = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    let v = source[f.name];
    if (f.localized && v && typeof v === "object" && !Array.isArray(v)) {
      const lv = v as Record<string, unknown>;
      v = isEmpty(lv[locale]) ? lv.en : lv[locale];
    }
    out[f.name] = resolveValue(f, v ?? emptyValue(f), locale);
  }
  return out;
}

// ── Media references ────────────────────────────────────────────────────────

/** Every media id an entry uses, for usage tracking and delete warnings. */
export function collectMediaIds(fields: Field[], data: unknown, into = new Set<string>()): Set<string> {
  const source = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  for (const f of fields) {
    const raw = source[f.name];
    const values = f.localized && raw && typeof raw === "object" && !Array.isArray(raw) ? Object.values(raw) : [raw];
    for (const v of values) {
      if (f.kind === "media" && typeof v === "string" && v) into.add(v);
      else if (f.kind === "mediaList" && Array.isArray(v)) v.forEach((id) => typeof id === "string" && id && into.add(id));
      else if (f.kind === "list" && Array.isArray(v)) v.forEach((item) => collectMediaIds(f.fields, item, into));
      else if (f.kind === "group") collectMediaIds(f.fields, v, into);
      else if (f.kind === "sections" && Array.isArray(v)) {
        for (const s of v as { type: string; data: unknown }[]) {
          const def = sectionDefs.find((d) => d.type === s.type);
          if (def) collectMediaIds(def.fields, s.data, into);
        }
      }
    }
  }
  return into;
}

/** Every referenced entry id (e.g. an excursion's port), for dependency warnings. */
export function collectReferences(fields: Field[], data: unknown, into = new Set<string>()): Set<string> {
  const source = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  for (const f of fields) {
    const v = source[f.name];
    if (f.kind === "reference" && typeof v === "string" && v) into.add(v);
    else if (f.kind === "referenceList" && Array.isArray(v)) v.forEach((id) => typeof id === "string" && into.add(id));
    else if (f.kind === "list" && Array.isArray(v)) v.forEach((item) => collectReferences(f.fields, item, into));
    else if (f.kind === "group") collectReferences(f.fields, v, into);
    else if (f.kind === "sections" && Array.isArray(v)) {
      for (const s of v as { type: string; data: unknown }[]) {
        const def = sectionDefs.find((d) => d.type === s.type);
        if (def) collectReferences(def.fields, s.data, into);
      }
    }
  }
  return into;
}

/** Fields still missing in Italian or Spanish (for the "needs translation" hint). */
export function missingTranslations(fields: Field[], data: unknown): Locale[] {
  const source = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const missing = new Set<Locale>();
  for (const f of fields) {
    if (!f.localized) continue;
    const v = source[f.name] as Record<string, unknown> | undefined;
    if (!v || isEmpty(v.en)) continue;
    for (const l of locales) if (l !== "en" && isEmpty(v[l])) missing.add(l);
  }
  return [...missing];
}
