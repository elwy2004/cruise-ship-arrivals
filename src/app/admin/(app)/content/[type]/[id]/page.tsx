import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { isType, typeDef } from "@/cms/registry";
import { withDefaults } from "@/cms/fields";
import { atLeast } from "@/cms/roles";
import { entryTitle } from "@/cms/service";
import { mediaOptions, referenceOptions } from "@/cms/editor-data";
import { EntryEditor } from "@/components/admin/editor/EntryEditor";

export async function generateMetadata({ params }: PageProps<"/admin/content/[type]/[id]">) {
  const { type, id } = await params;
  if (!isType(type)) return { title: "Edit" };
  const entry = await db.entry.findUnique({ where: { id }, select: { draft: true, slug: true } });
  return { title: entry ? `Edit: ${entryTitle(typeDef(type), entry.draft, entry.slug)}` : "Edit" };
}

export default async function EditEntry({ params }: PageProps<"/admin/content/[type]/[id]">) {
  const { type, id } = await params;
  if (!isType(type)) notFound();
  const user = await requirePage(type === "settings" ? "SUPER_ADMIN" : "VIEWER");
  const def = typeDef(type);
  const entry = await db.entry.findUnique({ where: { id } });
  if (!entry || entry.type !== type) notFound();

  const [media, refs, revisions] = await Promise.all([
    mediaOptions(),
    referenceOptions(def.fields, def.fields.some((f) => f.kind === "sections")),
    db.revision.findMany({ where: { entryId: id }, orderBy: { createdAt: "desc" }, take: 40, select: { id: true, version: true, kind: true, createdAt: true, userId: true } }),
  ]);
  const people = await db.user.findMany({
    where: { id: { in: [...revisions.map((r) => r.userId), entry.updatedById].filter((x): x is string => !!x) } },
    select: { id: true, name: true },
  });
  const nameOf = (uid: string | null) => people.find((p) => p.id === uid)?.name ?? (uid ? "A former user" : "System");

  return (
    <EntryEditor
      key={`${entry.id}-${entry.version}`}
      typeDef={{ type: def.type, label: def.label, singular: def.singular, kind: def.kind, slugged: !!def.slugged, livePath: def.path ? def.path(entry.publishedSlug ?? entry.slug) : null, pathPrefix: def.path ? def.path("") : null }}
      entry={{
        id: entry.id,
        slug: entry.slug,
        publishedSlug: entry.publishedSlug,
        status: entry.status,
        hasChanges: entry.hasChanges,
        version: entry.version,
        deleted: !!entry.deletedAt,
        title: entryTitle(def, entry.draft, entry.slug),
        updatedAt: entry.updatedAt.toISOString(),
        updatedBy: nameOf(entry.updatedById),
        data: withDefaults(def.fields, entry.draft),
      }}
      revisions={revisions.map((r) => ({ id: r.id, version: r.version, kind: r.kind, createdAt: r.createdAt.toISOString(), by: nameOf(r.userId) }))}
      media={media}
      refs={refs}
      canEdit={atLeast(user.role, "EDITOR") && !entry.deletedAt}
    />
  );
}
