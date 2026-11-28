"use client";

import { createContext, useContext } from "react";
import type { Photo, SiteData } from "@/cms/types";

const SiteContext = createContext<SiteData | null>(null);

/** Shares the published site data (settings, navigation, ports, excursions, media) with client components. */
export function SiteProvider({ data, children }: { data: SiteData; children: React.ReactNode }) {
  return <SiteContext.Provider value={data}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteData {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}

/** A photo by id, or undefined when it has been removed from the media library. */
export function usePhoto(id: string | undefined | null): Photo | undefined {
  const { media } = useSite();
  return id ? media[id] : undefined;
}
