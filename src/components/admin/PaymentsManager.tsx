"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import { cancelPaymentLinkAction, createPaymentLinkAction } from "@/app/admin/actions";
import { formatAmount } from "@/lib/money";
import { Badge, Button, EmptyState, Modal, hint, input, label, useConfirm, useToast } from "./ui";
import { formatWhen } from "./format";

type State = "open" | "paid" | "cancelled" | "expired";
type Row = {
  id: string;
  url: string;
  guestName: string;
  guestEmail: string;
  description: string;
  amountCents: number;
  currency: string;
  kind: string;
  state: State;
  createdAt: string;
  expiresAt: string;
  paidAt: string | null;
  providerOrderId: string | null;
};
type Draft = {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  description: string;
  amount: string;
  currency: string;
  kind: "full" | "deposit";
  expiresInDays: string;
};

const stateBadge: Record<State, { tone: "green" | "blue" | "slate" | "red"; text: string }> = {
  paid: { tone: "green", text: "Paid" },
  open: { tone: "blue", text: "Waiting for payment" },
  expired: { tone: "slate", text: "Expired" },
  cancelled: { tone: "red", text: "Cancelled" },
};

const DEFAULT_EXPIRY_DAYS = "14";

export function PaymentsManager({ rows, currencies, canEdit }: { rows: Row[]; currencies: string[]; canEdit: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<string | null>(null);

  const blank = (): Draft => ({ guestName: "", guestEmail: "", guestPhone: "", description: "", amount: "", currency: currencies[0] ?? "USD", kind: "full", expiresInDays: DEFAULT_EXPIRY_DAYS });
  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied.");
    } catch {
      toast("Could not copy automatically. Select the link and copy it.", "error");
    }
  }

  async function save() {
    if (!draft) return;
    setBusy(true);
    const r = await createPaymentLinkAction({
      guestName: draft.guestName,
      guestEmail: draft.guestEmail,
      guestPhone: draft.guestPhone,
      description: draft.description,
      amount: Number(draft.amount),
      currency: draft.currency,
      kind: draft.kind,
      expiresInDays: Number(draft.expiresInDays),
    });
    setBusy(false);
    if (!r.ok) return toast(r.error, "error");
    setDraft(null);
    setCreated(r.data?.url ?? null);
    router.refresh();
  }

  async function cancel(row: Row) {
    const ok = await confirm({ title: "Cancel this payment link?", text: `${row.guestName} will no longer be able to pay ${formatAmount(row.amountCents, row.currency)} with it.`, confirmLabel: "Cancel link", danger: true });
    if (!ok) return;
    const r = await cancelPaymentLinkAction(row.id);
    if (r.ok) { toast(r.message!); router.refresh(); } else toast(r.error, "error");
  }

  return (
    <div className="space-y-4">
      {canEdit && <Button variant="primary" onClick={() => setDraft(blank())}>Create payment link</Button>}
      {rows.length === 0 ? (
        <EmptyState title="No payment links yet" text="Create one when you send a guest a quote." />
      ) : (
        <div className="relative overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[52rem] text-left text-[0.92rem]">
            <thead className="border-b border-slate-200 bg-slate-50 text-[0.8rem] uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Guest</th><th className="px-4 py-3">For</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Created</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="px-4 py-3"><span className="font-semibold">{r.guestName}</span><br /><span className="text-slate-600">{r.guestEmail}</span></td>
                  <td className="max-w-[18rem] px-4 py-3 text-slate-700">{r.description}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatAmount(r.amountCents, r.currency)}<br /><span className="text-[0.8rem] text-slate-500">{r.kind === "deposit" ? "Deposit" : "Full payment"}</span></td>
                  <td className="px-4 py-3">
                    <Badge tone={stateBadge[r.state].tone}>{stateBadge[r.state].text}</Badge>
                    <span className="mt-1 block text-[0.8rem] text-slate-500">
                      {r.state === "paid" && r.paidAt ? `${formatWhen(r.paidAt)}${r.providerOrderId ? ` · Paymob order ${r.providerOrderId}` : ""}` : r.state === "open" ? `Until ${formatWhen(r.expiresAt)}` : ""}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatWhen(r.createdAt)}</td>
                  <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right">
                    {r.state === "open" && <Button size="sm" onClick={() => copy(r.url)}><Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy link</Button>}
                    {r.state === "open" && canEdit && <Button size="sm" variant="danger" onClick={() => cancel(r)}>Cancel</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!created} onClose={() => setCreated(null)} title="Payment link ready">
        {created && (
          <div className="space-y-4">
            <p className="text-[0.95rem] text-slate-700">Paste this link into your quote. The guest opens it, checks the amount and pays by card.</p>
            <input className={input} readOnly value={created} onFocus={(e) => e.currentTarget.select()} aria-label="Payment link" />
            <div className="flex justify-end gap-2">
              <Button onClick={() => setCreated(null)}>Close</Button>
              <Button variant="primary" onClick={() => copy(created)}><Copy className="h-4 w-4" aria-hidden="true" /> Copy link</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!draft} onClose={() => setDraft(null)} title="Create payment link">
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className={label}>Guest name</span><input className={input} required minLength={2} maxLength={120} value={draft.guestName} onChange={(e) => set({ guestName: e.target.value })} /></label>
              <label className="block"><span className={label}>Guest email</span><input type="email" className={input} required maxLength={200} value={draft.guestEmail} onChange={(e) => set({ guestEmail: e.target.value })} /></label>
            </div>
            <label className="block"><span className={label}>Guest phone (optional)</span><input type="tel" className={input} maxLength={40} value={draft.guestPhone} onChange={(e) => set({ guestPhone: e.target.value })} /><span className={hint}>Some banks ask for it at checkout.</span></label>
            <label className="block"><span className={label}>What they are paying for</span><input className={input} required minLength={3} maxLength={300} placeholder="Private Luxor day trip from Safaga, 12 March 2027, 2 guests" value={draft.description} onChange={(e) => set({ description: e.target.value })} /><span className={hint}>The guest sees this on the payment page.</span></label>
            <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
              <label className="block"><span className={label}>Amount</span><input type="number" inputMode="decimal" min="0.01" step="0.01" className={input} required value={draft.amount} onChange={(e) => set({ amount: e.target.value })} /></label>
              <label className="block"><span className={label}>Currency</span><select className={input} value={draft.currency} onChange={(e) => set({ currency: e.target.value })}>{currencies.map((c) => <option key={c}>{c}</option>)}</select></label>
            </div>
            <fieldset>
              <legend className={label}>Type</legend>
              <div className="flex gap-6 text-[0.92rem]">
                {(["full", "deposit"] as const).map((k) => (
                  <label key={k} className="flex items-center gap-2"><input type="radio" name="kind" className="h-4 w-4 accent-navy" checked={draft.kind === k} onChange={() => set({ kind: k })} />{k === "full" ? "Full payment" : "Deposit"}</label>
                ))}
              </div>
            </fieldset>
            <label className="block"><span className={label}>Link valid for (days)</span><input type="number" min="1" max="90" step="1" className={input} required value={draft.expiresInDays} onChange={(e) => set({ expiresInDays: e.target.value })} /></label>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setDraft(null)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={busy}>Create link</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
