"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { startCheckoutAction } from "@/app/[lang]/pay/[token]/actions";

type Props = { token: string; lang: string; label: string; busyLabel: string };

export function PayButton({ token, lang, label, busyLabel }: Props) {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setIsBusy(true);
    setError(null);
    const result = await startCheckoutAction(token, lang);
    if (result.ok) {
      window.location.assign(result.url);
      return;
    }
    setIsBusy(false);
    setError(result.error);
  }

  return (
    <div>
      <button type="button" onClick={handleClick} disabled={isBusy} aria-busy={isBusy || undefined} className="btn btn-primary w-full sm:w-auto">
        <Lock className="h-4 w-4" aria-hidden="true" /> {isBusy ? busyLabel : label}
      </button>
      {error && <p role="alert" className="mt-3 text-[0.95rem] text-alert">{error}</p>}
    </div>
  );
}
