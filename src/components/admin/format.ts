/** Date and time in the admin, e.g. "23 Oct 2026, 18:40". Safe to use on the server and in the browser. */
export function formatWhen(iso: string | Date) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" });
}
