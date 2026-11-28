import type { Metadata } from "next";
import { Suspense } from "react";
import "@fontsource-variable/source-sans-3";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

/** The admin is personal and dynamic: every request checks the session, so it renders at request time. */
export const instant = false;

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-slate-50 text-slate-900">
        <Suspense fallback={<div className="p-10 text-slate-500" aria-busy="true">Loading…</div>}>{children}</Suspense>
      </body>
    </html>
  );
}
