import { createHash, randomBytes } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { PrismaClient } from "@/generated/prisma/client";

/**
 * One-time links that let a person choose their own password in the browser,
 * so nobody else ever sees or types it. Only a SHA-256 hash of the token is
 * stored; the link works once and expires. Used by `npm run admin:create -- --link`.
 */

const PREFIX = "admin-setup:";
export const SETUP_LINK_HOURS = 24;

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

/** Replaces any earlier link for this user and returns the new token (hex, so chat apps and terminals never cut the link short). */
export async function createSetupToken(db: PrismaClient, userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await db.$transaction([
    db.verification.deleteMany({ where: { identifier: PREFIX + userId } }),
    db.verification.create({
      data: { id: crypto.randomUUID(), identifier: PREFIX + userId, value: digest(token), expiresAt: new Date(Date.now() + SETUP_LINK_HOURS * 3600_000) },
    }),
  ]);
  return token;
}

/** Sets the password if the token is valid and unused; returns the user's email, or null. */
export async function redeemSetupToken(db: PrismaClient, token: string, password: string): Promise<string | null> {
  if (!token || token.length > 100) return null;
  const hash = await hashPassword(password);
  return db.$transaction(async (tx) => {
    const row = await tx.verification.findFirst({ where: { identifier: { startsWith: PREFIX }, value: digest(token) } });
    if (!row) return null;
    // Deleting first makes the link single-use even if it is submitted twice at once.
    const { count } = await tx.verification.deleteMany({ where: { id: row.id } });
    if (count !== 1 || row.expiresAt < new Date()) return null;
    const user = await tx.user.findUnique({ where: { id: row.identifier.slice(PREFIX.length) } });
    if (!user || user.disabled) return null;
    await tx.account.deleteMany({ where: { userId: user.id, providerId: "credential" } });
    await tx.account.create({ data: { id: crypto.randomUUID(), accountId: user.id, providerId: "credential", userId: user.id, password: hash } });
    await tx.session.deleteMany({ where: { userId: user.id } });
    await tx.activityLog.create({ data: { action: "change-password", entityType: "user", entityId: user.id, summary: `${user.email} set their password with a one-time setup link` } });
    return user.email;
  });
}
