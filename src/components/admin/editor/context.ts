"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/i18n/config";
import type { MediaOption, RefOptions } from "@/cms/editor-data";

export type EditorContextValue = {
  locale: Locale;
  media: MediaOption[];
  addMedia: (m: MediaOption) => void;
  refs: RefOptions;
  readOnly: boolean;
};

export const EditorContext = createContext<EditorContextValue | null>(null);

export function useEditor(): EditorContextValue {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error("useEditor must be used inside EntryEditor");
  return ctx;
}
