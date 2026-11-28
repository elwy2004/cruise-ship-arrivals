"use server";

import { asLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { UserError } from "@/cms/service";
import { startCheckout } from "@/lib/payments";

/** Starts the card payment and returns the provider's checkout address. The token is checked again on the server. */
export async function startCheckoutAction(token: string, lang: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const locale = asLocale(lang);
  try {
    return { ok: true, url: await startCheckout(String(token), locale) };
  } catch (error) {
    if (!(error instanceof UserError)) console.error("Could not start a card payment:", error instanceof Error ? error.message : error);
    return { ok: false, error: getDictionary(locale).pay.error };
  }
}
