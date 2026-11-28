"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { PortSlug } from "@/cms/types";
import { useSite } from "@/components/site/SiteProvider";

/**
 * Remembers the visitor's trip details (port, date, guests, ship times) while
 * they browse, so the excursion finder, excursion pages and enquiry form stay
 * in step. Stored in sessionStorage only: never in URLs or analytics.
 */

export type Trip = {
  port: PortSlug | "";
  date: string;
  guests: string;
  arrivalTime: string;
  allAboardTime: string;
};

const emptyTrip: Trip = { port: "", date: "", guests: "", arrivalTime: "", allAboardTime: "" };
const KEY = "csa-trip";

type Ctx = { trip: Trip; ready: boolean; updateTrip: (patch: Partial<Trip>) => void; clearTrip: () => void };
const TripContext = createContext<Ctx | null>(null);

function load(isPortSlug: (v: unknown) => boolean): Trip {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return emptyTrip;
    const parsed = JSON.parse(raw) as Partial<Trip>;
    return {
      port: isPortSlug(parsed.port) ? (parsed.port as string) : "",
      date: typeof parsed.date === "string" ? parsed.date : "",
      guests: typeof parsed.guests === "string" ? parsed.guests : "",
      arrivalTime: typeof parsed.arrivalTime === "string" ? parsed.arrivalTime : "",
      allAboardTime: typeof parsed.allAboardTime === "string" ? parsed.allAboardTime : "",
    };
  } catch {
    return emptyTrip;
  }
}

export function TripProvider({ children }: { children: React.ReactNode }) {
  const [trip, setTrip] = useState<Trip>(emptyTrip);
  const [ready, setReady] = useState(false);
  const { ports } = useSite();

  useEffect(() => {
    // Read once after hydration; sessionStorage is unavailable on the server.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTrip(load((v) => typeof v === "string" && ports.some((p) => p.slug === v)));
    setReady(true);
    // Read once after hydration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateTrip = useCallback((patch: Partial<Trip>) => {
    setTrip((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.sessionStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable: keep in memory only */
      }
      return next;
    });
  }, []);

  const clearTrip = useCallback(() => {
    setTrip(emptyTrip);
    try {
      window.sessionStorage.removeItem(KEY);
    } catch {}
  }, []);

  const value = useMemo(() => ({ trip, ready, updateTrip, clearTrip }), [trip, ready, updateTrip, clearTrip]);
  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip(): Ctx {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error("useTrip must be used inside TripProvider");
  return ctx;
}
