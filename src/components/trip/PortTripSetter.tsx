"use client";

import { useEffect } from "react";
import type { PortSlug } from "@/cms/types";
import { useTrip } from "./TripContext";

/** Visiting a port page selects that port for the visitor's trip. */
export function PortTripSetter({ port }: { port: PortSlug }) {
  const { ready, trip, updateTrip } = useTrip();
  useEffect(() => {
    if (ready && trip.port !== port) updateTrip({ port });
  }, [ready, port, trip.port, updateTrip]);
  return null;
}
