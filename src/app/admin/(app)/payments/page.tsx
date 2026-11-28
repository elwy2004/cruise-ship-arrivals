import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { atLeast } from "@/cms/roles";
import { linkState, paymentCurrencies, paymentUrl, paymentsConnected } from "@/lib/payments";
import { PaymentsManager } from "@/components/admin/PaymentsManager";

export const metadata = { title: "Payment links" };

const PAGE_SIZE = 200;

export default async function PaymentsPage() {
  const user = await requirePage("VIEWER");
  const rows = await db.paymentLink.findMany({ orderBy: { createdAt: "desc" }, take: PAGE_SIZE });
  const connected = paymentsConnected();
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl">Payment links</h1>
        <p className="mt-1 max-w-3xl text-slate-600">
          After you quote a guest, create a link for the full price or a deposit and paste it into your reply. The guest pays by card on a secure Paymob page, the link shows as paid here, and you get an email.
        </p>
      </div>
      {!connected && (
        <div role="status" className="mb-6 max-w-3xl rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-[0.92rem] text-amber-900">
          <strong>Card payments are not connected yet.</strong> You can create links now, but guests will see “online payment is not available yet” until the Paymob keys are added to the site’s settings in Vercel.
        </div>
      )}
      <PaymentsManager
        canEdit={atLeast(user.role, "EDITOR")}
        currencies={paymentCurrencies()}
        rows={rows.map((r) => ({
          id: r.id,
          url: paymentUrl(r.token),
          guestName: r.guestName,
          guestEmail: r.guestEmail,
          description: r.description,
          amountCents: r.amountCents,
          currency: r.currency,
          kind: r.kind,
          state: linkState(r),
          createdAt: r.createdAt.toISOString(),
          expiresAt: r.expiresAt.toISOString(),
          paidAt: r.paidAt?.toISOString() ?? null,
          providerOrderId: r.providerOrderId,
        }))}
      />
    </div>
  );
}
