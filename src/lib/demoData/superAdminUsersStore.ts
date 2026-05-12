import { readSuperAdminSchools } from "./superAdminSchoolsStore";

export const SUPER_ADMIN_USERS_KEY = "gurukull_super_admin_users_v1";
export const SUPER_ADMIN_USERS_EVENT = "gurukull-super-admin-users-update";

export type GlobalUserRole =
  | "SUPER_ADMIN"
  | "SCHOOL_ADMIN"
  | "TEACHER"
  | "PARENT"
  | "STUDENT"
  | "ACCOUNTANT"
  | "RECEPTIONIST";

export type GlobalUserStatus = "ACTIVE" | "LOCKED" | "DISABLED";

export type SuperAdminUser = {
  id: string;
  schoolId: string | null; // null for SaaS owner accounts
  fullName: string;
  email: string;
  phone: string;
  role: GlobalUserRole;
  status: GlobalUserStatus;
  lastLoginISO: string | null;

  mustResetPassword: boolean;
  passwordResetIssuedAtISO: string | null;
  sessionsRevokedAtISO: string | null;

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

function normalizeEmail(v: string): string {
  return v.trim().toLowerCase();
}

export function seedSuperAdminUsers(): void {
  if (typeof window === "undefined") return;
  const existing = safeArray<SuperAdminUser>(localStorage.getItem(SUPER_ADMIN_USERS_KEY));
  if (existing.length > 0) return;

  const schools = readSuperAdminSchools();
  const now = nowISO();

  const users: SuperAdminUser[] = [];

  // SaaS owner account(s)
  users.push({
    id: makeId("usr"),
    schoolId: null,
    fullName: "Gurukull Super Admin",
    email: "superadmin@gurukull.com",
    phone: "+91-90000-00000",
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    lastLoginISO: now,
    mustResetPassword: false,
    passwordResetIssuedAtISO: null,
    sessionsRevokedAtISO: null,
    createdAtISO: now,
    updatedAtISO: now,
  });

  // Seed a small cross-tenant set of users per school.
  for (const s of schools) {
    const base = s.schoolName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 10);

    const mk = (u: Omit<SuperAdminUser, "id" | "createdAtISO" | "updatedAtISO">): SuperAdminUser => ({
      id: makeId("usr"),
      createdAtISO: now,
      updatedAtISO: now,
      ...u,
    });

    users.push(
      mk({
        schoolId: s.id,
        fullName: `${s.schoolName} Admin`,
        email: normalizeEmail(`admin@${base}.school`),
        phone: "+91-90000-10000",
        role: "SCHOOL_ADMIN",
        status: s.status === "SUSPENDED" ? "LOCKED" : "ACTIVE",
        lastLoginISO: s.status === "ACTIVE" ? now : null,
        mustResetPassword: false,
        passwordResetIssuedAtISO: null,
        sessionsRevokedAtISO: null,
      }),
      mk({
        schoolId: s.id,
        fullName: "Aarav Sharma",
        email: normalizeEmail(`teacher.aarav@${base}.school`),
        phone: "+91-90000-20000",
        role: "TEACHER",
        status: s.status === "ACTIVE" ? "ACTIVE" : "DISABLED",
        lastLoginISO: s.status === "ACTIVE" ? now : null,
        mustResetPassword: false,
        passwordResetIssuedAtISO: null,
        sessionsRevokedAtISO: null,
      }),
      mk({
        schoolId: s.id,
        fullName: "Meera Iyer",
        email: normalizeEmail(`accounts@${base}.school`),
        phone: "+91-90000-30000",
        role: "ACCOUNTANT",
        status: s.status === "ACTIVE" ? "ACTIVE" : "DISABLED",
        lastLoginISO: null,
        mustResetPassword: true,
        passwordResetIssuedAtISO: now,
        sessionsRevokedAtISO: null,
      }),
      mk({
        schoolId: s.id,
        fullName: "Riya Parent",
        email: normalizeEmail(`parent.riya@${base}.school`),
        phone: "+91-90000-40000",
        role: "PARENT",
        status: s.status === "ACTIVE" ? "ACTIVE" : "DISABLED",
        lastLoginISO: null,
        mustResetPassword: false,
        passwordResetIssuedAtISO: null,
        sessionsRevokedAtISO: null,
      }),
    );
  }

  localStorage.setItem(SUPER_ADMIN_USERS_KEY, JSON.stringify(users));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_USERS_EVENT));
}

export function readSuperAdminUsers(): SuperAdminUser[] {
  if (typeof window === "undefined") return [];
  seedSuperAdminUsers();
  const all = safeArray<SuperAdminUser>(localStorage.getItem(SUPER_ADMIN_USERS_KEY));
  return all.sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""));
}

export function writeSuperAdminUsers(next: SuperAdminUser[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SUPER_ADMIN_USERS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_USERS_EVENT));
}

export function upsertSuperAdminUser(next: SuperAdminUser): void {
  const all = readSuperAdminUsers();
  const now = nowISO();
  const updated = { ...next, updatedAtISO: now };
  const idx = all.findIndex((u) => u.id === updated.id);
  const out = idx >= 0 ? all.map((u) => (u.id === updated.id ? updated : u)) : [updated, ...all];
  writeSuperAdminUsers(out);
}

export function setUserStatus(userId: string, status: GlobalUserStatus): void {
  const all = readSuperAdminUsers();
  const now = nowISO();
  writeSuperAdminUsers(all.map((u) => (u.id === userId ? { ...u, status, updatedAtISO: now } : u)));
}

export function issuePasswordReset(userId: string): { tempPassword: string } {
  const all = readSuperAdminUsers();
  const now = nowISO();
  const tempPassword = `Temp-${Math.random().toString(36).slice(2, 6)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  writeSuperAdminUsers(
    all.map((u) =>
      u.id === userId
        ? {
            ...u,
            mustResetPassword: true,
            passwordResetIssuedAtISO: now,
            updatedAtISO: now,
          }
        : u,
    ),
  );
  return { tempPassword };
}

export function forceLogoutUser(userId: string): void {
  const all = readSuperAdminUsers();
  const now = nowISO();
  writeSuperAdminUsers(
    all.map((u) =>
      u.id === userId ? { ...u, sessionsRevokedAtISO: now, updatedAtISO: now } : u,
    ),
  );
}

export function usersSummary() {
  const all = readSuperAdminUsers();
  const total = all.length;
  const active = all.filter((u) => u.status === "ACTIVE").length;
  const locked = all.filter((u) => u.status === "LOCKED").length;
  const disabled = all.filter((u) => u.status === "DISABLED").length;
  const resetRequired = all.filter((u) => u.mustResetPassword).length;
  return { total, active, locked, disabled, resetRequired };
}

