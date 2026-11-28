"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { hashPassword } from "better-auth/crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CMS_TAG } from "@/cms/public";
import { isType, typeDef } from "@/cms/registry";
import { isRole, type Role } from "@/cms/roles";
import { ForbiddenError, requireRole, type AdminUser } from "@/cms/session";
import { hrefSchema } from "@/cms/fields";
import * as service from "@/cms/service";
import { mediaUsage, purgeMedia, replaceMedia, uploadMedia } from "@/cms/media";
import * as payments from "@/lib/payments";

/**
 * Admin server actions. Every action checks the signed-in user's role on the
 * server before doing anything, validates its input, and refreshes the
 * public site's cache when the live site may have changed.
 */

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; conflict?: { updatedBy: string | null; updatedAt: string; currentVersion: number } };

async function run<T>(min: Role, fn: (user: AdminUser) => Promise<T>, message?: string): Promise<ActionResult<T>> {
  try {
    const user = await requireRole(min);
    const data = await fn(user);
    return { ok: true, data, message };
  } catch (e) {
    if (e instanceof service.ConflictError) {
      return { ok: false, error: e.message, conflict: { updatedBy: e.updatedBy, updatedAt: e.updatedAt.toISOString(), currentVersion: e.currentVersion } };
    }
    if (e instanceof service.UserError || e instanceof ForbiddenError) return { ok: false, error: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Invalid input." };
    console.error(e);
    return { ok: false, error: "Something went wrong on the server. Nothing was changed; please try again." };
  }
}

/** The public site shows published content only; refresh it after anything that may change it. */
function refreshSite() {
  updateTag(CMS_TAG);
  // Also mark every prerendered page for regeneration, so pages other than the
  // one being edited never serve a stale copy after publishing.
  revalidatePath("/", "layout");
}

const id = z.string().min(1).max(100);
const ids = z.array(id).min(1).max(200);
const version = z.number().int().positive();

/** Site settings control indexing and branding, so only Super Admins may change them. */
function minRoleForType(type: string): Role {
  return type === "settings" ? "SUPER_ADMIN" : "EDITOR";
}

async function entryType(entryId: string) {
  const entry = await db.entry.findUnique({ where: { id: entryId }, select: { type: true } });
  if (!entry) throw new service.UserError("This item no longer exists.");
  return entry.type;
}

// ── Content ─────────────────────────────────────────────────────────────────

export async function createEntryAction(type: string, slug: string, data: unknown) {
  if (!isType(type)) return { ok: false, error: "Unknown content type." } as ActionResult;
  return run(minRoleForType(type), async (user) => {
    const entry = await service.createEntry(user, type, slug, data);
    return { id: entry.id };
  }, `${typeDef(type).singular} created as a draft.`);
}

export async function saveDraftAction(entryId: string, expectedVersion: number, data: unknown, slug?: string) {
  return run("EDITOR", async (user) => {
    id.parse(entryId);
    version.parse(expectedVersion);
    if (minRoleForType(await entryType(entryId)) === "SUPER_ADMIN") await requireRole("SUPER_ADMIN");
    const entry = await service.saveDraft(user, entryId, expectedVersion, data, slug);
    return { version: entry.version };
  }, "Draft saved. The live site has not changed.");
}

export async function publishAction(entryId: string, expectedVersion: number, data: unknown, slug: string | undefined, addRedirect: boolean) {
  return run("EDITOR", async (user) => {
    id.parse(entryId);
    if (minRoleForType(await entryType(entryId)) === "SUPER_ADMIN") await requireRole("SUPER_ADMIN");
    // Save the current form first, then publish that exact version.
    const saved = await service.saveDraft(user, entryId, expectedVersion, data, slug);
    const entry = await service.publishEntry(user, entryId, saved.version, addRedirect);
    refreshSite();
    return { version: entry.version };
  }, "Published. The live site now shows these changes.");
}

export async function unpublishAction(entryId: string) {
  return run("EDITOR", async (user) => {
    await service.unpublishEntry(user, id.parse(entryId));
    refreshSite();
  }, "Unpublished. It is no longer visible on the website.");
}

export async function discardChangesAction(entryId: string, expectedVersion: number) {
  return run("EDITOR", async (user) => {
    await service.discardChanges(user, id.parse(entryId), version.parse(expectedVersion));
  }, "Draft changes discarded.");
}

export async function bulkAction(kind: "publish" | "unpublish" | "trash" | "restore" | "purge", entryIds: string[]) {
  return run("EDITOR", async (user) => {
    const list = ids.parse(entryIds);
    let count = 0;
    if (kind === "publish") {
      for (const entryId of list) {
        const entry = await db.entry.findUnique({ where: { id: entryId } });
        if (!entry || entry.deletedAt) continue;
        await service.publishEntry(user, entryId, entry.version, true);
        count++;
      }
    } else if (kind === "unpublish") {
      for (const entryId of list) {
        await service.unpublishEntry(user, entryId);
        count++;
      }
    } else if (kind === "trash") count = await service.trashEntries(user, list);
    else if (kind === "restore") count = await service.restoreEntries(user, list);
    else if (kind === "purge") count = await service.purgeEntries(user, list);
    refreshSite();
    return { count };
  });
}

export async function dependentsAction(entryId: string) {
  return run("VIEWER", async () => service.findDependents(id.parse(entryId)));
}

export async function duplicateAction(entryId: string) {
  return run("EDITOR", async (user) => {
    const entry = await service.duplicateEntry(user, id.parse(entryId));
    return { id: entry.id };
  }, "Duplicated as a new draft.");
}

export async function reorderAction(type: string, entryIds: string[]) {
  return run("EDITOR", async (user) => {
    await service.reorderEntries(user, type, ids.parse(entryIds));
    refreshSite();
  }, "Order saved.");
}

export async function restoreRevisionAction(entryId: string, revisionId: string, expectedVersion: number) {
  return run("EDITOR", async (user) => {
    await service.restoreRevision(user, id.parse(entryId), id.parse(revisionId), version.parse(expectedVersion));
  }, "That version is now the draft. Publish it to make it live.");
}

export async function refreshSiteAction() {
  return run("EDITOR", async (user) => {
    refreshSite();
    await service.logActivity(db, user, "refresh", "system", null, "Refreshed the public site cache");
  }, "The public site will show the latest published content.");
}

// ── Media ───────────────────────────────────────────────────────────────────

export async function uploadMediaAction(form: FormData) {
  return run("EDITOR", async (user) => {
    const file = form.get("file");
    if (!(file instanceof File)) throw new service.UserError("Choose a file to upload.");
    const alt = z.string().max(300).parse(form.get("alt") ?? "");
    const media = await uploadMedia(user, file, alt);
    return { id: media.id };
  }, "Uploaded.");
}

export async function replaceMediaAction(mediaId: string, form: FormData) {
  return run("EDITOR", async (user) => {
    const file = form.get("file");
    if (!(file instanceof File)) throw new service.UserError("Choose a file to upload.");
    await replaceMedia(user, id.parse(mediaId), file);
    refreshSite();
  }, "File replaced everywhere it is used.");
}

const localized = z.object({ en: z.string().max(400), it: z.string().max(400), es: z.string().max(400) });
const mediaDetails = z.object({
  alt: localized,
  caption: localized,
  photographer: z.string().max(120),
  sourceUrl: z.union([z.literal(""), z.url().refine((u) => u.startsWith("https://"), "Use an https:// address")]),
  license: z.enum(["Owned", "Licensed", "Unsplash License"]),
  position: z.string().regex(/^(\d{1,3}% \d{1,3}%)?$/, "Use a position like 50% 40%"),
});

export async function updateMediaAction(mediaId: string, details: unknown) {
  return run("EDITOR", async (user) => {
    const d = mediaDetails.parse(details);
    const m = await db.media.update({
      where: { id: id.parse(mediaId) },
      data: { ...d, sourceUrl: d.sourceUrl || null, position: d.position || null },
    });
    await service.logActivity(db, user, "update", "media", m.id, `Edited details of “${m.filename}”`);
    refreshSite();
  }, "Saved.");
}

export async function mediaUsageAction(mediaId: string) {
  return run("VIEWER", async () => {
    const entries = await mediaUsage(id.parse(mediaId));
    return entries.map((e) => ({ id: e.id, type: e.type, title: service.entryTitle(typeDef(e.type), e.draft, e.slug) }));
  });
}

export async function trashMediaAction(mediaIds: string[]) {
  return run("EDITOR", async (user) => {
    const list = ids.parse(mediaIds);
    for (const mid of list) {
      const m = await db.media.update({ where: { id: mid }, data: { deletedAt: new Date() } });
      await service.logActivity(db, user, "trash", "media", mid, `Moved “${m.filename}” to the trash`);
    }
    refreshSite();
    return { count: list.length };
  });
}

export async function restoreMediaAction(mediaIds: string[]) {
  return run("EDITOR", async (user) => {
    const list = ids.parse(mediaIds);
    for (const mid of list) {
      const m = await db.media.update({ where: { id: mid }, data: { deletedAt: null } });
      await service.logActivity(db, user, "restore", "media", mid, `Restored “${m.filename}” from the trash`);
    }
    refreshSite();
    return { count: list.length };
  });
}

export async function purgeMediaAction(mediaIds: string[]) {
  return run("EDITOR", async (user) => ({ count: await purgeMedia(user, ids.parse(mediaIds)) }));
}

// ── Redirects (Super Admin) ─────────────────────────────────────────────────

const pathSchema = z.string().regex(/^\/[^\s?#]*$/, "Use a site path starting with /, without a language prefix").max(300);

export async function saveRedirectAction(input: { id?: string; fromPath: string; toPath: string; permanent: boolean }) {
  return run("SUPER_ADMIN", async (user) => {
    const fromPath = pathSchema.parse(input.fromPath.trim());
    const toPath = hrefSchema.parse(input.toPath.trim());
    if (!toPath) throw new service.UserError("Enter where the old address should go.");
    if (fromPath === toPath) throw new service.UserError("A redirect cannot point to itself.");
    if (/^\/(it|es|en)(\/|$)/.test(fromPath)) throw new service.UserError("Enter the path without the language prefix; it applies to every language.");
    const clash = await db.redirect.findUnique({ where: { fromPath } });
    if (clash && clash.id !== input.id) throw new service.UserError(`There is already a redirect from ${fromPath}.`);
    const data = { fromPath, toPath, permanent: input.permanent };
    const r = input.id ? await db.redirect.update({ where: { id: input.id }, data }) : await db.redirect.create({ data: { ...data, createdById: user.id } });
    await service.logActivity(db, user, "save", "redirect", r.id, `Redirect ${fromPath} → ${toPath}`);
    refreshSite();
  }, "Redirect saved.");
}

export async function deleteRedirectAction(redirectId: string) {
  return run("SUPER_ADMIN", async (user) => {
    const r = await db.redirect.delete({ where: { id: id.parse(redirectId) } });
    await service.logActivity(db, user, "delete", "redirect", r.id, `Removed redirect ${r.fromPath} → ${r.toPath}`);
    refreshSite();
  }, "Redirect removed.");
}

// ── Users (Super Admin) ─────────────────────────────────────────────────────

const password = z.string().min(12, "Passwords need at least 12 characters.").max(128);

async function superAdminCount(exceptId?: string) {
  return db.user.count({ where: { role: "SUPER_ADMIN", disabled: false, ...(exceptId ? { id: { not: exceptId } } : {}) } });
}

export async function createUserAction(input: { name: string; email: string; role: string; password: string }) {
  return run("SUPER_ADMIN", async (user) => {
    const name = z.string().trim().min(2).max(100).parse(input.name);
    const email = z.email("Enter a valid email address.").parse(input.email.trim().toLowerCase());
    if (!isRole(input.role)) throw new service.UserError("Choose a role.");
    const hash = await hashPassword(password.parse(input.password));
    if (await db.user.findUnique({ where: { email } })) throw new service.UserError("A user with this email already exists.");
    const userId = crypto.randomUUID();
    await db.$transaction([
      db.user.create({ data: { id: userId, name, email, role: input.role, emailVerified: true } }),
      db.account.create({ data: { id: crypto.randomUUID(), accountId: userId, providerId: "credential", userId, password: hash } }),
    ]);
    await service.logActivity(db, user, "create", "user", userId, `Added ${email} as ${input.role}`);
  }, "User added. Share the password with them securely; they can change it after signing in.");
}

export async function updateUserAction(userId: string, input: { role: string; disabled: boolean }) {
  return run("SUPER_ADMIN", async (user) => {
    if (!isRole(input.role)) throw new service.UserError("Choose a role.");
    const target = await db.user.findUnique({ where: { id: id.parse(userId) } });
    if (!target) throw new service.UserError("This user no longer exists.");
    const losesSuper = target.role === "SUPER_ADMIN" && (input.role !== "SUPER_ADMIN" || input.disabled);
    if (losesSuper && (await superAdminCount(target.id)) === 0) {
      throw new service.UserError("There must always be at least one active Super Admin.");
    }
    await db.user.update({ where: { id: target.id }, data: { role: input.role, disabled: input.disabled } });
    if (input.disabled) await db.session.deleteMany({ where: { userId: target.id } });
    await service.logActivity(db, user, "update", "user", target.id, `${target.email}: ${input.role}${input.disabled ? ", disabled" : ""}`);
  }, "User updated.");
}

export async function resetPasswordAction(userId: string, newPassword: string) {
  return run("SUPER_ADMIN", async (user) => {
    const hash = await hashPassword(password.parse(newPassword));
    const target = await db.user.findUnique({ where: { id: id.parse(userId) } });
    if (!target) throw new service.UserError("This user no longer exists.");
    await db.account.updateMany({ where: { userId: target.id, providerId: "credential" }, data: { password: hash } });
    await db.session.deleteMany({ where: { userId: target.id } });
    await service.logActivity(db, user, "reset-password", "user", target.id, `Reset the password of ${target.email}`);
  }, "Password reset. They have been signed out everywhere.");
}

export async function deleteUserAction(userId: string) {
  return run("SUPER_ADMIN", async (user) => {
    const target = await db.user.findUnique({ where: { id: id.parse(userId) } });
    if (!target) throw new service.UserError("This user no longer exists.");
    if (target.id === user.id) throw new service.UserError("You cannot delete your own account.");
    if (target.role === "SUPER_ADMIN" && (await superAdminCount(target.id)) === 0) {
      throw new service.UserError("There must always be at least one active Super Admin.");
    }
    await db.user.delete({ where: { id: target.id } });
    await service.logActivity(db, user, "delete", "user", target.id, `Removed ${target.email}`);
  }, "User removed.");
}

// ── Own account ─────────────────────────────────────────────────────────────

export async function changeOwnPasswordAction(currentPassword: string, newPassword: string) {
  return run("VIEWER", async (user) => {
    try {
      await auth.api.changePassword({
        body: { currentPassword, newPassword: password.parse(newPassword), revokeOtherSessions: true },
        headers: await headers(),
      });
    } catch (e) {
      if (e instanceof z.ZodError) throw e;
      throw new service.UserError("The current password is not correct.");
    }
    await service.logActivity(db, user, "change-password", "user", user.id, "Changed their password");
  }, "Password changed. Other sessions were signed out.");
}

// ── Payment links (Editors and above) ───────────────────────────────────────

export async function createPaymentLinkAction(input: payments.PaymentLinkInput) {
  return run("EDITOR", async (user) => {
    const link = await payments.createPaymentLink(user, input);
    return { url: payments.paymentUrl(link.token) };
  }, "Payment link created. Copy it into your quote.");
}

export async function cancelPaymentLinkAction(linkId: string) {
  return run("EDITOR", async (user) => {
    id.parse(linkId);
    await payments.cancelPaymentLink(user, linkId);
  }, "Payment link cancelled. The guest can no longer pay with it.");
}
