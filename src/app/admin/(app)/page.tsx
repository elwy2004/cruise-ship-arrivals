import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { types } from "@/cms/registry";
import { entryTitle } from "@/cms/service";
import { AdminLink } from "@/components/admin/AdminShell";
import { Badge } from "@/components/admin/ui";
import { formatWhen } from "@/components/admin/format";

export const metadata = { title: "Dashboard" };

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const user = await requirePage("VIEWER");
  const denied = (await searchParams).denied;
  const [byType, changed, trashed, media, recent, changedList] = await Promise.all([
    db.entry.groupBy({ by: ["type", "status"], where: { deletedAt: null }, _count: true }),
    db.entry.count({ where: { deletedAt: null, status: "PUBLISHED", hasChanges: true } }),
    db.entry.count({ where: { deletedAt: { not: null } } }),
    db.media.count({ where: { deletedAt: null } }),
    db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
    db.entry.findMany({
      where: { deletedAt: null, OR: [{ status: "DRAFT" }, { hasChanges: true, status: "PUBLISHED" }] },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
  ]);
  const count = (type: string, status?: string) =>
    byType.filter((g) => g.type === type && (!status || g.status === status)).reduce((n, g) => n + g._count, 0);
  const cards = types.filter((t) => t.kind === "collection");

  return (
    <div className="space-y-8">
      {denied && (
        <p role="alert" className="rounded-md bg-amber-50 px-4 py-3 text-[0.92rem] text-amber-900">
          Your role ({user.role.replace("_", " ").toLowerCase()}) does not have access to that page.
        </p>
      )}
      <div>
        <h1 className="text-3xl">Welcome, {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-slate-600">Manage the website’s content. Drafts stay private until you publish them.</p>
      </div>

      <section aria-labelledby="totals">
        <h2 id="totals" className="sr-only">Content totals</h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((t) => (
            <li key={t.type}>
              <AdminLink href={`/admin/content/${t.type}`} className="block rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow">
                <p className="text-[0.85rem] font-semibold text-slate-500">{t.label}</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">{count(t.type)}</p>
                <p className="mt-1 text-[0.82rem] text-slate-500">
                  {count(t.type, "PUBLISHED")} published · {count(t.type, "DRAFT")} draft
                </p>
              </AdminLink>
            </li>
          ))}
          <li>
            <AdminLink href="/admin/media" className="block rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:shadow">
              <p className="text-[0.85rem] font-semibold text-slate-500">Media files</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{media}</p>
            </AdminLink>
          </li>
          <li>
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[0.85rem] font-semibold text-slate-500">Published with unpublished changes</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{changed}</p>
            </div>
          </li>
          <li>
            <AdminLink href="/admin/trash" className="block rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:shadow">
              <p className="text-[0.85rem] font-semibold text-slate-500">In the trash</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{trashed}</p>
            </AdminLink>
          </li>
        </ul>
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <section aria-labelledby="pending" className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <h2 id="pending" className="border-b border-slate-200 px-5 py-3 text-lg">Waiting to be published</h2>
          {changedList.length ? (
            <ul className="divide-y divide-slate-100">
              {changedList.map((e) => {
                const def = types.find((t) => t.type === e.type)!;
                return (
                  <li key={e.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <AdminLink href={`/admin/content/${e.type}/${e.id}`} className="block truncate font-semibold text-slate-900 hover:text-teal-deep">
                        {entryTitle(def, e.draft, e.slug)}
                      </AdminLink>
                      <p className="text-[0.8rem] text-slate-500">{def.singular} · edited {formatWhen(e.updatedAt)}</p>
                    </div>
                    {e.status === "DRAFT" ? <Badge>Draft</Badge> : <Badge tone="amber">Changes</Badge>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-6 text-slate-500">Everything is published.</p>
          )}
        </section>

        <section aria-labelledby="recent" className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
            <h2 id="recent" className="text-lg">Recent activity</h2>
            <AdminLink href="/admin/activity" className="text-[0.85rem] font-semibold text-teal-deep hover:underline">View all</AdminLink>
          </div>
          {recent.length ? (
            <ul className="divide-y divide-slate-100">
              {recent.map((a) => (
                <li key={a.id} className="px-5 py-3">
                  <p className="text-[0.92rem] text-slate-900">{a.summary}</p>
                  <p className="text-[0.78rem] text-slate-500">{a.userEmail ?? "System"} · {formatWhen(a.createdAt)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-slate-500">No activity yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
