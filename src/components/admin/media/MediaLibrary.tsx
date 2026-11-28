"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Film, RefreshCw, Search, Trash2, Upload } from "lucide-react";
import { locales, localeNames } from "@/i18n/config";
import { mediaUsageAction, replaceMediaAction, trashMediaAction, updateMediaAction, uploadMediaAction } from "@/app/admin/actions";
import { Badge, Button, EmptyState, Modal, hint, input, label, useConfirm, useToast } from "../ui";
import { thumbUrl } from "../editor/FieldInput";
import { acceptAttr, prepareUpload } from "./upload";

type Item = {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  alt: Record<string, string>;
  caption: Record<string, string>;
  photographer: string;
  sourceUrl: string;
  license: string;
  position: string;
  storage: string;
  createdAt: string;
  uses: number;
};

const PAGE = 40;

export function MediaLibrary({ items, canEdit }: { items: Item[]; canEdit: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Item | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (m) =>
        (kind === "all" || (kind === "image" && m.mimeType.startsWith("image/")) || (kind === "other" && !m.mimeType.startsWith("image/")) || (kind === "unused" && m.uses === 0)) &&
        (!q || m.filename.toLowerCase().includes(q) || Object.values(m.alt).some((a) => a?.toLowerCase().includes(q)) || Object.values(m.caption).some((c) => c?.toLowerCase().includes(q))),
    );
  }, [items, query, kind]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages - 1);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    let done = 0;
    for (const original of Array.from(files)) {
      setUploading(`Uploading ${original.name}…`);
      const file = await prepareUpload(original);
      const form = new FormData();
      form.set("file", file);
      form.set("alt", "");
      const r = await uploadMediaAction(form);
      if (r.ok) done++;
      else toast(`${original.name}: ${r.error}`, "error");
    }
    setUploading(null);
    if (fileRef.current) fileRef.current.value = "";
    if (done) {
      toast(`${done} ${done === 1 ? "file" : "files"} uploaded. Add alt text so everyone can understand the photos.`);
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <label htmlFor="mq" className="sr-only">Search media</label>
          <input id="mq" className={`${input} pl-9`} placeholder="Search by file name, alt text or caption" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} />
        </div>
        <label className="flex items-center gap-2 text-[0.88rem] text-slate-600">
          Show
          <select className={`${input} w-auto`} value={kind} onChange={(e) => { setKind(e.target.value); setPage(0); }}>
            <option value="all">All files</option>
            <option value="image">Images</option>
            <option value="other">Documents & videos</option>
            <option value="unused">Not used anywhere</option>
          </select>
        </label>
        {canEdit && (
          <>
            <input ref={fileRef} id="media-upload" type="file" accept={acceptAttr} multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
            <Button variant="primary" busy={!!uploading} onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" aria-hidden="true" /> Upload files
            </Button>
          </>
        )}
      </div>
      <p className={hint}>JPG, PNG, WebP, GIF, AVIF, PDF, MP4 or WebM, up to 4 MB. Large photos are resized automatically. For long videos, use a YouTube or Vimeo link in a Video section.</p>
      {uploading && <p role="status" className="rounded-md bg-sky-50 px-3 py-2 text-[0.9rem] text-sky-900">{uploading}</p>}

      {filtered.length === 0 ? (
        <EmptyState title={items.length ? "No files match" : "The media library is empty"} text={items.length ? "Try another search or filter." : "Upload photos to use them on the website."} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {filtered.slice(current * PAGE, current * PAGE + PAGE).map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => setSelected(m)} className="group block w-full overflow-hidden rounded-lg border border-slate-200 bg-white text-left shadow-sm transition hover:border-slate-400 hover:shadow">
                <Preview item={m} className="aspect-[4/3] w-full" />
                <span className="block truncate px-2 pt-1.5 text-[0.82rem] font-semibold text-slate-800">{m.alt.en || m.filename}</span>
                <span className="flex items-center gap-1.5 px-2 pb-2 text-[0.75rem] text-slate-500">
                  {m.uses ? `Used in ${m.uses}` : "Not used"}
                  {!m.alt.en && m.mimeType.startsWith("image/") && <Badge tone="amber">No alt text</Badge>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between text-[0.9rem] text-slate-600">
          <span>{current * PAGE + 1}–{Math.min(filtered.length, (current + 1) * PAGE)} of {filtered.length}</span>
          <div className="flex gap-2">
            <Button size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</Button>
            <Button size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</Button>
          </div>
        </nav>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.filename ?? ""} wide>
        {selected && (
          <MediaDetails
            key={selected.id}
            item={selected}
            canEdit={canEdit}
            onDone={() => { setSelected(null); router.refresh(); }}
            onTrash={async () => {
              const uses = await mediaUsageAction(selected.id);
              const list = uses.ok ? uses.data ?? [] : [];
              const ok = await confirm({
                title: "Move this file to the trash?",
                text: list.length ? (
                  <>
                    <p className="font-semibold">This file is used in {list.length} {list.length === 1 ? "place" : "places"}:</p>
                    <ul className="mt-1 list-disc pl-5">{list.map((e) => <li key={e.id}>{e.title}</li>)}</ul>
                    <p className="mt-2">Those places will show an empty panel instead. You can restore it from the Trash.</p>
                  </>
                ) : (
                  "It is not used anywhere. You can restore it from the Trash."
                ),
                confirmLabel: "Move to trash",
                danger: true,
              });
              if (!ok) return;
              const r = await trashMediaAction([selected.id]);
              if (r.ok) {
                toast("Moved to the trash.");
                setSelected(null);
                router.refresh();
              } else toast(r.error, "error");
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function Preview({ item, className }: { item: Pick<Item, "url" | "mimeType" | "filename" | "alt">; className?: string }) {
  if (item.mimeType.startsWith("image/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={thumbUrl(item.url)} alt={item.alt.en ?? ""} className={`bg-slate-100 object-cover ${className}`} loading="lazy" />;
  }
  const Icon = item.mimeType.startsWith("video/") ? Film : FileText;
  return (
    <span className={`flex flex-col items-center justify-center gap-1 bg-slate-100 text-slate-500 ${className}`}>
      <Icon className="h-8 w-8" aria-hidden="true" />
      <span className="max-w-full truncate px-2 text-[0.75rem]">{item.filename}</span>
    </span>
  );
}

function MediaDetails({ item, canEdit, onDone, onTrash }: { item: Item; canEdit: boolean; onDone: () => void; onTrash: () => void }) {
  const toast = useToast();
  const [d, setD] = useState({
    alt: { en: item.alt.en ?? "", it: item.alt.it ?? "", es: item.alt.es ?? "" },
    caption: { en: item.caption.en ?? "", it: item.caption.it ?? "", es: item.caption.es ?? "" },
    photographer: item.photographer,
    sourceUrl: item.sourceUrl,
    license: item.license,
    position: item.position,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [uses, setUses] = useState<{ id: string; type: string; title: string }[] | null>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  async function save() {
    setBusy("save");
    const r = await updateMediaAction(item.id, d);
    setBusy(null);
    if (r.ok) {
      toast("Saved.");
      onDone();
    } else toast(r.error, "error");
  }

  async function replace(files: FileList | null) {
    if (!files?.[0]) return;
    setBusy("replace");
    const form = new FormData();
    form.set("file", await prepareUpload(files[0]));
    const r = await replaceMediaAction(item.id, form);
    setBusy(null);
    if (r.ok) {
      toast(r.message!);
      onDone();
    } else toast(r.error, "error");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <Preview item={item} className="max-h-[22rem] w-full rounded-lg object-contain" />
        <dl className="mt-3 grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1 text-[0.85rem] text-slate-600">
          <dt>Type</dt><dd>{item.mimeType}</dd>
          {item.width && <><dt>Size</dt><dd>{item.width} × {item.height} px{item.size ? ` · ${(item.size / 1024).toFixed(0)} KB` : ""}</dd></>}
          <dt>Stored</dt><dd>{item.storage === "external" ? "External (Unsplash)" : item.storage === "static" ? "Website files" : item.storage === "blob" ? "Cloud storage" : "Local (development)"}</dd>
          <dt>Address</dt><dd className="truncate"><a href={item.url} target="_blank" rel="noopener" className="text-teal-deep hover:underline">{item.url}</a></dd>
        </dl>
        <div className="mt-3">
          <Button size="sm" variant="ghost" onClick={async () => { const r = await mediaUsageAction(item.id); setUses(r.ok ? r.data ?? [] : []); }}>
            Where is this used?
          </Button>
          {uses && (
            uses.length ? (
              <ul className="mt-1 list-disc pl-5 text-[0.85rem] text-slate-700">{uses.map((u) => <li key={u.id}><a className="text-teal-deep hover:underline" href={`/admin/content/${u.type}/${u.id}`}>{u.title}</a></li>)}</ul>
            ) : (
              <p className="mt-1 text-[0.85rem] text-slate-500">Not used anywhere.</p>
            )
          )}
        </div>
      </div>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <fieldset disabled={!canEdit} className="space-y-4">
          {(["alt", "caption"] as const).map((key) => (
            <fieldset key={key} className="rounded-lg border border-slate-200 p-3">
              <legend className="px-1 text-[0.88rem] font-bold text-slate-800">{key === "alt" ? "Alt text (describes the photo for screen readers)" : "Caption / location"}</legend>
              <div className="space-y-2">
                {locales.map((l) => (
                  <label key={l} className="block">
                    <span className="text-[0.78rem] font-semibold text-slate-500">{localeNames[l]}</span>
                    <input className={input} maxLength={400} value={d[key][l]} onChange={(e) => setD({ ...d, [key]: { ...d[key], [l]: e.target.value } })} />
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className={label}>Photographer / credit</span><input className={input} value={d.photographer} onChange={(e) => setD({ ...d, photographer: e.target.value })} /></label>
            <label className="block">
              <span className={label}>Licence</span>
              <select className={input} value={d.license} onChange={(e) => setD({ ...d, license: e.target.value })}>
                <option value="Owned">Owned</option>
                <option value="Licensed">Licensed</option>
                <option value="Unsplash License">Unsplash License</option>
              </select>
            </label>
            <label className="block"><span className={label}>Source page (https://)</span><input className={input} value={d.sourceUrl} onChange={(e) => setD({ ...d, sourceUrl: e.target.value })} /></label>
            <label className="block"><span className={label}>Crop focus (e.g. 50% 40%)</span><input className={input} value={d.position} onChange={(e) => setD({ ...d, position: e.target.value })} /></label>
          </div>
        </fieldset>
        {canEdit && (
          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
            <Button type="submit" variant="primary" busy={busy === "save"}>Save details</Button>
            <input ref={replaceRef} type="file" accept={acceptAttr} className="sr-only" id="replace-file" onChange={(e) => replace(e.target.files)} />
            <Button busy={busy === "replace"} onClick={() => replaceRef.current?.click()}><RefreshCw className="h-4 w-4" aria-hidden="true" /> Replace file</Button>
            <Button variant="danger" className="ml-auto" onClick={onTrash}><Trash2 className="h-4 w-4" aria-hidden="true" /> Move to trash</Button>
          </div>
        )}
      </form>
    </div>
  );
}
