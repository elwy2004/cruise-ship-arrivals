import { redirect } from "next/navigation";
import { getAdminUser } from "@/cms/session";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getAdminUser()) redirect("/admin");
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy-deep px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Cruise Ship Arrivals" width={640} height={406} className="mx-auto h-20 w-auto" />
        <h1 className="mt-6 text-center text-2xl">Sign in to the admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
