export const SUPER_ADMIN_SCHOOLS_KEY = "gurukull_super_admin_schools_v1";
export const SUPER_ADMIN_SCHOOLS_EVENT = "gurukull-super-admin-schools-update";

export type SchoolTenantStatus = "ACTIVE" | "SUSPENDED" | "INACTIVE";

export type SuperAdminSchoolTenant = {
  id: string;
  schoolName: string;
  logoDataUrl: string | null;
  address: string;
  city: string;
  state: string;
  country: string;
  planCode: "TRIAL" | "BASIC" | "PRO" | "ENTERPRISE";
  status: SchoolTenantStatus;
  activeUsers: number;
  expiryISO: string; // YYYY-MM-DD
  storageUsedGB: number;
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

function withinDays(iso: string, days: number): boolean {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return false;
  const diff = t - Date.now();
  return diff >= 0 && diff <= days * 24 * 60 * 60 * 1000;
}

export function seedSuperAdminSchools(): void {
  if (typeof window === "undefined") return;
  const existing = safeArray<SuperAdminSchoolTenant>(
    localStorage.getItem(SUPER_ADMIN_SCHOOLS_KEY),
  );
  if (existing.length > 0) return;

  const base: Omit<SuperAdminSchoolTenant, "id" | "createdAtISO" | "updatedAtISO">[] = [
    {
      schoolName: "Springfield Public School",
      logoDataUrl: null,
      address: "21 Green Avenue, Near City Stadium",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      planCode: "PRO",
      status: "ACTIVE",
      activeUsers: 84,
      expiryISO: "2026-12-31",
      storageUsedGB: 6.4,
    },
    {
      schoolName: "Lakeview International",
      logoDataUrl: null,
      address: "5 Lake Road, Sector 9",
      city: "Gurugram",
      state: "Haryana",
      country: "India",
      planCode: "BASIC",
      status: "ACTIVE",
      activeUsers: 33,
      expiryISO: "2026-06-15",
      storageUsedGB: 2.1,
    },
    {
      schoolName: "St. Mary’s Convent",
      logoDataUrl: null,
      address: "Church Street, Old Town",
      city: "Kochi",
      state: "Kerala",
      country: "India",
      planCode: "TRIAL",
      status: "ACTIVE",
      activeUsers: 9,
      expiryISO: "2026-05-20",
      storageUsedGB: 0.6,
    },
    {
      schoolName: "North Ridge Academy",
      logoDataUrl: null,
      address: "88 Ridge View, Block C",
      city: "Jaipur",
      state: "Rajasthan",
      country: "India",
      planCode: "PRO",
      status: "SUSPENDED",
      activeUsers: 0,
      expiryISO: "2026-04-30",
      storageUsedGB: 8.9,
    },
  ];

  const seeded: SuperAdminSchoolTenant[] = base.map((b) => ({
    id: makeId("sch"),
    ...b,
    createdAtISO: nowISO(),
    updatedAtISO: nowISO(),
  }));

  localStorage.setItem(SUPER_ADMIN_SCHOOLS_KEY, JSON.stringify(seeded));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_SCHOOLS_EVENT));
}

export function readSuperAdminSchools(): SuperAdminSchoolTenant[] {
  if (typeof window === "undefined") return [];
  seedSuperAdminSchools();
  return safeArray<SuperAdminSchoolTenant>(
    localStorage.getItem(SUPER_ADMIN_SCHOOLS_KEY),
  ).sort((a, b) => a.schoolName.localeCompare(b.schoolName));
}

export function writeSuperAdminSchools(next: SuperAdminSchoolTenant[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SUPER_ADMIN_SCHOOLS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_SCHOOLS_EVENT));
}

export function createSchoolTenant(
  input: Omit<
    SuperAdminSchoolTenant,
    "id" | "createdAtISO" | "updatedAtISO" | "activeUsers" | "storageUsedGB"
  > & { activeUsers?: number; storageUsedGB?: number },
): SuperAdminSchoolTenant {
  const now = nowISO();
  return {
    id: makeId("sch"),
    createdAtISO: now,
    updatedAtISO: now,
    activeUsers: input.activeUsers ?? 0,
    storageUsedGB: input.storageUsedGB ?? 0,
    ...input,
  };
}

export function upsertSchoolTenant(next: SuperAdminSchoolTenant): void {
  const all = readSuperAdminSchools();
  const now = nowISO();
  const updated: SuperAdminSchoolTenant = { ...next, updatedAtISO: now };
  const idx = all.findIndex((s) => s.id === updated.id);
  const out = idx >= 0 ? all.map((s) => (s.id === updated.id ? updated : s)) : [updated, ...all];
  writeSuperAdminSchools(out);
}

export function setSchoolTenantStatus(id: string, status: SchoolTenantStatus): void {
  const all = readSuperAdminSchools();
  const out = all.map((s) => (s.id === id ? { ...s, status, updatedAtISO: nowISO() } : s));
  writeSuperAdminSchools(out);
}

export function deleteSchoolTenant(id: string): void {
  const all = readSuperAdminSchools();
  writeSuperAdminSchools(all.filter((s) => s.id !== id));
}

export function schoolsSummary() {
  const all = readSuperAdminSchools();
  const total = all.length;
  const active = all.filter((s) => s.status === "ACTIVE").length;
  const suspended = all.filter((s) => s.status === "SUSPENDED").length;
  const inactive = all.filter((s) => s.status === "INACTIVE").length;
  const expiring7d = all.filter((s) => withinDays(s.expiryISO, 7)).length;
  const expiring30d = all.filter((s) => withinDays(s.expiryISO, 30)).length;
  const users = all.reduce((sum, s) => sum + (s.activeUsers || 0), 0);
  const storageGB = all.reduce((sum, s) => sum + (s.storageUsedGB || 0), 0);
  return {
    total,
    active,
    suspended,
    inactive,
    expiring7d,
    expiring30d,
    users,
    storageGB,
  };
}

