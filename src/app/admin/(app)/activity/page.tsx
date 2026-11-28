import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { formatWhen } from "@/components/admin/format";
import { AdminLink } from "@/components/admin/AdminShell";
import { isType } from "@/cms/registry";

export const metadata = { title: "Activity log" };

const PAGE = 50;

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  await requirePage("VIEWER");
  const sp = await searchParams;
  const page = Math.max(0, Number(sp.page) || 0);
  const who = typeof sp.who === "string" ? sp.who : "";
  const where = who ? { userEmail: who } : {};
  const [rows, total, people] = await Promise.all([
    db.activityLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: page * PAGE, take: PAGE }),
    db.activityLog.count({ where }),
    db.activityLog.findMany({ where: { userEmail: { not: null } }, distinct: ["userEmail"], select: { userEmail: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const link = (p: number) => `/admin/activity?page=${p}${who ? `&who=${encodeURIComponent(who)}` : ""}`;
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Activity log</h1>
          <p className="mt-1 text-slate-600">Who changed what, and when.</p>
        </div>
        <form className="flex items-center gap-2 text-[0.9rem]">
          <label htmlFor="who" className="text-slate-600">Person</label>
          <select id="who" name="who" defaultValue={who} className="rounded-md border border-slate-300 bg-white px-3 py-2">
            <option value="">Everyone</option>
            {people.map((p) => <option key={p.userEmail} value={p.userEmail!}>{p.userEmail}</option>)}
          </select>
          <button className="min-h-10 rounded-md bg-navy px-4 font-semibold text-white">Filter</button>
        </form>
      </div>
      <div className="relative overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[40rem] text-left text-[0.92rem]">
          <thead className="border-b border-slate-200 bg-slate-50 text-[0.8rem] uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">What</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatWhen(r.createdAt)}</td>
                <td className="px-4 py-3 text-slate-600">{r.userEmail ?? "System"}</td>
                <td className="px-4 py-3 text-slate-900">
                  {r.entityId && isType(r.entityType) && r.action !== "purge" ? (
                    <AdminLink href={`/admin/content/${r.entityType}/${r.entityId}`} className="hover:text-teal-deep hover:underline">{r.summary}</AdminLink>
                  ) : (
                    r.summary
                  )}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-500">No activity recorded.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-[0.9rem] text-slate-600">
          <span>Page {page + 1} of {pages}</span>
          <div className="flex gap-2">
            {page > 0 && <AdminLink href={link(page - 1)} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-semibold">Previous</AdminLink>}
            {page < pages - 1 && <AdminLink href={link(page + 1)} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-semibold">Next</AdminLink>}
          </div>
        </nav>
      )}
    </div>
  );
}
