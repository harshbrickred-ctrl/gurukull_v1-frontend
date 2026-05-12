export const ADMIN_ROLES_KEY = "gurukull_admin_roles_v1";
export const ADMIN_ROLES_EVENT = "gurukull-admin-roles-update";

export type AdminPermission =
  | "students.read"
  | "students.write"
  | "teachers.read"
  | "teachers.write"
  | "classes.read"
  | "classes.write"
  | "attendance.read"
  | "attendance.write"
  | "fees.read"
  | "fees.write"
  | "events.read"
  | "events.write"
  | "leave.read"
  | "leave.approve"
  | "meetings.read"
  | "meetings.approve"
  | "announcements.read"
  | "announcements.write"
  | "messages.read"
  | "messages.write"
  | "staff.read"
  | "staff.write"
  | "settings.read"
  | "settings.write"
  | "roles.read"
  | "roles.write";

export const ADMIN_PERMISSION_GROUPS: { label: string; perms: AdminPermission[] }[] = [
  { label: "Students", perms: ["students.read", "students.write"] },
  { label: "Teachers", perms: ["teachers.read", "teachers.write"] },
  { label: "Classes", perms: ["classes.read", "classes.write"] },
  { label: "Attendance", perms: ["attendance.read", "attendance.write"] },
  { label: "Fees", perms: ["fees.read", "fees.write"] },
  { label: "Events", perms: ["events.read", "events.write"] },
  { label: "Leave", perms: ["leave.read", "leave.approve"] },
  { label: "Meetings", perms: ["meetings.read", "meetings.approve"] },
  { label: "Announcements", perms: ["announcements.read", "announcements.write"] },
  { label: "Messages", perms: ["messages.read", "messages.write"] },
  { label: "Staff", perms: ["staff.read", "staff.write"] },
  { label: "Settings", perms: ["settings.read", "settings.write"] },
  { label: "Roles", perms: ["roles.read", "roles.write"] },
];

export type AdminRoleCode =
  | "SCHOOL_ADMIN"
  | "ACCOUNTANT"
  | "RECEPTIONIST"
  | "HR"
  | "TEACHER"
  | "PARENT"
  | "STUDENT";

export type AdminRole = {
  id: string;
  code: AdminRoleCode | string; // custom codes allowed
  name: string;
  description: string;
  permissions: AdminPermission[];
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

export function seedAdminRoles(): void {
  if (typeof window === "undefined") return;
  const existing = safeArray<AdminRole>(localStorage.getItem(ADMIN_ROLES_KEY));
  if (existing.length > 0) return;

  const now = nowISO();

  const allPerms = uniq(ADMIN_PERMISSION_GROUPS.flatMap((g) => g.perms));

  const mk = (x: Omit<AdminRole, "id" | "createdAtISO" | "updatedAtISO">): AdminRole => ({
    id: makeId("role"),
    createdAtISO: now,
    updatedAtISO: now,
    ...x,
    permissions: uniq(x.permissions).sort(),
  });

  const roles: AdminRole[] = [
    mk({
      code: "SCHOOL_ADMIN",
      name: "School Admin",
      description: "Full control inside one school (tenant).",
      permissions: allPerms,
      isSystem: true,
    }),
    mk({
      code: "ACCOUNTANT",
      name: "Accountant",
      description: "Fees, receipts, finance exports (within school).",
      permissions: [
        "fees.read",
        "fees.write",
        "students.read",
        "announcements.read",
        "messages.read",
        "settings.read",
      ],
      isSystem: true,
    }),
    mk({
      code: "RECEPTIONIST",
      name: "Receptionist",
      description: "Front-desk operations: messages, meetings visibility, basic student lookup.",
      permissions: [
        "students.read",
        "teachers.read",
        "meetings.read",
        "messages.read",
        "messages.write",
        "announcements.read",
      ],
      isSystem: true,
    }),
    mk({
      code: "HR",
      name: "HR",
      description: "Staff directory and leave oversight (within school).",
      permissions: ["staff.read", "staff.write", "leave.read", "settings.read"],
      isSystem: true,
    }),
  ];

  localStorage.setItem(ADMIN_ROLES_KEY, JSON.stringify(roles));
  window.dispatchEvent(new CustomEvent(ADMIN_ROLES_EVENT));
}

export function readAdminRoles(): AdminRole[] {
  if (typeof window === "undefined") return [];
  seedAdminRoles();
  const all = safeArray<AdminRole>(localStorage.getItem(ADMIN_ROLES_KEY));
  return all.sort((a, b) => a.name.localeCompare(b.name));
}

export function writeAdminRoles(next: AdminRole[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_ROLES_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(ADMIN_ROLES_EVENT));
}

export function upsertAdminRole(next: AdminRole): void {
  const all = readAdminRoles();
  const now = nowISO();
  const updated: AdminRole = { ...next, updatedAtISO: now, permissions: uniq(next.permissions).sort() };
  const idx = all.findIndex((r) => r.id === updated.id);
  const out = idx >= 0 ? all.map((r) => (r.id === updated.id ? updated : r)) : [updated, ...all];
  writeAdminRoles(out);
}

export function createAdminRoleDraft(): AdminRole {
  const now = nowISO();
  return {
    id: makeId("role"),
    code: "CUSTOM",
    name: "",
    description: "",
    permissions: ["roles.read"],
    isSystem: false,
    createdAtISO: now,
    updatedAtISO: now,
  };
}

export function deleteAdminRole(id: string): void {
  const all = readAdminRoles();
  const target = all.find((r) => r.id === id);
  if (target?.isSystem) return;
  writeAdminRoles(all.filter((r) => r.id !== id));
}

