"use server";

import { db } from "@/lib/db";
import { redeemSetupToken } from "@/cms/setup-link";

export async function completeSetupAction(token: string, password: string): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    return { ok: false, error: "Passwords need 12 to 128 characters." };
  }
  const email = await redeemSetupToken(db, String(token ?? ""), password);
  if (!email) return { ok: false, error: "This link is not valid any more. It may have been used already or expired; ask for a new one." };
  return { ok: true, email };
}
