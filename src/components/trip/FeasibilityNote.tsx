"use client";

import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { Excursion } from "@/cms/types";
import { assessFeasibility, formatHours, hoursAshore } from "@/lib/feasibility";
import { useDictionary } from "@/i18n/LocaleProvider";
import { useTrip } from "./TripContext";

const icons = { fits: CheckCircle2, tight: AlertTriangle, "too-short": XCircle };
const tones = {
  fits: "border-teal/40 bg-teal/5 text-teal-deep",
  tight: "border-champagne bg-champagne/10 text-[#7a5a1f]",
  "too-short": "border-alert/40 bg-alert/5 text-alert",
};

/** Guidance on whether an excursion suits the saved time ashore. Renders nothing until times are known. */
export function FeasibilityNote({ excursion, variant = "full" }: { excursion: Excursion; variant?: "full" | "chip" }) {
  const { trip } = useTrip();
  const t = useDictionary();
  const hours = hoursAshore(trip.arrivalTime, trip.allAboardTime);
  if (hours === null) return null;
  const result = assessFeasibility(hours, excursion.requiredTimeAshoreHours);
  const Icon = icons[result];
  const copy = t.feasibility[result];

  if (variant === "chip") {
    return (
      <p className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[0.82rem] font-semibold ${tones[result]}`}>
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {copy.label}
      </p>
    );
  }
  return (
    <div className={`border p-4 ${tones[result]}`} role="status">
      <p className="flex items-center gap-2 font-semibold">
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        {copy.label}
      </p>
      <p className="mt-1.5 text-[0.95rem] text-charcoal/90">
        {t.feasibility.detail(formatHours(hours), formatHours(excursion.requiredTimeAshoreHours))} {copy.text}
      </p>
    </div>
  );
}
