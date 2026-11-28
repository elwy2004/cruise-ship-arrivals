"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { roleDescriptions, roleLabels, roles, type Role } from "@/cms/roles";
import { createUserAction, deleteUserAction, resetPasswordAction, updateUserAction } from "@/app/admin/actions";
import { Badge, Button, Modal, hint, input, label, useConfirm, useToast } from "./ui";
import { formatWhen } from "./format";

type U = { id: string; name: string; email: string; role: Role; disabled: boolean; createdAt: string; lastSeen: string | null };

function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function UsersManager({ users, meId }: { users: U[]; meId: string }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "EDITOR" as Role, password: "" });
  const [reset, setReset] = useState<{ user: U; password: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const done = (r: { ok: boolean; message?: string; error?: string }) => {
    if (r.ok) {
      if (r.message) toast(r.message);
      router.refresh();
      return true;
    }
    toast(r.error ?? "Something went wrong.", "error");
    return false;
  };

  return (
    <div className="space-y-4">
      <Button variant="primary" onClick={() => { setForm({ name: "", email: "", role: "EDITOR", password: generatePassword() }); setAdding(true); }}>Add user</Button>
      <ul className="grid gap-2 text-[0.85rem] text-slate-600 sm:grid-cols-3">
        {roles.slice().reverse().map((r) => <li key={r} className="rounded-md bg-white p-3 ring-1 ring-slate-200"><strong className="text-slate-900">{roleLabels[r]}:</strong> {roleDescriptions[r]}</li>)}
      </ul>
      <div className="relative overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[44rem] text-left text-[0.92rem]">
          <thead className="border-b border-slate-200 bg-slate-50 text-[0.8rem] uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Last active</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{u.name}{u.id === meId && <span className="font-normal text-slate-500"> (you)</span>}</p>
                  <p className="text-[0.82rem] text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <label className="sr-only" htmlFor={`role-${u.id}`}>Role for {u.email}</label>
                  <select
                    id={`role-${u.id}`}
                    className={`${input} w-auto py-1.5`}
                    value={u.role}
                    onChange={async (e) => done(await updateUserAction(u.id, { role: e.target.value, disabled: u.disabled }))}
                  >
                    {roles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3">{u.disabled ? <Badge tone="red">Disabled</Badge> : <Badge tone="green">Active</Badge>}</td>
                <td className="px-4 py-3 text-slate-600">{u.lastSeen ? formatWhen(u.lastSeen) : "Never"}</td>
                <td className="space-x-1 whitespace-nowrap px-4 py-3 text-right">
                  <Button size="sm" onClick={() => setReset({ user: u, password: generatePassword() })}>Reset password</Button>
                  {u.id !== meId && (
                    <>
                      <Button size="sm" onClick={async () => done(await updateUserAction(u.id, { role: u.role, disabled: !u.disabled }))}>{u.disabled ? "Enable" : "Disable"}</Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={async () => {
                          if (await confirm({ title: `Remove ${u.email}?`, text: "They lose access immediately. Their past activity stays in the log.", confirmLabel: "Remove user", danger: true })) {
                            done(await deleteUserAction(u.id));
                          }
                        }}
                      >
                        Remove
                      </Button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a user">
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const r = await createUserAction(form);
            setBusy(false);
            if (done(r)) setAdding(false);
          }}
        >
          <label className="block"><span className={label}>Name</span><input className={input} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="block"><span className={label}>Email</span><input type="email" className={input} required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="block">
            <span className={label}>Role</span>
            <select className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              {roles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
            </select>
            <span className={hint}>{roleDescriptions[form.role]}</span>
          </label>
          <label className="block">
            <span className={label}>Temporary password</span>
            <input className={`${input} font-mono`} minLength={12} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <span className={hint}>At least 12 characters. Give it to the person privately; they can change it under My account.</span>
          </label>
          <div className="flex justify-end gap-2"><Button onClick={() => setAdding(false)}>Cancel</Button><Button type="submit" variant="primary" busy={busy}>Add user</Button></div>
        </form>
      </Modal>

      <Modal open={!!reset} onClose={() => setReset(null)} title={`Reset password for ${reset?.user.email ?? ""}`}>
        {reset && (
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const r = await resetPasswordAction(reset.user.id, reset.password);
              setBusy(false);
              if (done(r)) setReset(null);
            }}
          >
            <label className="block">
              <span className={label}>New password</span>
              <input className={`${input} font-mono`} minLength={12} required value={reset.password} onChange={(e) => setReset({ ...reset, password: e.target.value })} />
              <span className={hint}>They will be signed out everywhere. Share the new password privately.</span>
            </label>
            <div className="flex justify-end gap-2"><Button onClick={() => setReset(null)}>Cancel</Button><Button type="submit" variant="primary" busy={busy}>Reset password</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
