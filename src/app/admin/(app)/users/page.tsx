import { db } from "@/lib/db";
import { requirePage } from "@/cms/session";
import { UsersManager } from "@/components/admin/UsersManager";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requirePage("SUPER_ADMIN");
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" }, include: { sessions: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 } } });
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl">Users</h1>
        <p className="mt-1 text-slate-600">Who can sign in to this dashboard, and what they can do.</p>
      </div>
      <UsersManager
        meId={me.id}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          disabled: u.disabled,
          createdAt: u.createdAt.toISOString(),
          lastSeen: u.sessions[0]?.updatedAt.toISOString() ?? null,
        }))}
      />
    </div>
  );
}
