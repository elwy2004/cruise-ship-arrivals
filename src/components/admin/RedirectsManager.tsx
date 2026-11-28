"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteRedirectAction, saveRedirectAction } from "@/app/admin/actions";
import { Button, EmptyState, Modal, hint, input, label, useConfirm, useToast } from "./ui";
import { formatWhen } from "./format";

type Row = { id: string; fromPath: string; toPath: string; permanent: boolean; createdAt: string };

export function RedirectsManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [edit, setEdit] = useState<Partial<Row> | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!edit) return;
    setBusy(true);
    const r = await saveRedirectAction({ id: edit.id, fromPath: edit.fromPath ?? "", toPath: edit.toPath ?? "", permanent: edit.permanent ?? true });
    setBusy(false);
    if (r.ok) {
      toast(r.message!);
      setEdit(null);
      router.refresh();
    } else toast(r.error, "error");
  }

  return (
    <div className="space-y-4">
      <Button variant="primary" onClick={() => setEdit({ permanent: true })}>Add redirect</Button>
      {rows.length === 0 ? (
        <EmptyState title="No redirects yet" text="They appear here when a published address changes, or when you add one." />
      ) : (
        <div className="relative overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[40rem] text-left text-[0.92rem]">
            <thead className="border-b border-slate-200 bg-slate-50 text-[0.8rem] uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">From</th><th className="px-4 py-3">To</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Added</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono text-[0.85rem]">{r.fromPath}</td>
                  <td className="px-4 py-3 font-mono text-[0.85rem]">{r.toPath}</td>
                  <td className="px-4 py-3 text-slate-600">{r.permanent ? "Permanent (308)" : "Temporary (307)"}</td>
                  <td className="px-4 py-3 text-slate-600">{formatWhen(r.createdAt)}</td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <Button size="sm" onClick={() => setEdit(r)}>Edit</Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={async () => {
                        if (!(await confirm({ title: "Remove this redirect?", text: `Visitors to ${r.fromPath} will see “page not found”.`, confirmLabel: "Remove", danger: true }))) return;
                        const res = await deleteRedirectAction(r.id);
                        if (res.ok) { toast(res.message!); router.refresh(); } else toast(res.error, "error");
                      }}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit redirect" : "Add redirect"}>
        {edit && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <label className="block">
              <span className={label}>Old address</span>
              <input className={input} placeholder="/old-page" value={edit.fromPath ?? ""} onChange={(e) => setEdit({ ...edit, fromPath: e.target.value })} required />
              <span className={hint}>Without the language prefix, e.g. /shore-excursions/old-name. It works for /it and /es too.</span>
            </label>
            <label className="block">
              <span className={label}>New address</span>
              <input className={input} placeholder="/new-page or https://…" value={edit.toPath ?? ""} onChange={(e) => setEdit({ ...edit, toPath: e.target.value })} required />
            </label>
            <label className="flex items-center gap-2 text-[0.92rem]">
              <input type="checkbox" className="h-4 w-4 accent-navy" checked={edit.permanent ?? true} onChange={(e) => setEdit({ ...edit, permanent: e.target.checked })} />
              Permanent (recommended: search engines transfer the old page’s ranking)
            </label>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setEdit(null)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={busy}>Save</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
