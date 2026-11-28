import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { atLeast, isRole, type Role } from "./roles";

export type AdminUser = { id: string; name: string; email: string; role: Role };

export class ForbiddenError extends Error {
  constructor(message = "You do not have permission to do this.") {
    super(message);
  }
}

/** The signed-in admin, re-read from the database on every call so role changes and disabling apply immediately. */
export async function getAdminUser(): Promise<AdminUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, disabled: true },
  });
  if (!user || user.disabled || !isRole(user.role)) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/** For admin pages: sends signed-out visitors to the login page and blocks insufficient roles. */
export async function requirePage(min: Role = "VIEWER"): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  if (!atLeast(user.role, min)) redirect("/admin?denied=1");
  return user;
}

/** For server actions and API routes: throws when not allowed. */
export async function requireRole(min: Role): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) throw new ForbiddenError("Your session has ended. Please sign in again.");
  if (!atLeast(user.role, min)) throw new ForbiddenError();
  return user;
}
