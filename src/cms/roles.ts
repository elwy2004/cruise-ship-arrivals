/** Admin roles, lowest to highest. Shared by server checks and the admin UI. */
export const roles = ["VIEWER", "EDITOR", "SUPER_ADMIN"] as const;
export type Role = (typeof roles)[number];

export const roleLabels: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};

export const roleDescriptions: Record<Role, string> = {
  SUPER_ADMIN: "Manages content, settings, redirects and users.",
  EDITOR: "Manages content and media. Cannot manage users or site security settings.",
  VIEWER: "Read-only access to the dashboard.",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (roles as readonly string[]).includes(value);
}

/** True when `role` is at least `min`. */
export function atLeast(role: Role, min: Role): boolean {
  return roles.indexOf(role) >= roles.indexOf(min);
}
