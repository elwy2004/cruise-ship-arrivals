import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Paymob (https://paymob.com) card payments, through its Intention API and
 * hosted Unified Checkout. Card details are entered on Paymob's own page and
 * never reach this site.
 *
 * Configuration (all server-side; keys come from the Paymob dashboard):
 *   PAYMOB_SECRET_KEY    – "Secret key" (starts with egy_sk_…)
 *   PAYMOB_PUBLIC_KEY    – "Public key" (starts with egy_pk_…)
 *   PAYMOB_HMAC_SECRET   – "HMAC" secret, used to check callbacks really come from Paymob
 *   PAYMOB_INTEGRATIONS  – card integration id per currency, e.g. "USD:123456,EGP:654321"
 *   PAYMOB_API_BASE      – optional, defaults to https://accept.paymob.com
 *
 * Test-mode keys and test integration ids give a full test checkout with
 * Paymob's test cards; live keys take real payments. Nothing else changes.
 */

export type PaymobConfig = {
  secretKey: string;
  publicKey: string;
  hmacSecret: string;
  integrations: Record<string, number>;
  apiBase: string;
};

/** Parses "USD:123,EGP:456" into { USD: 123, EGP: 456 }; invalid parts are ignored. */
export function parseIntegrations(value: string | undefined): Record<string, number> {
  const pairs = (value ?? "")
    .split(",")
    .map((part) => part.split(":").map((s) => s.trim()))
    .filter(([currency, id]) => /^[A-Z]{3}$/.test(currency ?? "") && /^\d+$/.test(id ?? ""))
    .map(([currency, id]) => [currency, Number(id)] as const);
  return Object.fromEntries(pairs);
}

/** The Paymob settings, or null while payments are not connected. */
export function paymobConfig(): PaymobConfig | null {
  const { PAYMOB_SECRET_KEY, PAYMOB_PUBLIC_KEY, PAYMOB_HMAC_SECRET } = process.env;
  const integrations = parseIntegrations(process.env.PAYMOB_INTEGRATIONS);
  if (!PAYMOB_SECRET_KEY || !PAYMOB_PUBLIC_KEY || !PAYMOB_HMAC_SECRET || Object.keys(integrations).length === 0) return null;
  return {
    secretKey: PAYMOB_SECRET_KEY,
    publicKey: PAYMOB_PUBLIC_KEY,
    hmacSecret: PAYMOB_HMAC_SECRET,
    integrations,
    apiBase: (process.env.PAYMOB_API_BASE || "https://accept.paymob.com").replace(/\/$/, ""),
  };
}

export type IntentionInput = {
  amountCents: number;
  currency: string;
  description: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  /** Comes back in the callback as obj.order.merchant_order_id. */
  reference: string;
  notificationUrl: string;
  redirectionUrl: string;
};

const NOT_GIVEN = "NA";

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return { first: parts[0] || NOT_GIVEN, last: parts.slice(1).join(" ") || NOT_GIVEN };
}

/** Creates a Paymob payment intention and returns the hosted checkout URL to send the guest to. */
export async function createCheckout(config: PaymobConfig, input: IntentionInput): Promise<string> {
  const integrationId = config.integrations[input.currency];
  if (!integrationId) throw new Error(`No Paymob integration is set up for ${input.currency}.`);
  const name = splitName(input.guestName);
  const res = await fetch(`${config.apiBase}/v1/intention/`, {
    method: "POST",
    headers: { Authorization: `Token ${config.secretKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: input.amountCents,
      currency: input.currency,
      payment_methods: [integrationId],
      items: [{ name: input.description.slice(0, 50), amount: input.amountCents, description: input.description.slice(0, 255), quantity: 1 }],
      billing_data: {
        first_name: name.first,
        last_name: name.last,
        email: input.guestEmail,
        phone_number: input.guestPhone || NOT_GIVEN,
        country: NOT_GIVEN,
        city: NOT_GIVEN,
        street: NOT_GIVEN,
        building: NOT_GIVEN,
        floor: NOT_GIVEN,
        apartment: NOT_GIVEN,
      },
      special_reference: input.reference,
      notification_url: input.notificationUrl,
      redirection_url: input.redirectionUrl,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await res.json().catch(() => ({}))) as { client_secret?: string; detail?: string };
  if (!res.ok || !json.client_secret) {
    // Logged without guest details, so the reason can be read in the server logs.
    console.warn(`Paymob did not create the payment (HTTP ${res.status}): ${JSON.stringify(json).slice(0, 300)}`);
    throw new Error("The payment provider did not accept this payment.");
  }
  const params = new URLSearchParams({ publicKey: config.publicKey, clientSecret: json.client_secret });
  return `${config.apiBase}/unifiedcheckout/?${params}`;
}

/** The fields of a "transaction processed" callback that Paymob signs, in its fixed order. */
export type PaymobTransaction = {
  amount_cents: number;
  created_at: string;
  currency: string;
  error_occured: boolean;
  has_parent_transaction: boolean;
  id: number;
  integration_id: number;
  is_3d_secure: boolean;
  is_auth: boolean;
  is_capture: boolean;
  is_refunded: boolean;
  is_standalone_payment: boolean;
  is_voided: boolean;
  order: { id: number; merchant_order_id?: string | null };
  owner: number;
  pending: boolean;
  source_data?: { pan?: string; sub_type?: string; type?: string };
  success: boolean;
};

export function transactionSignature(obj: PaymobTransaction, hmacSecret: string): string {
  const source = obj.source_data ?? {};
  const signed = [
    obj.amount_cents, obj.created_at, obj.currency, obj.error_occured,
    obj.has_parent_transaction, obj.id, obj.integration_id, obj.is_3d_secure,
    obj.is_auth, obj.is_capture, obj.is_refunded, obj.is_standalone_payment,
    obj.is_voided, obj.order?.id, obj.owner, obj.pending,
    source.pan, source.sub_type, source.type, obj.success,
  ]
    .map((v) => (v === undefined || v === null ? "" : String(v)))
    .join("");
  return createHmac("sha512", hmacSecret).update(signed).digest("hex");
}

/** True only when the callback was signed with our HMAC secret. */
export function verifyTransaction(obj: PaymobTransaction, hmac: string | null, hmacSecret: string): boolean {
  if (!hmac || !obj || typeof obj !== "object") return false;
  const expected = Buffer.from(transactionSignature(obj, hmacSecret));
  const received = Buffer.from(hmac.toLowerCase());
  return expected.length === received.length && timingSafeEqual(expected, received);
}
