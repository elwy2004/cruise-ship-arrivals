import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { site } from "@/content/site";

/**
 * 0. Live site: other addresses (www., *.vercel.app) redirect permanently to the
 *    one public domain, so visitors, logins and search engines see a single site.
 * 1. Admin: visitors without a session cookie are sent to /admin/login with a
 *    proper redirect. This is only a fast first check; every admin page and
 *    action still verifies the session and role on the server.
 * 2. Languages: every public page lives under app/[lang]. English is served at
 *    unprefixed URLs, so /ports is rewritten to /en/ports internally, and
 *    /en/ports redirects to /ports to keep a single English address.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (site.isProduction) {
    const canonical = new URL(site.url);
    if (request.nextUrl.host !== canonical.host) {
      const url = request.nextUrl.clone();
      url.protocol = canonical.protocol;
      url.host = canonical.host;
      url.port = "";
      return NextResponse.redirect(url, 308);
    }
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const hasSession = request.cookies.has("better-auth.session_token") || request.cookies.has("__Secure-better-auth.session_token");
    if (!hasSession && pathname !== "/admin/login" && pathname !== "/admin/setup") {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return NextResponse.redirect(url, 307);
    }
    return;
  }

  const first = pathname.split("/")[1];
  if (first === defaultLocale) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }
  if ((locales as readonly string[]).includes(first)) return;

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip the API, Next internals and any file with an extension (images, robots.txt, sitemap.xml).
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
