"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { completeSetupAction } from "@/app/admin/setup/actions";
import { Button, hint, input, label } from "./ui";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The token is in the URL fragment (#…), so it is never sent to the server in a request line or logged. */
export function SetupForm() {
  const token = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const mismatch = again.length > 0 && next !== again;

  if (done) {
    return (
      <div className="mt-6 space-y-4 text-center">
        <p>Your password is set for <strong>{done}</strong>.</p>
        <Link href="/admin/login" className="inline-block rounded-md bg-navy px-4 py-2 font-semibold text-white">Sign in</Link>
      </div>
    );
  }
  if (token === "") return <p className="mt-6 text-center text-slate-600">Open the full setup link you were given.</p>;

  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (mismatch || !token) return;
        setBusy(true);
        setError(null);
        const r = await completeSetupAction(token, next);
        setBusy(false);
        if (r.ok) {
          history.replaceState(null, "", window.location.pathname);
          setDone(r.email);
        } else setError(r.error);
      }}
    >
      <label className="block"><span className={label}>New password</span><input type="password" autoComplete="new-password" minLength={12} maxLength={128} className={input} required value={next} onChange={(e) => setNext(e.target.value)} /><span className={hint}>At least 12 characters.</span></label>
      <label className="block"><span className={label}>Repeat password</span><input type="password" autoComplete="new-password" className={input} aria-invalid={mismatch || undefined} required value={again} onChange={(e) => setAgain(e.target.value)} />{mismatch && <span className="mt-1 block text-[0.85rem] text-alert">The passwords do not match.</span>}</label>
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-[0.9rem] text-red-800">{error}</p>}
      <Button type="submit" variant="primary" busy={busy} disabled={mismatch || next.length < 12 || !token} className="w-full">Set password</Button>
    </form>
  );
}
