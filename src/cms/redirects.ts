import "server-only";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { localizePath, type Locale } from "@/i18n/config";
import { findRedirect } from "./public";

/** Follows a redirect created when a URL changed, or shows the not-found page. */
export async function redirectOrNotFound(path: string, locale: Locale): Promise<never> {
  const match = await findRedirect(path);
  if (match) {
    const target = localizePath(locale, match.toPath);
    if (match.permanent) permanentRedirect(target);
    redirect(target);
  }
  notFound();
}
