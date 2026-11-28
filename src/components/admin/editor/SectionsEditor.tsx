"use client";

import { useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Copy, Eye, EyeOff, GripVertical, Plus, Trash2 } from "lucide-react";
import { emptySection, sectionDef, sectionDefs } from "@/cms/registry";
import { Badge, Button, Modal, useConfirm } from "../ui";
import { useEditor } from "./context";
import { FieldInput } from "./FieldInput";

type Section = { id: string; type: string; hidden: boolean; data: Record<string, unknown> };

function preview(section: Section, locale: string): string {
  const title = section.data.title;
  const text = title && typeof title === "object" ? (title as Record<string, string>)[locale] || (title as Record<string, string>).en : "";
  return text || "";
}

/** Page builder: add, edit, duplicate, hide, delete and reorder sections (drag and drop or arrow buttons). */
export function SectionsEditor({ value, onChange }: { value: Section[]; onChange: (v: unknown) => void }) {
  const { readOnly, locale } = useEditor();
  const confirm = useConfirm();
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState<number | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const from = value.findIndex((s) => s.id === e.active.id);
    const to = value.findIndex((s) => s.id === e.over!.id);
    onChange(arrayMove(value, from, to));
  }
  function insert(type: string, at: number) {
    const s = emptySection(type);
    onChange([...value.slice(0, at), s, ...value.slice(at)]);
    setOpen(s.id);
    setAdding(null);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg">Sections</h3>
        {!readOnly && <Button size="sm" onClick={() => setAdding(value.length)}><Plus className="h-4 w-4" aria-hidden="true" /> Add section</Button>}
      </div>
      {value.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-slate-500">This page has no sections yet.</p>}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={value.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <ol className="space-y-2">
            {value.map((section, i) => (
              <SortableSection key={section.id} id={section.id} disabled={readOnly}>
                {(handle) => {
                  const def = sectionDef(section.type);
                  const isOpen = open === section.id;
                  return (
                    <div className={`rounded-lg border bg-white ${section.hidden ? "border-dashed border-slate-300 opacity-75" : "border-slate-200"}`}>
                      <div className="flex flex-wrap items-center gap-1 px-2 py-1.5">
                        {!readOnly && handle}
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpen(isOpen ? null : section.id)}
                          className="flex min-h-10 min-w-0 flex-1 basis-[12rem] items-center gap-2 rounded px-2 text-left hover:bg-slate-50"
                        >
                          {isOpen ? <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" /> : <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
                          <span className="shrink-0 font-semibold text-slate-900">{def?.label ?? section.type}</span>
                          <span className="truncate text-[0.88rem] text-slate-500">{preview(section, locale)}</span>
                          {section.hidden && <Badge>Hidden</Badge>}
                        </button>
                        {!readOnly && (
                          <>
                            <Button size="sm" variant="ghost" aria-label="Move section up" disabled={i === 0} onClick={() => onChange(arrayMove(value, i, i - 1))}><ArrowUp className="h-4 w-4" aria-hidden="true" /></Button>
                            <Button size="sm" variant="ghost" aria-label="Move section down" disabled={i === value.length - 1} onClick={() => onChange(arrayMove(value, i, i + 1))}><ArrowDown className="h-4 w-4" aria-hidden="true" /></Button>
                            <Button size="sm" variant="ghost" aria-label={section.hidden ? "Show section" : "Hide section"} onClick={() => onChange(value.map((s) => (s.id === section.id ? { ...s, hidden: !s.hidden } : s)))}>
                              {section.hidden ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              aria-label="Duplicate section"
                              onClick={() => {
                                const copy = { ...structuredClone(section), id: Math.random().toString(36).slice(2, 10) };
                                onChange([...value.slice(0, i + 1), copy, ...value.slice(i + 1)]);
                              }}
                            >
                              <Copy className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              aria-label="Delete section"
                              onClick={async () => {
                                if (await confirm({ title: "Delete this section?", text: "It is removed from the draft. Until you save, you can still cancel by leaving without saving; after saving, use the history to restore it.", confirmLabel: "Delete section", danger: true })) {
                                  onChange(value.filter((s) => s.id !== section.id));
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </>
                        )}
                      </div>
                      {isOpen && def && (
                        <div className="space-y-4 border-t border-slate-100 px-4 py-4">
                          <p className="text-[0.85rem] text-slate-500">{def.description}</p>
                          {def.fields.map((f) => (
                            <FieldInput
                              key={f.name}
                              field={f}
                              value={section.data[f.name]}
                              onChange={(nv) => onChange(value.map((s) => (s.id === section.id ? { ...s, data: { ...s.data, [f.name]: nv } } : s)))}
                            />
                          ))}
                          {!readOnly && (
                            <Button size="sm" variant="ghost" onClick={() => setAdding(i + 1)}><Plus className="h-4 w-4" aria-hidden="true" /> Add a section below</Button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                }}
              </SortableSection>
            ))}
          </ol>
        </SortableContext>
      </DndContext>

      <Modal open={adding !== null} onClose={() => setAdding(null)} title="Add a section" wide>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectionDefs.map((d) => (
            <li key={d.type}>
              <button
                type="button"
                onClick={() => insert(d.type, adding ?? value.length)}
                className="h-full w-full rounded-lg border border-slate-200 p-4 text-left transition hover:border-navy hover:bg-slate-50"
              >
                <span className="block font-semibold text-slate-900">{d.label}</span>
                <span className="mt-1 block text-[0.85rem] text-slate-600">{d.description}</span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}

function SortableSection({ id, disabled, children }: { id: string; disabled: boolean; children: (handle: React.ReactNode) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const handle = (
    <button type="button" {...attributes} {...listeners} aria-label="Drag to reorder" className="cursor-grab rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
      <GripVertical className="h-5 w-5" aria-hidden="true" />
    </button>
  );
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={isDragging ? "relative z-10 shadow-xl" : ""}>
      {children(handle)}
    </li>
  );
}
