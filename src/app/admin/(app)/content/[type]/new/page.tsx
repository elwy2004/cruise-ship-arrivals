import { notFound } from "next/navigation";
import { requirePage } from "@/cms/session";
import { isType, typeDef } from "@/cms/registry";
import { emptyObject } from "@/cms/fields";
import { mediaOptions, referenceOptions } from "@/cms/editor-data";
import { EntryEditor } from "@/components/admin/editor/EntryEditor";

export async function generateMetadata({ params }: PageProps<"/admin/content/[type]/new">) {
  const { type } = await params;
  return { title: isType(type) ? `New ${typeDef(type).singular.toLowerCase()}` : "New" };
}

export default async function NewEntry({ params }: PageProps<"/admin/content/[type]/new">) {
  const { type } = await params;
  if (!isType(type)) notFound();
  await requirePage(type === "settings" ? "SUPER_ADMIN" : "EDITOR");
  const def = typeDef(type);
  const [media, refs] = await Promise.all([mediaOptions(), referenceOptions(def.fields, def.fields.some((f) => f.kind === "sections"))]);
  return (
    <EntryEditor
      typeDef={{ type: def.type, label: def.label, singular: def.singular, kind: def.kind, slugged: !!def.slugged, livePath: null, pathPrefix: def.path ? def.path("") : null }}
      entry={null}
      initialData={emptyObject(def.fields)}
      revisions={[]}
      media={media}
      refs={refs}
      canEdit
    />
  );
}
