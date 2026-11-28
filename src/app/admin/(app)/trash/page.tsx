import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { atLeast } from "@/cms/roles";
import { typeDef } from "@/cms/registry";
import { entryTitle } from "@/cms/service";
import { TrashView } from "@/components/admin/TrashView";

export const metadata = { title: "Trash" };

export default async function TrashPage() {
  const user = await requirePage("VIEWER");
  const [entries, media] = await Promise.all([
    db.entry.findMany({ where: { deletedAt: { not: null } }, orderBy: { deletedAt: "desc" } }),
    db.media.findMany({ where: { deletedAt: { not: null } }, orderBy: { deletedAt: "desc" } }),
  ]);
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl">Trash</h1>
        <p className="mt-1 text-slate-600">Deleted items are kept here and can be restored. Deleting permanently cannot be undone.</p>
      </div>
      <TrashView
        canEdit={atLeast(user.role, "EDITOR")}
        entries={entries.map((e) => ({ id: e.id, title: entryTitle(typeDef(e.type), e.draft, e.slug), kind: typeDef(e.type).singular, deletedAt: e.deletedAt!.toISOString() }))}
        media={media.map((m) => ({ id: m.id, title: ((m.alt as Record<string, string>).en || m.filename), kind: "Media file", deletedAt: m.deletedAt!.toISOString() }))}
      />
    </div>
  );
}
