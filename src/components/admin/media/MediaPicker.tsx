"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Upload } from "lucide-react";
import { uploadMediaAction } from "@/app/admin/actions";
import { Button, EmptyState, Modal, input, useToast } from "../ui";
import { useEditor } from "../editor/context";
import { thumbUrl } from "../editor/FieldInput";
import { acceptAttr, prepareUpload } from "./upload";

/** Choose one or more files from the media library, or upload new ones. */
export function MediaPicker({
  open,
  onClose,
  onSelect,
  multiple,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (ids: string[]) => void;
  multiple?: boolean;
}) {
  const { media, addMedia } = useEditor();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter((m) => m.mimeType.startsWith("image/") && (!q || m.filename.toLowerCase().includes(q) || m.alt.toLowerCase().includes(q)));
  }, [media, query]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    for (const original of Array.from(files)) {
      const file = await prepareUpload(original);
      const form = new FormData();
      form.set("file", file);
      form.set("alt", "");
      const r = await uploadMediaAction(form);
      if (!r.ok) {
        toast(`${original.name}: ${r.error}`, "error");
        continue;
      }
      const url = URL.createObjectURL(file);
      addMedia({ id: r.data!.id, url, filename: file.name, alt: "", mimeType: file.type, width: null, height: null });
      setChosen((c) => (multiple ? [...c, r.data!.id] : [r.data!.id]));
      toast(`${original.name} uploaded. Add alt text in the Media library.`);
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function close() {
    setChosen([]);
    onClose();
  }

  return (
    <Modal open={open} onClose={close} title={multiple ? "Choose photos" : "Choose a photo"} wide>
      <div className="flex flex-wrap items-center gap-2">
        <label className="min-w-[12rem] flex-1">
          <span className="sr-only">Search media</span>
          <input className={input} placeholder="Search by file name or alt text" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <input ref={fileRef} type="file" accept={acceptAttr} multiple={multiple} className="sr-only" id="picker-upload" onChange={(e) => upload(e.target.files)} />
        <Button busy={busy} onClick={() => fileRef.current?.click()}>
          <Upload className="h-4 w-4" aria-hidden="true" /> Upload
        </Button>
      </div>
      {list.length === 0 ? (
        <div className="mt-4"><EmptyState title="No photos found" text="Upload a photo or try another search." /></div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {list.map((m) => {
            const on = chosen.includes(m.id);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChosen((c) => (multiple ? (on ? c.filter((x) => x !== m.id) : [...c, m.id]) : [m.id]))}
                  className={`relative block w-full overflow-hidden rounded-lg border-2 text-left ${on ? "border-signal" : "border-transparent hover:border-slate-300"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumbUrl(m.url)} alt={m.alt} className="aspect-[4/3] w-full bg-slate-100 object-cover" loading="lazy" />
                  <span className="block truncate px-1.5 py-1 text-[0.75rem] text-slate-600">{m.alt || m.filename}</span>
                  {on && (
                    <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-signal text-white">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="sticky bottom-0 mt-4 flex justify-end gap-2 border-t border-slate-200 bg-white pt-3">
        <Button onClick={close}>Cancel</Button>
        <Button variant="primary" disabled={!chosen.length} onClick={() => { onSelect(chosen); setChosen([]); }}>
          {multiple ? `Add ${chosen.length || ""} ${chosen.length === 1 ? "photo" : "photos"}` : "Use this photo"}
        </Button>
      </div>
    </Modal>
  );
}
