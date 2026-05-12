export const SUPER_ADMIN_ROLES_KEY = "gurukull_super_admin_roles_v1";
export const SUPER_ADMIN_ROLES_EVENT = "gurukull-super-admin-roles-update";

/** Platform-wide (SaaS) permissions — not tenant / school scopes. */
export type SuperAdminPermission =
  | "saas.dashboard.read"
  | "saas.tenants.read"
  | "saas.tenants.write"
  | "saas.users.read"
  | "saas.users.write"
  | "saas.rbac.read"
  | "saas.rbac.write"
  | "saas.billing.read"
  | "saas.billing.write"
  | "saas.notifications.read"
  | "saas.notifications.write"
  | "saas.support.read"
  | "saas.support.write"
  | "saas.security.read"
  | "saas.security.write"
  | "saas.platform.read"
  | "saas.platform.write";

export const SUPER_ADMIN_PERMISSION_GROUPS: { label: string; perms: SuperAdminPermission[] }[] =
  [
    { label: "Dashboard", perms: ["saas.dashboard.read"] },
    {
      label: "Tenants (schools)",
      perms: ["saas.tenants.read", "saas.tenants.write"],
    },
    {
      label: "Global users",
      perms: ["saas.users.read", "saas.users.write"],
    },
    {
      label: "Platform RBAC",
      perms: ["saas.rbac.read", "saas.rbac.write"],
    },
    {
      label: "Billing",
      perms: ["saas.billing.read", "saas.billing.write"],
    },
    {
      label: "Notifications",
      perms: ["saas.notifications.read", "saas.notifications.write"],
    },
    {
      label: "Support",
      perms: ["saas.support.read", "saas.support.write"],
    },
    {
      label: "Security",
      perms: ["saas.security.read", "saas.security.write"],
    },
    {
      label: "Platform settings",
      perms: ["saas.platform.read", "saas.platform.write"],
    },
  ];

export type SuperAdminRoleDefinition = {
  id: string;
  code: string;
  name: string;
  description: string;
  permissions: SuperAdminPermission[];
  isSystem: boolean;
  createdAtISO: string;
  updatedAtISO: string;
};

function nowISO(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `${prefix}_${crypto.randomUUID()}`
    : `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function safeArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export function seedSuperAdminRoles(): void {
  if (typeof window === "undefined") return;
  const existing = safeArray<SuperAdminRoleDefinition>(
    localStorage.getItem(SUPER_ADMIN_ROLES_KEY),
  );
  if (existing.length > 0) return;

  const now = nowISO();
  const all = uniq(SUPER_ADMIN_PERMISSION_GROUPS.flatMap((g) => g.perms));

  const mk = (
    x: Omit<SuperAdminRoleDefinition, "id" | "createdAtISO" | "updatedAtISO">,
  ): SuperAdminRoleDefinition => ({
    id: makeId("srole"),
    createdAtISO: now,
    updatedAtISO: now,
    ...x,
    permissions: uniq(x.permissions).sort(),
  });

  const roles: SuperAdminRoleDefinition[] = [
    mk({
      code: "OWNER",
      name: "Platform owner",
      description: "God-level SaaS operator: tenants, billing, security, RBAC.",
      permissions: all,
      isSystem: true,
    }),
    mk({
      code: "BILLING",
      name: "Billing ops",
      description: "Plans, invoicing, payment health; read-only tenants for context.",
      permissions: uniq([
        "saas.dashboard.read",
        "saas.tenants.read",
        "saas.billing.read",
        "saas.billing.write",
      ]),
      isSystem: true,
    }),
    mk({
      code: "SUPPORT",
      name: "Support lead",
      description: "Help schools: users, tickets, broadcasts; tenant read-only.",
      permissions: uniq([
        "saas.dashboard.read",
        "saas.tenants.read",
        "saas.users.read",
        "saas.users.write",
        "saas.support.read",
        "saas.support.write",
        "saas.notifications.read",
        "saas.notifications.write",
      ]),
      isSystem: true,
    }),
    mk({
      code: "SECURITY",
      name: "Security analyst",
      description: "Logins, sessions, audit trails; escalate tenant issues.",
      permissions: uniq([
        "saas.dashboard.read",
        "saas.tenants.read",
        "saas.security.read",
        "saas.security.write",
      ]),
      isSystem: true,
    }),
    mk({
      code: "PLATFORM",
      name: "Platform engineer",
      description: "Global config, integrations, feature flags.",
      permissions: uniq([
        "saas.dashboard.read",
        "saas.tenants.read",
        "saas.platform.read",
        "saas.platform.write",
      ]),
      isSystem: true,
    }),
  ];

  localStorage.setItem(SUPER_ADMIN_ROLES_KEY, JSON.stringify(roles));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_ROLES_EVENT));
}

export function readSuperAdminRoles(): SuperAdminRoleDefinition[] {
  if (typeof window === "undefined") return [];
  seedSuperAdminRoles();
  const list = safeArray<SuperAdminRoleDefinition>(
    localStorage.getItem(SUPER_ADMIN_ROLES_KEY),
  );
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export function writeSuperAdminRoles(next: SuperAdminRoleDefinition[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SUPER_ADMIN_ROLES_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_ROLES_EVENT));
}

export function upsertSuperAdminRole(next: SuperAdminRoleDefinition): void {
  const all = readSuperAdminRoles();
  const now = nowISO();
  const updated: SuperAdminRoleDefinition = {
    ...next,
    updatedAtISO: now,
    permissions: uniq(next.permissions).sort(),
  };
  const idx = all.findIndex((r) => r.id === updated.id);
  const out = idx >= 0 ? all.map((r) => (r.id === updated.id ? updated : r)) : [updated, ...all];
  writeSuperAdminRoles(out);
}

export function deleteSuperAdminRole(id: string): void {
  const all = readSuperAdminRoles();
  const target = all.find((r) => r.id === id);
  if (target?.isSystem) return;
  writeSuperAdminRoles(all.filter((r) => r.id !== id));
}

export function createSuperAdminRoleDraft(): SuperAdminRoleDefinition {
  const now = nowISO();
  return {
    id: makeId("srole"),
    code: "CUSTOM",
    name: "",
    description: "",
    permissions: ["saas.rbac.read"],
    isSystem: false,
    createdAtISO: now,
    updatedAtISO: now,
  };
}

export function superAdminRolesSummary(): {
  total: number;
  system: number;
  custom: number;
  avgPerms: number;
} {
  const all = readSuperAdminRoles();
  const total = all.length;
  const system = all.filter((r) => r.isSystem).length;
  const custom = total - system;
  const avgPerms =
    total === 0 ? 0 : Math.round(all.reduce((s, r) => s + r.permissions.length, 0) / total);
  return { total, system, custom, avgPerms };
}
