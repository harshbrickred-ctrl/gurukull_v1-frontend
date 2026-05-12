import {
  readSuperAdminRoles,
  type SuperAdminPermission,
  type SuperAdminRoleDefinition,
} from "./superAdminRolesStore";

export const SUPER_ADMIN_CURRENT_ROLE_KEY = "gurukull_super_admin_current_role_id_v1";
export const SUPER_ADMIN_CURRENT_ROLE_EVENT = "gurukull-super-admin-current-role-update";

export function readCurrentSuperAdminRoleId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SUPER_ADMIN_CURRENT_ROLE_KEY);
}

export function writeCurrentSuperAdminRoleId(roleId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SUPER_ADMIN_CURRENT_ROLE_KEY, roleId);
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_CURRENT_ROLE_EVENT));
}

export function resolveCurrentSuperAdminRole(): SuperAdminRoleDefinition | null {
  const roles = readSuperAdminRoles();
  const stored = readCurrentSuperAdminRoleId();
  if (stored) {
    const found = roles.find((r) => r.id === stored);
    if (found) return found;
  }
  const owner = roles.find((r) => r.code === "OWNER") ?? roles[0] ?? null;
  if (owner) writeCurrentSuperAdminRoleId(owner.id);
  return owner;
}

export function currentSuperAdminPermissions(): Set<SuperAdminPermission> {
  const role = resolveCurrentSuperAdminRole();
  return new Set(role?.permissions ?? []);
}

export function hasSuperAdminPermission(p: SuperAdminPermission): boolean {
  return currentSuperAdminPermissions().has(p);
}

/** Required permission to see a sidebar item; null = always visible. */
export function requiredSuperAdminPermissionForHref(href: string): SuperAdminPermission | null {
  if (href === "/super-admin") return null;
  if (href.startsWith("/super-admin/schools")) return "saas.tenants.read";
  if (href.startsWith("/super-admin/users")) return "saas.users.read";
  if (href.startsWith("/super-admin/roles")) return "saas.rbac.read";
  if (href.startsWith("/super-admin/billing")) return "saas.billing.read";
  if (href.startsWith("/super-admin/notifications")) return "saas.notifications.read";
  if (href.startsWith("/super-admin/support")) return "saas.support.read";
  if (href.startsWith("/super-admin/security")) return "saas.security.read";
  if (href.startsWith("/super-admin/settings")) return "saas.platform.read";
  return null;
}

/** Page guard: first permission that must be satisfied to view the route. */
export function pageGuardSuperAdminPermission(pathname: string): SuperAdminPermission | null {
  if (pathname === "/super-admin" || pathname === "/super-admin/") return null;
  if (pathname.startsWith("/super-admin/schools")) return "saas.tenants.read";
  if (pathname.startsWith("/super-admin/users")) return "saas.users.read";
  if (pathname.startsWith("/super-admin/roles")) return "saas.rbac.read";
  if (pathname.startsWith("/super-admin/billing")) return "saas.billing.read";
  if (pathname.startsWith("/super-admin/notifications")) return "saas.notifications.read";
  if (pathname.startsWith("/super-admin/support")) return "saas.support.read";
  if (pathname.startsWith("/super-admin/security")) return "saas.security.read";
  if (pathname.startsWith("/super-admin/settings")) return "saas.platform.read";
  return null;
}
