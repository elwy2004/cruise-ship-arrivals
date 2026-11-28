import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import * as actions from "@/app/admin/actions";
import { findPayable, handlePaymobCallback, startCheckout } from "@/lib/payments";
import { parseIntegrations, transactionSignature, type PaymobTransaction } from "@/lib/paymob";
import { makeUser, resetDatabase, signInAs } from "./helpers";

const HMAC = "test-hmac-secret";

function connectPaymob() {
  vi.stubEnv("PAYMOB_SECRET_KEY", "egy_sk_test_x");
  vi.stubEnv("PAYMOB_PUBLIC_KEY", "egy_pk_test_x");
  vi.stubEnv("PAYMOB_HMAC_SECRET", HMAC);
  vi.stubEnv("PAYMOB_INTEGRATIONS", "USD:111, EGP:222");
}

const linkInput = { guestName: "Maria Rossi", guestEmail: "maria@example.com", guestPhone: "+39 333 1234567", description: "Luxor day trip from Safaga, 2 guests", amount: 450.5, currency: "USD", kind: "deposit" as const, expiresInDays: 14 };

async function createLink(input = linkInput) {
  signInAs(await makeUser("EDITOR"));
  const r = await actions.createPaymentLinkAction(input);
  if (!r.ok) throw new Error(r.error);
  return db.paymentLink.findFirstOrThrow({ orderBy: { createdAt: "desc" } });
}

function transaction(linkId: string, patch: Partial<PaymobTransaction> = {}): PaymobTransaction {
  return {
    amount_cents: 45050, created_at: "2026-11-11T10:00:00.000000", currency: "USD", error_occured: false,
    has_parent_transaction: false, id: 987654, integration_id: 111, is_3d_secure: true, is_auth: false,
    is_capture: false, is_refunded: false, is_standalone_payment: true, is_voided: false,
    order: { id: 555, merchant_order_id: `${linkId}.abc` }, owner: 42, pending: false,
    source_data: { pan: "2346", sub_type: "MasterCard", type: "card" }, success: true, ...patch,
  };
}

const signed = (obj: PaymobTransaction) => ({ body: { type: "TRANSACTION", obj }, hmac: transactionSignature(obj, HMAC) });

beforeEach(async () => {
  await resetDatabase();
  signInAs(null);
  connectPaymob();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("creating payment links", () => {
  it("lets editors create a link with an unguessable token and the amount in cents", async () => {
    const link = await createLink();
    expect(link.token).toMatch(/^[a-f0-9]{48}$/);
    expect(link).toMatchObject({ amountCents: 45050, currency: "USD", kind: "deposit", status: "OPEN" });
    expect(await db.activityLog.count({ where: { entityType: "payment" } })).toBe(1);
  });

  it("refuses viewers, signed-out visitors and currencies without a Paymob integration", async () => {
    expect((await actions.createPaymentLinkAction(linkInput)).ok).toBe(false);
    signInAs(await makeUser("VIEWER"));
    expect((await actions.createPaymentLinkAction(linkInput)).ok).toBe(false);
    signInAs(await makeUser("EDITOR", "editor2@test.local"));
    const r = await actions.createPaymentLinkAction({ ...linkInput, currency: "EUR" });
    expect(r.ok).toBe(false);
    expect(await db.paymentLink.count()).toBe(0);
  });

  it("parses the integration list and ignores malformed parts", () => {
    expect(parseIntegrations("USD:111, EGP:222,bad,eur:3,GBP:x")).toEqual({ USD: 111, EGP: 222 });
  });
});

describe("paying a link", () => {
  it("creates a Paymob intention for the exact amount and sends the guest to the hosted checkout", async () => {
    const link = await createLink();
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ client_secret: "egy_csk_test_123" }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const url = await startCheckout(link.token, "it");
    expect(url).toBe("https://accept.paymob.com/unifiedcheckout/?publicKey=egy_pk_test_x&clientSecret=egy_csk_test_123");
    const [endpoint, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(endpoint).toBe("https://accept.paymob.com/v1/intention/");
    expect((init.headers as Record<string, string>).Authorization).toBe("Token egy_sk_test_x");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({ amount: 45050, currency: "USD", payment_methods: [111], billing_data: { first_name: "Maria", last_name: "Rossi", email: "maria@example.com" } });
    expect(body.special_reference.startsWith(`${link.id}.`)).toBe(true);
    expect(body.redirection_url).toContain(`/it/pay/${link.token}?returned=1`);
    expect(body.notification_url).toMatch(/\/api\/payments\/paymob$/);
  });

  it("will not start a payment for a cancelled or expired link, or when Paymob is not connected", async () => {
    const link = await createLink();
    vi.stubGlobal("fetch", vi.fn());
    await db.paymentLink.update({ where: { id: link.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await expect(startCheckout(link.token, "en")).rejects.toThrow();
    expect((await findPayable(link.token))?.state).toBe("expired");
    await db.paymentLink.update({ where: { id: link.id }, data: { expiresAt: new Date(Date.now() + 86_400_000), status: "CANCELLED" } });
    await expect(startCheckout(link.token, "en")).rejects.toThrow();
    vi.unstubAllEnvs();
    await db.paymentLink.update({ where: { id: link.id }, data: { status: "OPEN" } });
    await expect(startCheckout(link.token, "en")).rejects.toThrow("not available");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows nothing for malformed or unknown tokens", async () => {
    expect(await findPayable("../../etc")).toBeNull();
    expect(await findPayable("a".repeat(48))).toBeNull();
  });
});

describe("Paymob callbacks", () => {
  it("marks the link paid only for a correctly signed, successful, matching payment, and emails the office", async () => {
    vi.stubEnv("ENQUIRY_TO_EMAIL", "office@example.com");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("ENQUIRY_FROM_EMAIL", "site@example.com");
    const link = await createLink();
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: "email_1" })));
    vi.stubGlobal("fetch", fetchMock);
    const { body, hmac } = signed(transaction(link.id));

    expect(await handlePaymobCallback(body, hmac)).toBe("paid");
    const paid = await db.paymentLink.findUniqueOrThrow({ where: { id: link.id } });
    expect(paid).toMatchObject({ status: "PAID", providerOrderId: "555", providerTxnId: "987654" });
    const [emailUrl, emailInit] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(emailUrl).toBe("https://api.resend.com/emails");
    expect(JSON.parse(String(emailInit.body))).toMatchObject({ to: "office@example.com", reply_to: "maria@example.com", subject: "Payment received: USD 450.50 from Maria Rossi" });

    expect(await handlePaymobCallback(body, hmac)).toBe("already-paid");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects forged or tampered callbacks", async () => {
    const link = await createLink();
    const { body, hmac } = signed(transaction(link.id));
    expect(await handlePaymobCallback(body, "0".repeat(128))).toBe("invalid");
    expect(await handlePaymobCallback(body, null)).toBe("invalid");
    expect(await handlePaymobCallback({ obj: { ...body.obj, amount_cents: 100 } }, hmac)).toBe("invalid");
    expect(await handlePaymobCallback(null, hmac)).toBe("invalid");
    expect((await db.paymentLink.findUniqueOrThrow({ where: { id: link.id } })).status).toBe("OPEN");
  });

  it("ignores declined or pending payments and flags a wrong amount", async () => {
    const link = await createLink();
    for (const patch of [{ success: false }, { pending: true }, { is_voided: true }]) {
      const { body, hmac } = signed(transaction(link.id, patch));
      expect(await handlePaymobCallback(body, hmac)).toBe("ignored");
    }
    const { body, hmac } = signed(transaction(link.id, { amount_cents: 100 }));
    expect(await handlePaymobCallback(body, hmac)).toBe("mismatch");
    expect((await db.paymentLink.findUniqueOrThrow({ where: { id: link.id } })).status).toBe("OPEN");
  });

  it("lets editors cancel an open link but not a paid one", async () => {
    const link = await createLink();
    expect((await actions.cancelPaymentLinkAction(link.id)).ok).toBe(true);
    await db.paymentLink.update({ where: { id: link.id }, data: { status: "PAID" } });
    expect((await actions.cancelPaymentLinkAction(link.id)).ok).toBe(false);
  });
});
