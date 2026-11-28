import "server-only";
import { db } from "@/lib/db";
import { types } from "./registry";
import { entryTitle } from "./service";
import type { Field } from "./fields";

/** Data every editor needs: the media library (for pickers) and options for reference fields. */

export type MediaOption = { id: string; url: string; filename: string; alt: string; mimeType: string; width: number | null; height: number | null };
export type RefOptions = Record<string, { id: string; title: string; status: string }[]>;

export async function mediaOptions(): Promise<MediaOption[]> {
  const rows = await db.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
  return rows.map((m) => ({
    id: m.id,
    url: m.url,
    filename: m.filename,
    alt: ((m.alt ?? {}) as Record<string, string>).en ?? "",
    mimeType: m.mimeType,
    width: m.width,
    height: m.height,
  }));
}

function refTypes(fields: Field[], into = new Set<string>()): Set<string> {
  for (const f of fields) {
    if (f.kind === "reference" || f.kind === "referenceList") into.add(f.refType);
    if (f.kind === "list" || f.kind === "group") refTypes(f.fields, into);
  }
  return into;
}

export async function referenceOptions(fields: Field[], includeSections = false): Promise<RefOptions> {
  const needed = refTypes(fields);
  if (includeSections) needed.add("excursion");
  const out: RefOptions = {};
  for (const type of needed) {
    const def = types.find((t) => t.type === type)!;
    const rows = await db.entry.findMany({ where: { type, deletedAt: null }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
    out[type] = rows.map((e) => ({ id: e.id, title: entryTitle(def, e.draft, e.slug), status: e.status }));
  }
  return out;
}
