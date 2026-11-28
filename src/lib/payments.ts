import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { site } from "@/content/site";
import { localizePath, type Locale } from "@/i18n/config";
import type { AdminUser } from "@/cms/session";
import { UserError, logActivity } from "@/cms/service";
import { emailOwner } from "./delivery";
import { formatAmount } from "./money";
import { createCheckout, paymobConfig, verifyTransaction, type PaymobTransaction } from "./paymob";

/**
 * Payment links: an admin quotes a price, creates a link for the full amount
 * or a deposit, and sends it to the guest, who pays by card on Paymob's page.
 * Only a callback signed by Paymob marks a link as paid.
 */

/** Currencies offered when Paymob is not connected yet (only to draft links). */
const FALLBACK_CURRENCIES = ["USD", "EUR", "EGP"];
const MAX_AMOUNT_CENTS = 100_000_000;
const DEFAULT_EXPIRY_DAYS = 14;

export function paymentsConnected(): boolean {
  return paymobConfig() !== null;
}

export function paymentCurrencies(): string[] {
  const config = paymobConfig();
  return config ? Object.keys(config.integrations) : FALLBACK_CURRENCIES;
}

export const paymentLinkInput = z.object({
  guestName: z.string().trim().min(2, "Enter the guest's name.").max(120),
  guestEmail: z.email("Enter a valid email address for the guest.").max(200),
  guestPhone: z.string().trim().max(40).regex(/^[+\d\s()-]*$/, "The phone number can only contain digits, spaces and + ( ) -.").optional().default(""),
  description: z.string().trim().min(3, "Say what the guest is paying for.").max(300),
  amount: z.number().positive("Enter an amount above zero.").max(MAX_AMOUNT_CENTS / 100),
  currency: z.string().regex(/^[A-Z]{3}$/),
  kind: z.enum(["full", "deposit"]),
  expiresInDays: z.number().int().min(1).max(90).default(DEFAULT_EXPIRY_DAYS),
});
export type PaymentLinkInput = z.input<typeof paymentLinkInput>;

export function paymentUrl(token: string, locale: Locale = "en"): string {
  return `${site.url}${localizePath(locale, `/pay/${token}`)}`;
}

export async function createPaymentLink(user: AdminUser, input: PaymentLinkInput) {
  const data = paymentLinkInput.parse(input);
  if (!paymentCurrencies().includes(data.currency)) throw new UserError(`Card payments in ${data.currency} are not set up.`);
  const amountCents = Math.round(data.amount * 100);
  const link = await db.paymentLink.create({
    data: {
      token: randomBytes(24).toString("hex"),
      guestName: data.guestName,
      guestEmail: data.guestEmail,
      guestPhone: data.guestPhone || null,
      description: data.description,
      amountCents,
      currency: data.currency,
      kind: data.kind,
      expiresAt: new Date(Date.now() + data.expiresInDays * 24 * 3600_000),
      createdById: user.id,
    },
  });
  await logActivity(db, user, "create", "payment", link.id, `Payment link ${formatAmount(amountCents, data.currency)} (${data.kind}) for ${data.guestName}`);
  return link;
}

export async function cancelPaymentLink(user: AdminUser, id: string) {
  const { count } = await db.paymentLink.updateMany({ where: { id, status: "OPEN" }, data: { status: "CANCELLED" } });
  if (count === 0) throw new UserError("Only unpaid links can be cancelled.");
  await logActivity(db, user, "cancel", "payment", id, "Payment link cancelled");
}

export type PayableState = "open" | "paid" | "cancelled" | "expired";

export function linkState(link: { status: string; expiresAt: Date }, now = new Date()): PayableState {
  if (link.status === "PAID") return "paid";
  if (link.status === "CANCELLED") return "cancelled";
  return link.expiresAt <= now ? "expired" : "open";
}

/** The public view of a link: only what the guest needs to see. */
export async function findPayable(token: string) {
  if (!/^[a-f0-9]{48}$/.test(token)) return null;
  const link = await db.paymentLink.findUnique({ where: { token } });
  if (!link) return null;
  return {
    guestName: link.guestName,
    description: link.description,
    amountCents: link.amountCents,
    currency: link.currency,
    kind: link.kind,
    state: linkState(link),
    expiresAt: link.expiresAt,
    paidAt: link.paidAt,
  };
}

/** Starts a card payment for an open link and returns the provider's checkout URL. */
export async function startCheckout(token: string, locale: Locale): Promise<string> {
  const config = paymobConfig();
  if (!config) throw new UserError("Online payment is not available yet.");
  if (!/^[a-f0-9]{48}$/.test(token)) throw new UserError("This payment link is not valid.");
  const link = await db.paymentLink.findUnique({ where: { token } });
  if (!link || linkState(link) !== "open") throw new UserError("This payment link can no longer be used.");
  return createCheckout(config, {
    amountCents: link.amountCents,
    currency: link.currency,
    description: link.description,
    guestName: link.guestName,
    guestEmail: link.guestEmail,
    guestPhone: link.guestPhone,
    // Unique per attempt, so a guest can try again after a declined card.
    reference: `${link.id}.${Date.now().toString(36)}`,
    notificationUrl: `${site.url}/api/payments/paymob`,
    redirectionUrl: `${paymentUrl(link.token, locale)}?returned=1`,
  });
}

export type CallbackResult = "invalid" | "ignored" | "paid" | "already-paid" | "mismatch";

/** Handles Paymob's "transaction processed" callback. Only a signed, successful, matching payment marks a link as paid. */
export async function handlePaymobCallback(body: unknown, hmac: string | null): Promise<CallbackResult> {
  const config = paymobConfig();
  const obj = (body as { obj?: PaymobTransaction } | null)?.obj;
  if (!config || !obj || !verifyTransaction(obj, hmac, config.hmacSecret)) return "invalid";

  const succeeded = obj.success === true && obj.pending === false && !obj.is_voided && !obj.is_refunded && !obj.error_occured;
  const linkId = String(obj.order?.merchant_order_id ?? "").split(".")[0];
  if (!succeeded || !linkId) return "ignored";

  const link = await db.paymentLink.findUnique({ where: { id: linkId } });
  if (!link) return "ignored";
  if (link.status === "PAID") return "already-paid";
  if (obj.amount_cents !== link.amountCents || obj.currency !== link.currency) {
    console.warn(`Paymob payment for link ${link.id} did not match: ${obj.currency} ${obj.amount_cents} (expected ${link.currency} ${link.amountCents}).`);
    return "mismatch";
  }

  // A guest who pays just after a link was cancelled or expired has still paid, so record it.
  const { count } = await db.paymentLink.updateMany({
    where: { id: link.id, status: { not: "PAID" } },
    data: { status: "PAID", paidAt: new Date(), providerOrderId: String(obj.order.id), providerTxnId: String(obj.id) },
  });
  if (count === 0) return "already-paid";

  const amount = formatAmount(link.amountCents, link.currency);
  await logActivity(db, null, "paid", "payment", link.id, `${link.guestName} paid ${amount} (${link.kind}) by card`);
  const sent = await emailOwner({
    subject: `Payment received: ${amount} from ${link.guestName}`,
    heading: "Payment received",
    replyTo: link.guestEmail,
    fields: {
      guest: link.guestName,
      email: link.guestEmail,
      phone: link.guestPhone ?? "-",
      for: link.description,
      amount,
      type: link.kind === "deposit" ? "Deposit" : "Full payment",
      paymobOrder: String(obj.order.id),
      paymobTransaction: String(obj.id),
    },
  });
  if (!sent) console.warn(`The "payment received" email for link ${link.id} was not sent; the payment is recorded in the admin.`);
  return "paid";
}
