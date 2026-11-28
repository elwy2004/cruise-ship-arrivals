import { SetupForm } from "@/components/admin/SetupForm";

export const metadata = { title: "Choose your password" };

export default function SetupPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy-deep px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Cruise Ship Arrivals" width={640} height={406} className="mx-auto h-20 w-auto" />
        <h1 className="mt-6 text-center text-2xl">Choose your password</h1>
        <SetupForm />
      </div>
    </main>
  );
}
