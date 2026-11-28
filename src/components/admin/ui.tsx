"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";

/** Shared admin primitives: buttons, badges, dialogs, confirmations and toasts. */

export const input =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[0.95rem] text-slate-900 shadow-sm outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/25 disabled:bg-slate-100 aria-[invalid=true]:border-alert";
export const label = "mb-1 block text-[0.85rem] font-semibold text-slate-700";
export const hint = "mt-1 block text-[0.8rem] text-slate-500";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "publish";
const variants: Record<Variant, string> = {
  primary: "bg-navy text-white hover:bg-navy-deep",
  publish: "bg-signal text-white hover:bg-signal-deep",
  secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  danger: "bg-alert text-white hover:bg-[#82301f]",
  ghost: "text-slate-700 hover:bg-slate-100",
};

export function Button({
  variant = "secondary",
  busy,
  size = "md",
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; busy?: boolean; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || busy}
      aria-busy={busy || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold transition disabled:cursor-not-allowed disabled:opacity-55 ${
        size === "sm" ? "min-h-9 px-3 text-[0.85rem]" : "min-h-10 px-4 text-[0.92rem]"
      } ${variants[variant]} ${className}`}
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

const badgeTones = {
  green: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/25",
  slate: "bg-slate-100 text-slate-700 ring-slate-500/20",
  red: "bg-red-50 text-red-800 ring-red-600/20",
  blue: "bg-sky-50 text-sky-800 ring-sky-600/20",
};
export function Badge({ tone = "slate", children }: { tone?: keyof typeof badgeTones; children: React.ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[0.75rem] font-semibold ring-1 ring-inset ${badgeTones[tone]}`}>{children}</span>;
}

export function StatusBadge({ status, hasChanges, deleted }: { status: string; hasChanges?: boolean; deleted?: boolean }) {
  if (deleted) return <Badge tone="red">In trash</Badge>;
  if (status === "PUBLISHED") return hasChanges ? <Badge tone="amber">Published · unpublished changes</Badge> : <Badge tone="green">Published</Badge>;
  return <Badge tone="slate">Draft</Badge>;
}

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="font-display text-lg font-bold text-slate-800">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-[0.92rem] text-slate-500">{text}</p>}
      {children && <div className="mt-5 flex justify-center gap-2">{children}</div>}
    </div>
  );
}

/** Accessible modal built on <dialog>: focus is trapped by the browser and Escape closes it. */
export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-hidden rounded-xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/50 open:flex open:flex-col ${wide ? "max-w-5xl" : "max-w-lg"}`}
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
        <h2 id={titleId} className="font-display text-lg font-bold text-slate-900">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">{open && children}</div>
    </dialog>
  );
}

type ConfirmOptions = { title: string; text: React.ReactNode; confirmLabel: string; danger?: boolean; requireText?: string };
const ConfirmContext = createContext<(o: ConfirmOptions) => Promise<boolean>>(async () => false);
const ToastContext = createContext<(message: string, tone?: "success" | "error") => void>(() => {});

/** Provides confirm() dialogs and toast notifications to the admin. */
export function AdminProviders({ children }: { children: React.ReactNode }) {
  const [confirmState, setConfirmState] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const [typed, setTyped] = useState("");
  const [toasts, setToasts] = useState<{ id: number; message: string; tone: "success" | "error" }[]>([]);

  const confirm = useCallback(
    (o: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setTyped("");
        setConfirmState({ ...o, resolve });
      }),
    [],
  );
  const toast = useCallback((message: string, tone: "success" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 9000 : 4500);
  }, []);

  const close = (v: boolean) => {
    confirmState?.resolve(v);
    setConfirmState(null);
  };
  const blocked = !!confirmState?.requireText && typed !== confirmState.requireText;

  return (
    <ConfirmContext.Provider value={confirm}>
      <ToastContext.Provider value={toast}>
        {children}
        <Modal open={!!confirmState} onClose={() => close(false)} title={confirmState?.title ?? ""}>
          {confirmState && (
            <div>
              <div className="flex gap-3 text-[0.95rem] text-slate-700">
                {confirmState.danger && <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-alert" aria-hidden="true" />}
                <div>{confirmState.text}</div>
              </div>
              {confirmState.requireText && (
                <label className="mt-4 block">
                  <span className={label}>Type “{confirmState.requireText}” to confirm</span>
                  <input className={input} value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus />
                </label>
              )}
              <div className="mt-6 flex justify-end gap-2">
                <Button onClick={() => close(false)}>Cancel</Button>
                <Button variant={confirmState.danger ? "danger" : "primary"} disabled={blocked} onClick={() => close(true)}>
                  {confirmState.confirmLabel}
                </Button>
              </div>
            </div>
          )}
        </Modal>
        <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(24rem,calc(100%-2rem))] flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              role={t.tone === "error" ? "alert" : "status"}
              className={`pointer-events-auto flex gap-2 rounded-lg px-4 py-3 text-[0.92rem] shadow-lg ${t.tone === "error" ? "bg-red-700 text-white" : "bg-slate-900 text-white"}`}
            >
              {t.tone === "error" ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      </ToastContext.Provider>
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
export const useToast = () => useContext(ToastContext);

export { formatWhen } from "./format";
