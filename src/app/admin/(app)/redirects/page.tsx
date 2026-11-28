import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { RedirectsManager } from "@/components/admin/RedirectsManager";

export const metadata = { title: "Redirects" };

export default async function RedirectsPage() {
  await requirePage("SUPER_ADMIN");
  const rows = await db.redirect.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl">Redirects</h1>
        <p className="mt-1 text-slate-600">
          Send visitors from an old address to a new one. They are added automatically when you change a published URL, and apply in every language.
        </p>
      </div>
      <RedirectsManager rows={rows.map((r) => ({ id: r.id, fromPath: r.fromPath, toPath: r.toPath, permanent: r.permanent, createdAt: r.createdAt.toISOString() }))} />
    </div>
  );
}
