import { NextResponse } from "next/server";
import { handlePaymobCallback } from "@/lib/payments";

/**
 * Paymob's "transaction processed" callback. The signature (hmac query
 * parameter) is checked before anything is read; unsigned requests are
 * refused. Verified callbacks always get 200 so Paymob stops retrying.
 */
export async function POST(request: Request) {
  const hmac = new URL(request.url).searchParams.get("hmac");
  const body = await request.json().catch(() => null);
  const result = await handlePaymobCallback(body, hmac);
  if (result === "invalid") return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, result });
}
