import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { isType, typeDef } from "@/cms/registry";
import { entryTitle, singletonSlug } from "@/cms/service";
import { atLeast } from "@/cms/roles";
import { EntryTable } from "@/components/admin/EntryTable";

export async function generateMetadata({ params }: PageProps<"/admin/content/[type]">) {
  const { type } = await params;
  return { title: isType(type) ? typeDef(type).label : "Content" };
}

export default async function ContentList({ params }: PageProps<"/admin/content/[type]">) {
  const { type } = await params;
  if (!isType(type)) notFound();
  const def = typeDef(type);
  const user = await requirePage(type === "settings" ? "SUPER_ADMIN" : "VIEWER");

  if (def.kind === "singleton") {
    const entry = await db.entry.findFirst({ where: { type, slug: singletonSlug(), deletedAt: null }, select: { id: true } });
    if (entry) redirect(`/admin/content/${type}/${entry.id}`);
    redirect(`/admin/content/${type}/new`);
  }

  const entries = await db.entry.findMany({
    where: { type, deletedAt: null },
    orderBy: def.ordered ? [{ sortOrder: "asc" }, { createdAt: "asc" }] : [{ updatedAt: "desc" }],
  });
  const editors = await db.user.findMany({ where: { id: { in: entries.map((e) => e.updatedById).filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const rows = entries.map((e) => ({
    id: e.id,
    title: entryTitle(def, e.draft, e.slug),
    slug: e.slug,
    publishedSlug: e.publishedSlug,
    status: e.status,
    hasChanges: e.hasChanges,
    updatedAt: e.updatedAt.toISOString(),
    updatedBy: editors.find((u) => u.id === e.updatedById)?.name ?? null,
  }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl">{def.label}</h1>
        <p className="mt-1 text-slate-600">{def.description}</p>
      </div>
      <EntryTable
        type={type}
        singular={def.singular}
        ordered={!!def.ordered}
        livePathPrefix={def.path ? def.path("") : null}
        rows={rows}
        canEdit={atLeast(user.role, "EDITOR")}
      />
    </div>
  );
}
