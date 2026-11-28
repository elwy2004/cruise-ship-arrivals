"use client";

import { useState } from "react";
import { changeOwnPasswordAction } from "@/app/admin/actions";
import { Button, hint, input, label, useToast } from "./ui";

export function AccountForm() {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const mismatch = again.length > 0 && next !== again;
  return (
    <form
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        if (mismatch) return;
        setBusy(true);
        const r = await changeOwnPasswordAction(current, next);
        setBusy(false);
        toast(r.ok ? r.message! : r.error, r.ok ? "success" : "error");
        if (r.ok) { setCurrent(""); setNext(""); setAgain(""); }
      }}
    >
      <h2 className="text-lg">Change password</h2>
      <label className="block"><span className={label}>Current password</span><input type="password" autoComplete="current-password" className={input} required value={current} onChange={(e) => setCurrent(e.target.value)} /></label>
      <label className="block"><span className={label}>New password</span><input type="password" autoComplete="new-password" minLength={12} className={input} required value={next} onChange={(e) => setNext(e.target.value)} /><span className={hint}>At least 12 characters.</span></label>
      <label className="block"><span className={label}>Repeat new password</span><input type="password" autoComplete="new-password" className={input} aria-invalid={mismatch || undefined} required value={again} onChange={(e) => setAgain(e.target.value)} />{mismatch && <span className="mt-1 block text-[0.85rem] text-alert">The passwords do not match.</span>}</label>
      <Button type="submit" variant="primary" busy={busy} disabled={mismatch}>Change password</Button>
    </form>
  );
}
