import type { Excursion } from "./types";

/** Same port first, then shared experience types. */
export function relatedExcursions(excursion: Excursion, all: Excursion[], limit = 3): Excursion[] {
  return all
    .filter((e) => e.slug !== excursion.slug)
    .map((e) => ({ e, score: (e.port === excursion.port ? 10 : 0) + e.types.filter((t) => excursion.types.includes(t)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ e }) => e);
}
