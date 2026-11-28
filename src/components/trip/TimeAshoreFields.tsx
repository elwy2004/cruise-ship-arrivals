"use client";

import { useId } from "react";
import { hoursAshore, formatHours } from "@/lib/feasibility";
import { useTrip } from "./TripContext";
import { useDictionary } from "@/i18n/LocaleProvider";

/** Arrival and all-aboard inputs that update the saved trip. */
export function TimeAshoreFields({ compact = false }: { compact?: boolean }) {
  const { trip, updateTrip } = useTrip();
  const t = useDictionary();
  const id = useId();
  const hours = hoursAshore(trip.arrivalTime, trip.allAboardTime);
  const invalid = trip.arrivalTime && trip.allAboardTime && hours === null;
  const label = compact ? "block text-[0.9rem] font-semibold text-navy mb-1" : "field-label";
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${id}-arr`} className={label}>{t.timeAshore.arrives}</label>
          <input
            id={`${id}-arr`}
            type="time"
            className="control"
            value={trip.arrivalTime}
            onChange={(e) => updateTrip({ arrivalTime: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor={`${id}-aa`} className={label}>{t.timeAshore.allAboard}</label>
          <input
            id={`${id}-aa`}
            type="time"
            className="control"
            value={trip.allAboardTime}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={`${id}-out`}
            onChange={(e) => updateTrip({ allAboardTime: e.target.value })}
          />
        </div>
      </div>
      <p id={`${id}-out`} className="mt-2 text-[0.9rem] text-slate" aria-live="polite">
        {hours !== null
          ? t.timeAshore.about(formatHours(hours))
          : invalid
            ? t.timeAshore.invalid
            : t.timeAshore.hint}
      </p>
    </div>
  );
}
