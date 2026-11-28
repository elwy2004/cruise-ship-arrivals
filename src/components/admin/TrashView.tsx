"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { bulkAction, purgeMediaAction, restoreMediaAction } from "@/app/admin/actions";
import { Button, EmptyState, useConfirm, useToast } from "./ui";
import { formatWhen } from "./format";

type Row = { id: string; title: string; kind: string; deletedAt: string };

export function TrashView({ entries, media, canEdit }: { entries: Row[]; media: Row[]; canEdit: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const all = [...entries.map((r) => ({ ...r, media: false })), ...media.map((r) => ({ ...r, media: true }))];

  if (!all.length) return <EmptyState title="The trash is empty" text="Items you delete appear here so they can be restored." />;

  async function run(kind: "restore" | "purge", ids: string[]) {
    const entryIds = ids.filter((id) => entries.some((e) => e.id === id));
    const mediaIds = ids.filter((id) => media.some((m) => m.id === id));
    if (kind === "purge") {
      const ok = await confirm({
        title: "Delete permanently?",
        text: `${ids.length} ${ids.length === 1 ? "item" : "items"} will be deleted for good, including their history. This cannot be undone.`,
        confirmLabel: "Delete permanently",
        danger: true,
        requireText: "DELETE",
      });
      if (!ok) return;
    }
    setBusy(true);
    const results = await Promise.all([
      entryIds.length ? bulkAction(kind, entryIds) : null,
      mediaIds.length ? (kind === "restore" ? restoreMediaAction(mediaIds) : purgeMediaAction(mediaIds)) : null,
    ]);
    setBusy(false);
    const failed = results.find((r) => r && !r.ok);
    if (failed && !failed.ok) toast(failed.error, "error");
    else toast(kind === "restore" ? "Restored. Published items are live again." : "Deleted permanently.");
    setSelected(new Set());
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {canEdit && selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-navy-deep px-4 py-2.5 text-white">
          <span className="mr-2 text-[0.9rem] font-semibold">{selected.size} selected</span>
          <Button size="sm" busy={busy} onClick={() => run("restore", [...selected])}>Restore</Button>
          <Button size="sm" variant="danger" busy={busy} onClick={() => run("purge", [...selected])}>Delete permanently</Button>
        </div>
      )}
      <div className="relative overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[36rem] text-left text-[0.92rem]">
          <thead className="border-b border-slate-200 bg-slate-50 text-[0.8rem] uppercase tracking-wide text-slate-500">
            <tr>
              {canEdit && <th className="w-10 px-4 py-3"><span className="sr-only">Select</span></th>}
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Deleted</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {all.map((r) => (
              <tr key={r.id}>
                {canEdit && (
                  <td className="px-4 py-3">
                    <input type="checkbox" className="h-4 w-4 accent-navy" aria-label={`Select ${r.title}`} checked={selected.has(r.id)} onChange={() => setSelected((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n; })} />
                  </td>
                )}
                <td className="px-4 py-3 font-semibold text-slate-900">{r.title}</td>
                <td className="px-4 py-3 text-slate-600">{r.kind}</td>
                <td className="px-4 py-3 text-slate-600">{formatWhen(r.deletedAt)}</td>
                <td className="px-4 py-3 text-right">
                  {canEdit && <Button size="sm" busy={busy} onClick={() => run("restore", [r.id])}>Restore</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
