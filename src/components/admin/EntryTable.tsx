"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Plus, Search } from "lucide-react";
import { bulkAction, dependentsAction, reorderAction } from "@/app/admin/actions";
import { AdminLink } from "./AdminShell";
import { Button, EmptyState, StatusBadge, input, useConfirm, useToast } from "./ui";
import { formatWhen } from "./format";

type Row = {
  id: string;
  title: string;
  slug: string;
  publishedSlug: string | null;
  status: string;
  hasChanges: boolean;
  updatedAt: string;
  updatedBy: string | null;
};

const PAGE = 20;

export function EntryTable({
  type,
  singular,
  ordered,
  livePathPrefix,
  rows,
  canEdit,
}: {
  type: string;
  singular: string;
  ordered: boolean;
  livePathPrefix: string | null;
  rows: Row[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<"order" | "title" | "updated">(ordered ? "order" : "updated");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [order, setOrder] = useState(rows.map((r) => r.id));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows.filter(
      (r) =>
        (!q || r.title.toLowerCase().includes(q) || r.slug.toLowerCase().includes(q)) &&
        (status === "all" ||
          (status === "published" && r.status === "PUBLISHED") ||
          (status === "draft" && r.status === "DRAFT") ||
          (status === "changes" && r.status === "PUBLISHED" && r.hasChanges)),
    );
    if (sort === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "updated") list = [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return list;
  }, [rows, query, status, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PAGE, current * PAGE + PAGE);
  const allVisibleSelected = visible.length > 0 && visible.every((r) => selected.has(r.id));

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  async function bulk(kind: "publish" | "unpublish" | "trash") {
    const list = [...selected];
    const n = list.length;
    let text: React.ReactNode =
      kind === "publish"
        ? `Publish ${n} ${n === 1 ? "item" : "items"}? Their current drafts will go live.`
        : kind === "unpublish"
          ? `Unpublish ${n} ${n === 1 ? "item" : "items"}? They will disappear from the website.`
          : `Move ${n} ${n === 1 ? "item" : "items"} to the trash? They disappear from the website and can be restored from the Trash.`;
    if (kind === "trash") {
      const deps = (await Promise.all(list.map((id) => dependentsAction(id)))).flatMap((r) => (r.ok ? r.data ?? [] : []));
      if (deps.length) {
        text = (
          <>
            <p>{text}</p>
            <p className="mt-3 font-semibold">Still linked from:</p>
            <ul className="mt-1 list-disc pl-5">{deps.slice(0, 8).map((d) => <li key={d.id}>{d.title}</li>)}</ul>
            <p className="mt-2">Those links will stop showing this item.</p>
          </>
        );
      }
    }
    const ok = await confirm({ title: "Please confirm", text, confirmLabel: kind === "trash" ? "Move to trash" : kind === "publish" ? "Publish" : "Unpublish", danger: kind !== "publish" });
    if (!ok) return;
    setBusy(true);
    const r = await bulkAction(kind, list);
    setBusy(false);
    if (r.ok) {
      toast(`${r.data?.count ?? 0} ${kind === "trash" ? "moved to the trash" : kind === "publish" ? "published" : "unpublished"}.`);
      setSelected(new Set());
      router.refresh();
    } else toast(r.error, "error");
  }

  async function saveOrder() {
    setBusy(true);
    const r = await reorderAction(type, order);
    setBusy(false);
    if (r.ok) {
      toast(r.message!);
      setReordering(false);
      router.refresh();
    } else toast(r.error, "error");
  }

  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    setOrder((o) => arrayMove(o, o.indexOf(String(e.active.id)), o.indexOf(String(e.over!.id))));
  }

  if (reordering) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <p className="text-[0.92rem] text-slate-600">Drag rows, or use the arrow buttons, then save. The website follows this order.</p>
          <div className="flex gap-2">
            <Button onClick={() => { setOrder(rows.map((r) => r.id)); setReordering(false); }}>Cancel</Button>
            <Button variant="primary" busy={busy} onClick={saveOrder}>Save order</Button>
          </div>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={order} strategy={verticalListSortingStrategy}>
            <ol className="divide-y divide-slate-100">
              {order.map((id, i) => (
                <SortableRow
                  key={id}
                  id={id}
                  title={rows.find((r) => r.id === id)?.title ?? id}
                  index={i}
                  count={order.length}
                  move={(dir) => setOrder((o) => arrayMove(o, i, i + dir))}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <label htmlFor="q" className="sr-only">Search</label>
          <input id="q" className={`${input} pl-9`} placeholder={`Search ${singular.toLowerCase()}s by title or URL`} value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} />
        </div>
        <label className="flex items-center gap-2 text-[0.88rem] text-slate-600">
          Status
          <select className={`${input} w-auto`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="changes">Unpublished changes</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-[0.88rem] text-slate-600">
          Sort
          <select className={`${input} w-auto`} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            {ordered && <option value="order">Website order</option>}
            <option value="updated">Last edited</option>
            <option value="title">Title A–Z</option>
          </select>
        </label>
        {canEdit && ordered && rows.length > 1 && <Button onClick={() => setReordering(true)}>Reorder</Button>}
        {canEdit && (
          <AdminLink href={`/admin/content/${type}/new`} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-navy px-4 text-[0.92rem] font-semibold text-white hover:bg-navy-deep">
            <Plus className="h-4 w-4" aria-hidden="true" /> New {singular.toLowerCase()}
          </AdminLink>
        )}
      </div>

      {canEdit && selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-navy-deep px-4 py-2.5 text-white" role="region" aria-label="Bulk actions">
          <span className="mr-2 text-[0.9rem] font-semibold">{selected.size} selected</span>
          <Button size="sm" variant="publish" busy={busy} onClick={() => bulk("publish")}>Publish</Button>
          <Button size="sm" busy={busy} onClick={() => bulk("unpublish")}>Unpublish</Button>
          <Button size="sm" variant="danger" busy={busy} onClick={() => bulk("trash")}>Move to trash</Button>
          <button type="button" className="ml-auto text-[0.85rem] underline" onClick={() => setSelected(new Set())}>Clear selection</button>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState title={rows.length ? "Nothing matches these filters" : `No ${singular.toLowerCase()}s yet`} text={rows.length ? "Try another search or status." : undefined}>
          {canEdit && !rows.length && (
            <AdminLink href={`/admin/content/${type}/new`} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-navy px-4 font-semibold text-white">
              <Plus className="h-4 w-4" aria-hidden="true" /> Create the first one
            </AdminLink>
          )}
        </EmptyState>
      ) : (
        <div className="relative overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[40rem] text-left text-[0.92rem]">
            <thead className="border-b border-slate-200 bg-slate-50 text-[0.8rem] uppercase tracking-wide text-slate-500">
              <tr>
                {canEdit && (
                  <th scope="col" className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      checked={allVisibleSelected}
                      onChange={() =>
                        setSelected((s) => {
                          const n = new Set(s);
                          visible.forEach((r) => (allVisibleSelected ? n.delete(r.id) : n.add(r.id)));
                          return n;
                        })
                      }
                      className="h-4 w-4 accent-navy"
                    />
                  </th>
                )}
                <th scope="col" className="px-4 py-3">Title</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Last edited</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((r) => (
                <tr key={r.id} className={selected.has(r.id) ? "bg-sky-50/60" : "hover:bg-slate-50"}>
                  {canEdit && (
                    <td className="px-4 py-3">
                      <input type="checkbox" aria-label={`Select ${r.title}`} checked={selected.has(r.id)} onChange={() => toggle(r.id)} className="h-4 w-4 accent-navy" />
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <AdminLink href={`/admin/content/${type}/${r.id}`} className="font-semibold text-slate-900 hover:text-teal-deep hover:underline">
                      {r.title}
                    </AdminLink>
                    {livePathPrefix !== null && <p className="text-[0.8rem] text-slate-500">{livePathPrefix}{r.slug}</p>}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} hasChanges={r.hasChanges} /></td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatWhen(r.updatedAt)}
                    {r.updatedBy && <span className="block text-[0.8rem] text-slate-500">by {r.updatedBy}</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {livePathPrefix !== null && r.status === "PUBLISHED" && r.publishedSlug !== null && (
                      <a href={`${livePathPrefix}${r.publishedSlug}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-[0.85rem] font-semibold text-teal-deep hover:underline">
                        View <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only"> {r.title} on the website</span>
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between text-[0.9rem] text-slate-600">
          <span>
            {current * PAGE + 1}–{Math.min(filtered.length, (current + 1) * PAGE)} of {filtered.length}
          </span>
          <div className="flex gap-2">
            <Button size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</Button>
            <Button size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</Button>
          </div>
        </nav>
      )}
    </div>
  );
}

function SortableRow({ id, title, index, count, move }: { id: string; title: string; index: number; count: number; move: (dir: 1 | -1) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 bg-white px-4 py-2.5 ${isDragging ? "relative z-10 shadow-lg" : ""}`}
    >
      <button type="button" {...attributes} {...listeners} aria-label={`Drag ${title}`} className="cursor-grab rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
        <GripVertical className="h-5 w-5" aria-hidden="true" />
      </button>
      <span className="w-8 text-[0.85rem] text-slate-400">{index + 1}</span>
      <span className="flex-1 font-semibold text-slate-900">{title}</span>
      <Button size="sm" variant="ghost" aria-label={`Move ${title} up`} disabled={index === 0} onClick={() => move(-1)}><ArrowUp className="h-4 w-4" aria-hidden="true" /></Button>
      <Button size="sm" variant="ghost" aria-label={`Move ${title} down`} disabled={index === count - 1} onClick={() => move(1)}><ArrowDown className="h-4 w-4" aria-hidden="true" /></Button>
    </li>
  );
}
