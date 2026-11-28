/**
 * Time-ashore check.
 *
 * Compares the hours between a ship's arrival and all-aboard times with the
 * time an itinerary needs (`requiredTimeAshoreHours`, which already includes a
 * return margin). The result is guidance only: the site always states that the
 * team confirms feasibility against the ship's actual schedule before quoting.
 */

export type Feasibility = "fits" | "tight" | "too-short";

/** Parses "HH:MM" (24h). Returns minutes after midnight, or null. */
export function parseTime(value: string | undefined | null): number | null {
  if (!value) return null;
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Hours ashore between arrival and all-aboard on the same day. */
export function hoursAshore(arrival?: string | null, allAboard?: string | null): number | null {
  const a = parseTime(arrival);
  const b = parseTime(allAboard);
  if (a === null || b === null || b <= a) return null;
  return Math.round(((b - a) / 60) * 10) / 10;
}

export function assessFeasibility(available: number, required: number): Feasibility {
  if (available >= required) return "fits";
  if (available >= required - 1) return "tight";
  return "too-short";
}

export function formatHours(h: number): string {
  const whole = Math.floor(h);
  const mins = Math.round((h - whole) * 60);
  return mins ? `${whole} h ${mins} min` : `${whole} h`;
}
