import "server-only";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { collectMediaIds, collectReferences, objectSchema, withDefaults } from "./fields";
import { reservedSlugs, slugPattern, typeDef, types, type TypeDef } from "./registry";
import type { AdminUser } from "./session";

/**
 * Content operations. Every function here assumes the caller has already
 * checked permissions (see actions.ts); they validate input, keep related
 * records consistent inside transactions, and record revisions and activity.
 */

export class UserError extends Error {}

/** Thrown when an entry changed since the editor loaded it. */
export class ConflictError extends UserError {
  constructor(
    public updatedBy: string | null,
    public updatedAt: Date,
    public currentVersion: number,
  ) {
    super("Someone else saved this item after you opened it.");
  }
}

type Tx = Prisma.TransactionClient;
const json = (v: unknown) => v as Prisma.InputJsonValue;

export function singletonSlug() {
  return "main";
}

// ── Validation ──────────────────────────────────────────────────────────────

export function validateData(def: TypeDef, data: unknown, strict: boolean): Record<string, unknown> {
  const result = objectSchema(def.fields, strict).safeParse(withDefaults(def.fields, data));
  if (!result.success) {
    const first = result.error.issues[0];
    const where = first.path.join(" › ");
    throw new UserError(`${where ? `${where}: ` : ""}${first.message}`);
  }
  return result.data as Record<string, unknown>;
}

export async function checkSlug(tx: Tx | typeof db, def: TypeDef, slug: string, exceptId?: string) {
  if (!def.slugged) return;
  if (!slugPattern.test(slug) || slug.length > 120) {
    throw new UserError("The URL slug may only use lowercase letters, numbers and hyphens (and / for sub-pages).");
  }
  if (def.type === "page" && reservedSlugs.includes(slug.split("/")[0])) {
    throw new UserError(`“${slug}” is reserved by the website. Choose another URL.`);
  }
  const clash = await tx.entry.findFirst({
    where: { type: def.type, slug, deletedAt: null, ...(exceptId ? { id: { not: exceptId } } : {}) },
    select: { id: true },
  });
  if (clash) throw new UserError(`Another ${def.singular.toLowerCase()} already uses the URL “${slug}”.`);
}

// ── Bookkeeping ─────────────────────────────────────────────────────────────

export async function logActivity(
  tx: Tx | typeof db,
  user: AdminUser | null,
  action: string,
  entityType: string,
  entityId: string | null,
  summary: string,
) {
  await tx.activityLog.create({
    data: { userId: user?.id, userEmail: user?.email, action, entityType, entityId, summary },
  });
}

async function syncMediaUsage(tx: Tx, entryId: string, def: TypeDef, draft: unknown, published: unknown) {
  const ids = collectMediaIds(def.fields, draft);
  collectMediaIds(def.fields, published, ids);
  await tx.mediaUsage.deleteMany({ where: { entryId } });
  if (ids.size) {
    const existing = await tx.media.findMany({ where: { id: { in: [...ids] } }, select: { id: true } });
    await tx.mediaUsage.createMany({ data: existing.map((m) => ({ mediaId: m.id, entryId })), skipDuplicates: true });
  }
}

export function entryTitle(def: TypeDef, data: unknown, slug: string): string {
  if (!def.titleField) return def.singular;
  const v = (data as Record<string, unknown> | null)?.[def.titleField];
  const text = typeof v === "string" ? v : v && typeof v === "object" ? (v as Record<string, string>).en : "";
  return text?.trim() || slug || "Untitled";
}

// ── Reads ───────────────────────────────────────────────────────────────────

export async function getEntry(id: string) {
  return db.entry.findUnique({ where: { id } });
}

export async function getSingleton(type: string) {
  return db.entry.findFirst({ where: { type, slug: singletonSlug(), deletedAt: null } });
}

/** Entries that reference `id` (e.g. excursions departing from a port), for delete warnings. */
export async function findDependents(id: string) {
  const all = await db.entry.findMany({ where: { deletedAt: null, id: { not: id } } });
  const out: { id: string; type: string; title: string }[] = [];
  for (const e of all) {
    const def = types.find((t) => t.type === e.type);
    if (!def) continue;
    const refs = collectReferences(def.fields, e.draft);
    collectReferences(def.fields, e.published, refs);
    if (refs.has(id)) out.push({ id: e.id, type: e.type, title: entryTitle(def, e.draft, e.slug) });
  }
  return out;
}

// ── Mutations ───────────────────────────────────────────────────────────────

export async function createEntry(user: AdminUser, type: string, slug: string, data: unknown) {
  const def = typeDef(type);
  const finalSlug = def.kind === "singleton" ? singletonSlug() : def.slugged ? slug.trim() : `${type}-${Date.now().toString(36)}`;
  const draft = validateData(def, data, false);
  return db.$transaction(async (tx) => {
    await checkSlug(tx, def, finalSlug);
    if (def.kind === "singleton") {
      const existing = await tx.entry.findFirst({ where: { type, deletedAt: null } });
      if (existing) throw new UserError(`${def.singular} already exists.`);
    }
    const last = def.ordered ? await tx.entry.findFirst({ where: { type, deletedAt: null }, orderBy: { sortOrder: "desc" } }) : null;
    const entry = await tx.entry.create({
      data: {
        type,
        slug: finalSlug,
        draft: json(draft),
        sortOrder: (last?.sortOrder ?? 0) + 1,
        createdById: user.id,
        updatedById: user.id,
      },
    });
    await tx.revision.create({ data: { entryId: entry.id, version: 1, data: json(draft), kind: "save", userId: user.id } });
    await syncMediaUsage(tx, entry.id, def, draft, null);
    await logActivity(tx, user, "create", type, entry.id, `Created ${def.singular.toLowerCase()} “${entryTitle(def, draft, finalSlug)}”`);
    return entry;
  });
}

async function lockForEdit(tx: Tx, id: string, expectedVersion: number) {
  const entry = await tx.entry.findUnique({ where: { id } });
  if (!entry || entry.deletedAt) throw new UserError("This item no longer exists. It may have been deleted.");
  if (entry.version !== expectedVersion) {
    const by = entry.updatedById ? await tx.user.findUnique({ where: { id: entry.updatedById }, select: { name: true, email: true } }) : null;
    throw new ConflictError(by ? `${by.name} (${by.email})` : null, entry.updatedAt, entry.version);
  }
  return entry;
}

export async function saveDraft(user: AdminUser, id: string, expectedVersion: number, data: unknown, slug?: string) {
  return db.$transaction(async (tx) => {
    const entry = await lockForEdit(tx, id, expectedVersion);
    const def = typeDef(entry.type);
    const draft = validateData(def, data, false);
    const newSlug = def.slugged && slug !== undefined ? slug.trim() : entry.slug;
    if (newSlug !== entry.slug) await checkSlug(tx, def, newSlug, entry.id);
    const version = entry.version + 1;
    const updated = await tx.entry.update({
      where: { id },
      data: { draft: json(draft), slug: newSlug, version, hasChanges: true, updatedById: user.id },
    });
    await tx.revision.create({ data: { entryId: id, version, data: json(draft), kind: "save", userId: user.id } });
    await syncMediaUsage(tx, id, def, draft, entry.published);
    await logActivity(tx, user, "save", entry.type, id, `Saved draft of “${entryTitle(def, draft, newSlug)}”`);
    return updated;
  });
}

/**
 * Publishes the current draft. If a routable entry's live URL changes, a
 * redirect from the old URL can be created in the same transaction.
 */
export async function publishEntry(user: AdminUser, id: string, expectedVersion: number, addRedirect = true) {
  return db.$transaction(async (tx) => {
    const entry = await lockForEdit(tx, id, expectedVersion);
    const def = typeDef(entry.type);
    const data = validateData(def, entry.draft, true);
    const version = entry.version + 1;
    const oldSlug = entry.publishedSlug;
    let redirected: string | null = null;
    if (addRedirect && def.path && oldSlug && oldSlug !== entry.slug) {
      const fromPath = def.path(oldSlug);
      const toPath = def.path(entry.slug);
      // Point any older redirects at the new address too, so there are no chains.
      await tx.redirect.updateMany({ where: { toPath: fromPath }, data: { toPath } });
      await tx.redirect.deleteMany({ where: { fromPath: toPath } });
      await tx.redirect.upsert({
        where: { fromPath },
        create: { fromPath, toPath, createdById: user.id },
        update: { toPath },
      });
      redirected = fromPath;
    }
    const updated = await tx.entry.update({
      where: { id },
      data: {
        draft: json(data),
        published: json(data),
        publishedSlug: entry.slug,
        status: "PUBLISHED",
        publishedAt: new Date(),
        hasChanges: false,
        version,
        updatedById: user.id,
      },
    });
    await tx.revision.create({ data: { entryId: id, version, data: json(data), kind: "publish", userId: user.id } });
    await syncMediaUsage(tx, id, def, data, data);
    await logActivity(
      tx,
      user,
      "publish",
      entry.type,
      id,
      `Published “${entryTitle(def, data, entry.slug)}”${redirected ? ` and redirected ${redirected}` : ""}`,
    );
    return updated;
  });
}

export async function unpublishEntry(user: AdminUser, id: string) {
  return db.$transaction(async (tx) => {
    const entry = await tx.entry.findUnique({ where: { id } });
    if (!entry || entry.deletedAt) throw new UserError("This item no longer exists.");
    const def = typeDef(entry.type);
    if (def.kind === "singleton") throw new UserError(`${def.singular} cannot be unpublished; edit it instead.`);
    await tx.entry.update({
      where: { id },
      data: { status: "DRAFT", published: Prisma.DbNull, publishedSlug: null, hasChanges: true, version: entry.version + 1, updatedById: user.id },
    });
    await syncMediaUsage(tx, id, def, entry.draft, null);
    await logActivity(tx, user, "unpublish", entry.type, id, `Unpublished “${entryTitle(def, entry.draft, entry.slug)}”`);
  });
}

export async function discardChanges(user: AdminUser, id: string, expectedVersion: number) {
  return db.$transaction(async (tx) => {
    const entry = await lockForEdit(tx, id, expectedVersion);
    if (!entry.published) throw new UserError("There is no published version to go back to.");
    const def = typeDef(entry.type);
    await tx.entry.update({
      where: { id },
      data: { draft: json(entry.published), slug: entry.publishedSlug ?? entry.slug, hasChanges: false, version: entry.version + 1, updatedById: user.id },
    });
    await syncMediaUsage(tx, id, def, entry.published, entry.published);
    await logActivity(tx, user, "discard", entry.type, id, `Discarded draft changes to “${entryTitle(def, entry.published, entry.slug)}”`);
  });
}

/** Moves entries to the trash. Live pages disappear immediately; nothing is lost until it is deleted permanently. */
export async function trashEntries(user: AdminUser, ids: string[]) {
  return db.$transaction(async (tx) => {
    const entries = await tx.entry.findMany({ where: { id: { in: ids }, deletedAt: null } });
    for (const entry of entries) {
      const def = typeDef(entry.type);
      if (def.kind === "singleton") throw new UserError(`${def.singular} cannot be deleted.`);
      await tx.entry.update({ where: { id: entry.id }, data: { deletedAt: new Date(), updatedById: user.id, version: entry.version + 1 } });
      await logActivity(tx, user, "trash", entry.type, entry.id, `Moved “${entryTitle(def, entry.draft, entry.slug)}” to the trash`);
    }
    return entries.length;
  });
}

export async function restoreEntries(user: AdminUser, ids: string[]) {
  return db.$transaction(async (tx) => {
    const entries = await tx.entry.findMany({ where: { id: { in: ids }, deletedAt: { not: null } } });
    for (const entry of entries) {
      const def = typeDef(entry.type);
      const clash = def.slugged
        ? await tx.entry.findFirst({ where: { type: entry.type, slug: entry.slug, deletedAt: null }, select: { id: true } })
        : null;
      if (clash) throw new UserError(`Cannot restore “${entry.slug}”: another ${def.singular.toLowerCase()} now uses that URL. Rename one of them first.`);
      await tx.entry.update({ where: { id: entry.id }, data: { deletedAt: null, updatedById: user.id, version: entry.version + 1 } });
      await logActivity(tx, user, "restore", entry.type, entry.id, `Restored “${entryTitle(def, entry.draft, entry.slug)}” from the trash`);
    }
    return entries.length;
  });
}

/** Permanently deletes entries that are already in the trash. */
export async function purgeEntries(user: AdminUser, ids: string[]) {
  return db.$transaction(async (tx) => {
    const entries = await tx.entry.findMany({ where: { id: { in: ids }, deletedAt: { not: null } } });
    for (const entry of entries) {
      const def = typeDef(entry.type);
      await tx.entry.delete({ where: { id: entry.id } });
      await logActivity(tx, user, "purge", entry.type, entry.id, `Permanently deleted “${entryTitle(def, entry.draft, entry.slug)}”`);
    }
    return entries.length;
  });
}

export async function duplicateEntry(user: AdminUser, id: string) {
  const entry = await db.entry.findUnique({ where: { id } });
  if (!entry || entry.deletedAt) throw new UserError("This item no longer exists.");
  const def = typeDef(entry.type);
  if (def.kind === "singleton") throw new UserError(`${def.singular} cannot be duplicated.`);
  let slug = entry.slug;
  if (def.slugged) {
    let n = 1;
    do {
      slug = `${entry.slug}-copy${n > 1 ? `-${n}` : ""}`;
      n++;
    } while (await db.entry.findFirst({ where: { type: entry.type, slug, deletedAt: null }, select: { id: true } }));
  }
  const draft = structuredClone(entry.draft as Record<string, unknown>);
  const titleValue = def.titleField ? draft[def.titleField] : undefined;
  if (titleValue && typeof titleValue === "object") {
    const t = titleValue as Record<string, string>;
    draft[def.titleField] = { ...t, en: `${t.en} (copy)` };
  }
  return createEntry(user, entry.type, slug, draft);
}

export async function reorderEntries(user: AdminUser, type: string, ids: string[]) {
  const def = typeDef(type);
  if (!def.ordered) throw new UserError(`${def.label} are not ordered by hand.`);
  await db.$transaction(async (tx) => {
    for (const [index, id] of ids.entries()) {
      await tx.entry.updateMany({ where: { id, type }, data: { sortOrder: index + 1 } });
    }
    await logActivity(tx, user, "reorder", type, null, `Reordered ${def.label.toLowerCase()}`);
  });
}

export async function restoreRevision(user: AdminUser, id: string, revisionId: string, expectedVersion: number) {
  return db.$transaction(async (tx) => {
    const entry = await lockForEdit(tx, id, expectedVersion);
    const revision = await tx.revision.findFirst({ where: { id: revisionId, entryId: id } });
    if (!revision) throw new UserError("That revision no longer exists.");
    const def = typeDef(entry.type);
    const draft = validateData(def, revision.data, false);
    const version = entry.version + 1;
    await tx.entry.update({ where: { id }, data: { draft: json(draft), version, hasChanges: true, updatedById: user.id } });
    await tx.revision.create({ data: { entryId: id, version, data: json(draft), kind: "restore", userId: user.id } });
    await syncMediaUsage(tx, id, def, draft, entry.published);
    await logActivity(
      tx,
      user,
      "restore-revision",
      entry.type,
      id,
      `Restored version ${revision.version} of “${entryTitle(def, draft, entry.slug)}” as a draft`,
    );
  });
}
