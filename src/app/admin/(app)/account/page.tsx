import { requirePage } from "@/cms/session";
import { roleDescriptions, roleLabels } from "@/cms/roles";
import { AccountForm } from "@/components/admin/AccountForm";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requirePage("VIEWER");
  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl">My account</h1>
        <p className="mt-1 text-slate-600">{user.name} · {user.email}</p>
        <p className="mt-1 text-[0.9rem] text-slate-600"><strong>{roleLabels[user.role]}:</strong> {roleDescriptions[user.role]}</p>
      </div>
      <AccountForm />
    </div>
  );
}
