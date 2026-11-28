"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Copy, Eye, History, RotateCcw, Trash2, Upload, Undo2 } from "lucide-react";
import { missingTranslations } from "@/cms/fields";
import { typeDef as getTypeDef } from "@/cms/registry";
import { localeNames, locales, type Locale } from "@/i18n/config";
import type { MediaOption, RefOptions } from "@/cms/editor-data";
import {
  bulkAction,
  createEntryAction,
  dependentsAction,
  discardChangesAction,
  duplicateAction,
  publishAction,
  restoreRevisionAction,
  saveDraftAction,
  unpublishAction,
  type ActionResult,
} from "@/app/admin/actions";
import { AdminLink, useUnsavedGuard } from "../AdminShell";
import { Badge, Button, Modal, StatusBadge, hint, label, useConfirm, useToast } from "../ui";
import { formatWhen } from "../format";
import { EditorContext } from "./context";
import { FieldInput } from "./FieldInput";

type TypeSummary = {
  type: string;
  label: string;
  singular: string;
  kind: "collection" | "singleton";
  slugged: boolean;
  livePath: string | null;
  pathPrefix: string | null;
};

type EntryProps = {
  id: string;
  slug: string;
  publishedSlug: string | null;
  status: string;
  hasChanges: boolean;
  version: number;
  deleted: boolean;
  title: string;
  updatedAt: string;
  updatedBy: string;
  data: Record<string, unknown>;
};

type Revision = { id: string; version: number; kind: string; createdAt: string; by: string };
type Conflict = { updatedBy: string | null; updatedAt: string; currentVersion: number; retry: (version: number) => Promise<void> };

const kindLabels: Record<string, string> = { save: "Draft saved", publish: "Published", restore: "Restored", import: "Imported" };

export function EntryEditor({
  typeDef,
  entry,
  initialData,
  revisions,
  media: initialMedia,
  refs,
  canEdit,
}: {
  typeDef: TypeSummary;
  entry: EntryProps | null;
  initialData?: Record<string, unknown>;
  revisions: Revision[];
  media: MediaOption[];
  refs: RefOptions;
  canEdit: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const { setDirty } = useUnsavedGuard();
  const fields = useMemo(() => getTypeDef(typeDef.type).fields, [typeDef.type]);

  const [data, setData] = useState<Record<string, unknown>>(entry?.data ?? initialData ?? {});
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [version, setVersion] = useState(entry?.version ?? 0);
  const [saved, setSaved] = useState(() => JSON.stringify({ d: entry?.data ?? initialData ?? {}, s: entry?.slug ?? "" }));
  const [locale, setLocale] = useState<Locale>("en");
  const [media, setMedia] = useState(initialMedia);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [publishAsk, setPublishAsk] = useState(false);
  const [addRedirect, setAddRedirect] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);

  const dirty = JSON.stringify({ d: data, s: slug }) !== saved;
  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);

  const missing = useMemo(() => missingTranslations(fields, data), [fields, data]);
  const readOnly = !canEdit;
  const isNew = !entry;
  const slugChangedLive = !!entry?.publishedSlug && typeDef.slugged && slug !== entry.publishedSlug;

  function handle<T>(r: ActionResult<T>, retry?: (v: number) => Promise<void>): r is { ok: true; data?: T; message?: string } {
    if (r.ok) {
      setError(null);
      if (r.message) toast(r.message);
      return true;
    }
    if (r.conflict && retry) {
      setConflict({ ...r.conflict, retry });
      return false;
    }
    setError(r.error);
    toast(r.error, "error");
    return false;
  }

  function markSaved(v: number) {
    setVersion(v);
    setSaved(JSON.stringify({ d: data, s: slug }));
    setDirty(false);
  }

  async function create() {
    setBusy("save");
    const r = await createEntryAction(typeDef.type, slug, data);
    setBusy(null);
    if (handle(r)) {
      setDirty(false);
      router.replace(`/admin/content/${typeDef.type}/${r.data!.id}`);
    }
  }

  async function save(v = version): Promise<number | null> {
    if (!entry) return null;
    setBusy("save");
    const r = await saveDraftAction(entry.id, v, data, typeDef.slugged ? slug : undefined);
    setBusy(null);
    if (handle(r, async (cv) => void (await save(cv)))) {
      markSaved(r.data!.version);
      router.refresh();
      return r.data!.version;
    }
    return null;
  }

  async function publish(v = version) {
    if (!entry) return;
    setPublishAsk(false);
    setBusy("publish");
    const r = await publishAction(entry.id, v, data, typeDef.slugged ? slug : undefined, addRedirect);
    setBusy(null);
    if (handle(r, publish)) {
      markSaved(r.data!.version);
      router.refresh();
    }
  }

  async function preview() {
    if (!entry) return;
    let ok = true;
    if (dirty && canEdit) ok = (await save()) !== null;
    if (ok) window.open(`/admin/preview/${entry.id}?lang=${locale}`, "_blank", "noopener");
  }

  async function unpublish() {
    if (!entry) return;
    if (!(await confirm({ title: "Unpublish?", text: "It will disappear from the website. The content stays here as a draft.", confirmLabel: "Unpublish", danger: true }))) return;
    setBusy("unpublish");
    const r = await unpublishAction(entry.id);
    setBusy(null);
    if (handle(r)) router.refresh();
  }

  async function discard() {
    if (!entry) return;
    if (!(await confirm({ title: "Discard draft changes?", text: "The draft goes back to the published version. Your saved drafts remain in the history.", confirmLabel: "Discard changes", danger: true }))) return;
    setBusy("discard");
    const r = await discardChangesAction(entry.id, version);
    setBusy(null);
    if (handle(r)) {
      setDirty(false);
      router.refresh();
    }
  }

  async function duplicate() {
    if (!entry) return;
    setBusy("duplicate");
    const r = await duplicateAction(entry.id);
    setBusy(null);
    if (handle(r)) router.push(`/admin/content/${typeDef.type}/${r.data!.id}`);
  }

  async function trash() {
    if (!entry) return;
    const deps = await dependentsAction(entry.id);
    const list = deps.ok ? deps.data ?? [] : [];
    const ok = await confirm({
      title: `Move to the trash?`,
      text: (
        <>
          <p>“{entry.title}” will disappear from the website. You can restore it from the Trash.</p>
          {list.length > 0 && (
            <>
              <p className="mt-3 font-semibold">It is still linked from:</p>
              <ul className="mt-1 list-disc pl-5">{list.map((d) => <li key={d.id}>{d.title}</li>)}</ul>
              <p className="mt-2">Those places will stop showing it.</p>
            </>
          )}
        </>
      ),
      confirmLabel: "Move to trash",
      danger: true,
    });
    if (!ok) return;
    setBusy("trash");
    const r = await bulkAction("trash", [entry.id]);
    setBusy(null);
    if (handle(r)) {
      setDirty(false);
      toast("Moved to the trash.");
      router.push(`/admin/content/${typeDef.type}`);
    }
  }

  async function restore(rev: Revision, v = version) {
    if (!entry) return;
    if (v === version && !(await confirm({ title: `Restore version ${rev.version}?`, text: `The draft will be replaced by the version saved ${formatWhen(rev.createdAt)} by ${rev.by}. The live site does not change until you publish.`, confirmLabel: "Restore as draft" }))) return;
    const r = await restoreRevisionAction(entry.id, rev.id, v);
    if (handle(r, (cv) => restore(rev, cv))) {
      setHistoryOpen(false);
      setDirty(false);
      router.refresh();
    }
  }

  const ctx = { locale, media, addMedia: (m: MediaOption) => setMedia((list) => [m, ...list]), refs, readOnly };
  const listHref = typeDef.kind === "singleton" ? null : `/admin/content/${typeDef.type}`;

  return (
    <EditorContext.Provider value={ctx}>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            {listHref && (
              <AdminLink href={listHref} className="text-[0.85rem] font-semibold text-teal-deep hover:underline">← {typeDef.label}</AdminLink>
            )}
            <h1 className="mt-1 break-words text-2xl sm:text-3xl">{isNew ? `New ${typeDef.singular.toLowerCase()}` : entry.title}</h1>
            {entry && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[0.85rem] text-slate-600">
                <StatusBadge status={entry.status} hasChanges={entry.hasChanges || dirty} deleted={entry.deleted} />
                <span>Last edited {formatWhen(entry.updatedAt)} by {entry.updatedBy}</span>
                {dirty && <Badge tone="amber">Unsaved changes</Badge>}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {entry && <Button onClick={preview}><Eye className="h-4 w-4" aria-hidden="true" /> Preview</Button>}
            {canEdit && isNew && <Button variant="primary" busy={busy === "save"} onClick={create}>Create draft</Button>}
            {canEdit && entry && (
              <>
                <Button variant="primary" busy={busy === "save"} disabled={!dirty} onClick={() => save()}>Save draft</Button>
                <Button
                  variant="publish"
                  busy={busy === "publish"}
                  disabled={!dirty && !entry.hasChanges && entry.status === "PUBLISHED"}
                  onClick={() => (slugChangedLive ? setPublishAsk(true) : publish())}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" /> Publish
                </Button>
              </>
            )}
          </div>
        </div>

        {entry?.deleted && (
          <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-red-800">This item is in the trash. Restore it from the Trash to edit it.</p>
        )}
        {error && (
          <p role="alert" className="flex gap-2 rounded-md bg-red-50 px-4 py-3 text-[0.92rem] text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
          </p>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
          {/* Form */}
          <form
            className="min-w-0 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (isNew) create();
              else save();
            }}
          >
            <div className="sticky top-16 z-20 -mx-1 flex flex-wrap items-center gap-2 bg-slate-50/95 px-1 py-2 backdrop-blur" role="tablist" aria-label="Editing language">
              <span className="text-[0.82rem] font-semibold text-slate-500">Editing language:</span>
              {locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  role="tab"
                  aria-selected={locale === l}
                  onClick={() => setLocale(l)}
                  className={`min-h-9 rounded-full px-3 text-[0.85rem] font-semibold ${locale === l ? "bg-navy text-white" : "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100"}`}
                >
                  {localeNames[l]}
                  {missing.includes(l) && <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-amber-500" aria-label="(some text not translated)" />}
                </button>
              ))}
              {missing.length > 0 && <span className="text-[0.8rem] text-slate-500">Untranslated text falls back to English.</span>}
            </div>

            <fieldset disabled={readOnly || entry?.deleted} className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <legend className="sr-only">{typeDef.singular}</legend>
              {fields.map((f) => (
                <FieldInput key={f.name} field={f} value={data[f.name]} onChange={(v) => setData((d) => ({ ...d, [f.name]: v }))} />
              ))}
            </fieldset>
            <button type="submit" className="sr-only">Save</button>
          </form>

          {/* Sidebar */}
          <aside className="space-y-5" aria-label="Publishing">
            {typeDef.slugged && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <label htmlFor="slug" className={label}>URL slug</label>
                <div className="flex items-center rounded-md border border-slate-300 bg-slate-50 focus-within:ring-2 focus-within:ring-teal/25">
                  <span className="pl-2 text-[0.85rem] text-slate-500">{typeDef.pathPrefix}</span>
                  <input
                    id="slug"
                    className="min-w-0 flex-1 rounded-r-md bg-white px-2 py-2 text-[0.92rem] outline-none"
                    value={slug}
                    disabled={readOnly}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9/-]+/g, "-").replace(/-{2,}/g, "-"))}
                    placeholder="my-page"
                  />
                </div>
                <span className={hint}>Lowercase letters, numbers and hyphens. Each language uses the same slug (/it/…, /es/…).</span>
                {slugChangedLive && <p className="mt-2 rounded bg-amber-50 px-2 py-1.5 text-[0.8rem] text-amber-900">The live address will change when you publish. You can redirect the old one.</p>}
              </div>
            )}

            {entry && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="text-base">Publishing</h2>
                <dl className="mt-2 space-y-1 text-[0.85rem] text-slate-600">
                  <div className="flex justify-between gap-2"><dt>Status</dt><dd><StatusBadge status={entry.status} hasChanges={entry.hasChanges} /></dd></div>
                  {typeDef.livePath && entry.status === "PUBLISHED" && (
                    <div className="flex justify-between gap-2"><dt>Live at</dt><dd><a href={typeDef.livePath} target="_blank" rel="noopener" className="font-semibold text-teal-deep hover:underline">{typeDef.livePath}</a></dd></div>
                  )}
                  <div className="flex justify-between gap-2"><dt>Version</dt><dd>{version}</dd></div>
                </dl>
                {canEdit && !entry.deleted && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {entry.status === "PUBLISHED" && entry.hasChanges && (
                      <Button size="sm" busy={busy === "discard"} onClick={discard}><Undo2 className="h-4 w-4" aria-hidden="true" /> Discard changes</Button>
                    )}
                    {entry.status === "PUBLISHED" && typeDef.kind === "collection" && (
                      <Button size="sm" busy={busy === "unpublish"} onClick={unpublish}>Unpublish</Button>
                    )}
                    {typeDef.kind === "collection" && (
                      <>
                        <Button size="sm" busy={busy === "duplicate"} onClick={duplicate}><Copy className="h-4 w-4" aria-hidden="true" /> Duplicate</Button>
                        <Button size="sm" variant="danger" busy={busy === "trash"} onClick={trash}><Trash2 className="h-4 w-4" aria-hidden="true" /> Move to trash</Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {entry && revisions.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-base">History</h2>
                  <Button size="sm" variant="ghost" onClick={() => setHistoryOpen(true)}><History className="h-4 w-4" aria-hidden="true" /> All versions</Button>
                </div>
                <ul className="mt-2 space-y-1.5 text-[0.82rem] text-slate-600">
                  {revisions.slice(0, 4).map((r) => (
                    <li key={r.id}>v{r.version} · {kindLabels[r.kind] ?? r.kind} · {r.by} · {formatWhen(r.createdAt)}</li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Publish with a changed URL */}
      <Modal open={publishAsk} onClose={() => setPublishAsk(false)} title="The web address will change">
        <p className="text-[0.95rem] text-slate-700">
          From <code className="rounded bg-slate-100 px-1">{typeDef.pathPrefix}{entry?.publishedSlug}</code> to{" "}
          <code className="rounded bg-slate-100 px-1">{typeDef.pathPrefix}{slug}</code>.
        </p>
        <label className="mt-4 flex items-start gap-3 text-[0.92rem]">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-navy" checked={addRedirect} onChange={(e) => setAddRedirect(e.target.checked)} />
          <span>Redirect the old address to the new one (recommended, so existing links and search results keep working)</span>
        </label>
        <div className="mt-6 flex justify-end gap-2">
          <Button onClick={() => setPublishAsk(false)}>Cancel</Button>
          <Button variant="publish" onClick={() => publish()}>Publish</Button>
        </div>
      </Modal>

      {/* Edit conflict */}
      <Modal open={!!conflict} onClose={() => setConflict(null)} title="Someone else saved this item">
        {conflict && (
          <div className="space-y-4 text-[0.95rem] text-slate-700">
            <p>
              {conflict.updatedBy ?? "Another administrator"} saved a newer version at {formatWhen(conflict.updatedAt)}, after you opened this page.
              Your changes are still in the form.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button onClick={() => { setConflict(null); setDirty(false); router.refresh(); }}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Load their version (lose mine)
              </Button>
              <Button variant="danger" onClick={async () => { const c = conflict; setConflict(null); await c.retry(c.currentVersion); }}>
                Overwrite with my version
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Revisions */}
      <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title="Version history">
        <p className="text-[0.9rem] text-slate-600">Restoring a version makes it the draft. Publish afterwards to put it live.</p>
        <ul className="mt-3 divide-y divide-slate-100">
          {revisions.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="text-[0.9rem]">
                <p className="font-semibold text-slate-900">Version {r.version} · {kindLabels[r.kind] ?? r.kind}</p>
                <p className="text-[0.8rem] text-slate-500">{r.by} · {formatWhen(r.createdAt)}</p>
              </div>
              {canEdit && r.version !== version && <Button size="sm" onClick={() => restore(r)}>Restore</Button>}
              {r.version === version && <Badge tone="blue">Current</Badge>}
            </li>
          ))}
        </ul>
      </Modal>
    </EditorContext.Provider>
  );
}

export type { EntryProps, Revision };
