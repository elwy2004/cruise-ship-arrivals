"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Block } from "@/cms/fields";
import { Button, hint, input } from "../ui";
import { useEditor } from "./context";

const kinds: { value: Block["type"]; label: string }[] = [
  { value: "p", label: "Paragraph" },
  { value: "h2", label: "Heading" },
  { value: "h3", label: "Subheading" },
  { value: "ul", label: "Bullet list" },
  { value: "ol", label: "Numbered list" },
  { value: "tip", label: "Tip box" },
  { value: "quote", label: "Quote" },
];

const isList = (t: Block["type"]) => t === "ul" || t === "ol";

/**
 * A safe block editor: text is stored as structured blocks, not HTML.
 * Inline formatting: [link text](/path or https://…) and **bold**.
 */
export function RichTextEditor({ value, onChange }: { value: Block[]; onChange: (v: Block[]) => void }) {
  const { readOnly } = useEditor();

  function update(i: number, next: Block) {
    onChange(value.map((b, j) => (j === i ? next : b)));
  }
  function setType(i: number, type: Block["type"]) {
    const b = value[i];
    const text = "items" in b ? b.items.join("\n") : b.text;
    update(i, isList(type) ? ({ type, items: text.split("\n").filter(Boolean) } as Block) : ({ type, text } as Block));
  }
  function moveBlock(i: number, dir: number) {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      {value.length === 0 && <p className="px-4 py-3 text-[0.9rem] text-slate-500">No text yet.</p>}
      <ol className="divide-y divide-slate-100">
        {value.map((b, i) => (
          <li key={i} className="flex gap-2 p-3">
            <div className="flex-1 space-y-2">
              <select
                aria-label={`Block ${i + 1} type`}
                className={`${input} w-auto py-1 text-[0.85rem]`}
                disabled={readOnly}
                value={b.type}
                onChange={(e) => setType(i, e.target.value as Block["type"])}
              >
                {kinds.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
              <textarea
                aria-label={`Block ${i + 1} text`}
                className={`${input} ${b.type === "h2" || b.type === "h3" ? "font-bold" : ""}`}
                rows={"items" in b ? Math.max(3, b.items.length + 1) : b.type === "h2" || b.type === "h3" ? 1 : Math.max(2, Math.ceil(b.text.length / 90))}
                disabled={readOnly}
                value={"items" in b ? b.items.join("\n") : b.text}
                onChange={(e) =>
                  update(i, isList(b.type) ? ({ type: b.type, items: e.target.value.split("\n") } as Block) : ({ type: b.type, text: e.target.value } as Block))
                }
              />
              {isList(b.type) && <span className={hint}>One item per line.</span>}
            </div>
            {!readOnly && (
              <div className="flex flex-col gap-1">
                <Button size="sm" variant="ghost" aria-label="Move block up" disabled={i === 0} onClick={() => moveBlock(i, -1)}><ArrowUp className="h-4 w-4" aria-hidden="true" /></Button>
                <Button size="sm" variant="ghost" aria-label="Move block down" disabled={i === value.length - 1} onClick={() => moveBlock(i, 1)}><ArrowDown className="h-4 w-4" aria-hidden="true" /></Button>
                <Button size="sm" variant="ghost" aria-label="Delete block" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-3 py-2">
          <Button size="sm" onClick={() => onChange([...value, { type: "p", text: "" }])}><Plus className="h-4 w-4" aria-hidden="true" /> Paragraph</Button>
          <Button size="sm" variant="ghost" onClick={() => onChange([...value, { type: "h2", text: "" }])}>+ Heading</Button>
          <Button size="sm" variant="ghost" onClick={() => onChange([...value, { type: "ul", items: [] }])}>+ List</Button>
          <span className="ml-auto text-[0.78rem] text-slate-500">Links: [text](/page) · Bold: **text**</span>
        </div>
      )}
    </div>
  );
}
