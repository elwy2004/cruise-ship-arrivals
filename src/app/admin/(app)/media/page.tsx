import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { atLeast } from "@/cms/roles";
import { MediaLibrary } from "@/components/admin/media/MediaLibrary";

export const metadata = { title: "Media library" };

export default async function MediaPage() {
  const user = await requirePage("VIEWER");
  const [rows, usage] = await Promise.all([
    db.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } }),
    db.mediaUsage.groupBy({ by: ["mediaId"], where: { entry: { deletedAt: null } }, _count: true }),
  ]);
  const counts = Object.fromEntries(usage.map((u) => [u.mediaId, u._count]));
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl">Media library</h1>
        <p className="mt-1 text-slate-600">Photos, documents and videos used on the website. Alt text and captions can be written in all three languages.</p>
      </div>
      <MediaLibrary
        canEdit={atLeast(user.role, "EDITOR")}
        items={rows.map((m) => ({
          id: m.id,
          url: m.url,
          filename: m.filename,
          mimeType: m.mimeType,
          size: m.size,
          width: m.width,
          height: m.height,
          alt: m.alt as Record<string, string>,
          caption: m.caption as Record<string, string>,
          photographer: m.photographer ?? "",
          sourceUrl: m.sourceUrl ?? "",
          license: m.license,
          position: m.position ?? "",
          storage: m.storage,
          createdAt: m.createdAt.toISOString(),
          uses: counts[m.id] ?? 0,
        }))}
      />
    </div>
  );
}
