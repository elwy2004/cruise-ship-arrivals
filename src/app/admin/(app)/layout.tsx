import { requirePage } from "@/cms/session";
import { AdminShell } from "@/components/admin/AdminShell";

/** Admin pages are personal and read the session on every request. */
export const instant = false;

/** Every page in this group requires a signed-in, active admin account. */
export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePage("VIEWER");
  return <AdminShell user={{ name: user.name, email: user.email, role: user.role }}>{children}</AdminShell>;
}
