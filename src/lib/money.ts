/** "USD 1,250" or "USD 99.50", from an amount in cents. Safe on the server and in the browser. */
export function formatAmount(amountCents: number, currency: string): string {
  const fraction = amountCents % 100 ? 2 : 0;
  return `${currency} ${(amountCents / 100).toLocaleString("en-US", { minimumFractionDigits: fraction, maximumFractionDigits: 2 })}`;
}
