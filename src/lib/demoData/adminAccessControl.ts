import {
  readAdminRoles,
  type AdminPermission,
  type AdminRole,
} from "./adminRolesStore";

export const ADMIN_CURRENT_ROLE_KEY = "gurukull_admin_current_role_id_v1";
export const ADMIN_CURRENT_ROLE_EVENT = "gurukull-admin-current-role-update";

export function readCurrentAdminRoleId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_CURRENT_ROLE_KEY);
}

export function writeCurrentAdminRoleId(roleId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_CURRENT_ROLE_KEY, roleId);
  window.dispatchEvent(new CustomEvent(ADMIN_CURRENT_ROLE_EVENT));
}

export function resolveCurrentAdminRole(): AdminRole | null {
  const roles = readAdminRoles();
  const stored = readCurrentAdminRoleId();
  if (stored) {
    const found = roles.find((r) => r.id === stored);
    if (found) return found;
  }
  // Default to School Admin if present
  const fallback = roles.find((r) => r.code === "SCHOOL_ADMIN") ?? roles[0] ?? null;
  if (fallback) writeCurrentAdminRoleId(fallback.id);
  return fallback;
}

export function currentAdminPermissions(): Set<AdminPermission> {
  const role = resolveCurrentAdminRole();
  return new Set(role?.permissions ?? []);
}

export function hasAdminPermission(p: AdminPermission): boolean {
  return currentAdminPermissions().has(p);
}

export function requiredPermissionForAdminHref(href: string): AdminPermission | null {
  if (href.startsWith("/admin/students")) return "students.read";
  if (href.startsWith("/admin/teachers")) return "teachers.read";
  if (href.startsWith("/admin/classes")) return "classes.read";
  if (href.startsWith("/admin/attendance")) return "attendance.read";
  if (href.startsWith("/admin/fees")) return "fees.read";
  if (href.startsWith("/admin/events")) return "events.read";
  if (href.startsWith("/admin/leave")) return "leave.read";
  if (href.startsWith("/admin/meetings")) return "meetings.read";
  if (href.startsWith("/admin/announcements")) return "announcements.read";
  if (href.startsWith("/admin/messages")) return "messages.read";
  if (href.startsWith("/admin/staff")) return "staff.read";
  if (href.startsWith("/admin/roles")) return "roles.read";
  if (href.startsWith("/admin/settings")) return "settings.read";
  if (href === "/admin") return null;
  return null;
}

