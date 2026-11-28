import type { Excursion, PortSlug } from "@/cms/types";
import { durationBands, experienceTypes, type DurationBand, type ExperienceType } from "@/content/taxonomy";

export type SortKey = "recommended" | "duration-asc" | "duration-desc" | "price-asc" | "price-desc";

/** Sort keys offered in the listing; labels come from the dictionary (`dict.sort[key]`). */
export function sortOptionsFor(list: Excursion[]): SortKey[] {
  // Price sorting is only offered when real prices exist.
  const hasPrices = list.some((e) => e.price !== null);
  return ["recommended", "duration-asc", "duration-desc", ...(hasPrices ? (["price-asc", "price-desc"] as const) : [])];
}
const allSortKeys: SortKey[] = ["recommended", "duration-asc", "duration-desc", "price-asc", "price-desc"];

export type Filters = {
  port: PortSlug | null;
  types: ExperienceType[];
  duration: DurationBand | null;
  sort: SortKey;
};

export const emptyFilters: Filters = { port: null, types: [], duration: null, sort: "recommended" };

type Params = Record<string, string | string[] | undefined> | URLSearchParams;

function read(params: Params, key: string): string[] {
  if (params instanceof URLSearchParams) return params.getAll(key);
  const v = params[key];
  return v === undefined ? [] : Array.isArray(v) ? v : [v];
}

export function parseFilters(params: Params, portSlugs: string[]): Filters {
  const port = read(params, "port")[0];
  const types = read(params, "type")
    .flatMap((t) => t.split(","))
    .filter((t): t is ExperienceType => experienceTypes.some((x) => x.slug === t));
  const duration = read(params, "duration")[0];
  const sort = read(params, "sort")[0];
  return {
    port: port && portSlugs.includes(port) ? port : null,
    types: [...new Set(types)],
    duration: durationBands.some((b) => b.slug === duration) ? (duration as DurationBand) : null,
    sort: allSortKeys.includes(sort as SortKey) ? (sort as SortKey) : "recommended",
  };
}

export function filtersToQuery(f: Filters): string {
  const q = new URLSearchParams();
  if (f.port) q.set("port", f.port);
  if (f.types.length) q.set("type", f.types.join(","));
  if (f.duration) q.set("duration", f.duration);
  if (f.sort !== "recommended") q.set("sort", f.sort);
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function activeFilterCount(f: Filters): number {
  return (f.port ? 1 : 0) + f.types.length + (f.duration ? 1 : 0);
}

/** `portOrder` lists port slugs in display order, for the "recommended" sort. */
export function applyFilters(f: Filters, list: Excursion[], portOrder: string[]): Excursion[] {
  const band = durationBands.find((b) => b.slug === f.duration);
  const result = list.filter(
    (e) =>
      (!f.port || e.port === f.port) &&
      (!f.types.length || f.types.some((t) => e.types.includes(t))) &&
      (!band || (e.duration.maxHours >= band.min && e.duration.maxHours <= band.max)),
  );
  const byDuration = (a: Excursion, b: Excursion) => a.duration.maxHours - b.duration.maxHours;
  const byPrice = (a: Excursion, b: Excursion) => (a.price?.from ?? Infinity) - (b.price?.from ?? Infinity);
  switch (f.sort) {
    case "duration-asc":
      return result.sort(byDuration);
    case "duration-desc":
      return result.sort((a, b) => byDuration(b, a));
    case "price-asc":
      return result.sort(byPrice);
    case "price-desc":
      return result.sort((a, b) => byPrice(b, a));
    default:
      return result.sort(
        (a, b) => Number(!!b.featured) - Number(!!a.featured) || portOrder.indexOf(a.port) - portOrder.indexOf(b.port),
      );
  }
}
