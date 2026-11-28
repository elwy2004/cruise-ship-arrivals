import { db } from "@/lib/db";
import { session } from "./setup";
import type { Role } from "@/cms/roles";

export async function resetDatabase() {
  await db.$executeRawUnsafe(
    `TRUNCATE "Entry", "Revision", "Media", "MediaUsage", "Redirect", "ActivityLog", "session", "account", "user", "verification", "rateLimit", "PaymentLink" CASCADE`,
  );
}

export async function makeUser(role: Role, email = `${role.toLowerCase()}@test.local`) {
  return db.user.create({ data: { id: crypto.randomUUID(), name: role, email, role } });
}

export function signInAs(user: { id: string } | null) {
  session.userId = user?.id ?? null;
}
