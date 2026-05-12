import { readSuperAdminSchools, type SuperAdminSchoolTenant } from "./superAdminSchoolsStore";

export const SUPER_ADMIN_NOTIFICATIONS_KEY = "gurukull_super_admin_notifications_v1";
export const SUPER_ADMIN_NOTIFICATIONS_EVENT = "gurukull-super-admin-notifications-update";

export type BroadcastChannel = "IN_APP" | "EMAIL" | "SMS" | "PUSH";
export type BroadcastPriority = "INFO" | "IMPORTANT" | "URGENT";
export type BroadcastStatus = "DRAFT" | "SCHEDULED" | "SENT" | "CANCELLED";

export type BroadcastAudience =
  | { kind: "ALL_SCHOOLS" }
  | { kind: "PLANS"; planCodes: Array<SuperAdminSchoolTenant["planCode"]> }
  | { kind: "SCHOOLS"; schoolIds: string[] };

export type SuperAdminBroadcast = {
  id: string;
  title: string;
  message: string;
  channels: BroadcastChannel[];
  priority: BroadcastPriority;
  status: BroadcastStatus;
  audience: BroadcastAudience;
  scheduleAtISO: string | null;
  sentAtISO: string | null;
  createdAtISO: string;
  updatedAtISO: string;
  // demo metrics
  deliveredCount: number;
  openedCount: number;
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

function estimateAudienceSize(b: SuperAdminBroadcast, schools: SuperAdminSchoolTenant[]): number {
  const a = b.audience;
  switch (a.kind) {
    case "ALL_SCHOOLS":
      return schools.length;
    case "PLANS":
      return schools.filter((s) => a.planCodes.includes(s.planCode)).length;
    case "SCHOOLS":
      return a.schoolIds.length;
    default:
      return schools.length;
  }
}

export function seedSuperAdminBroadcasts(): void {
  if (typeof window === "undefined") return;
  const existing = safeArray<SuperAdminBroadcast>(localStorage.getItem(SUPER_ADMIN_NOTIFICATIONS_KEY));
  if (existing.length > 0) return;

  const now = nowISO();
  const schools = readSuperAdminSchools();
  const delivered = Math.max(1, Math.round(schools.length * 0.9));

  const seeded: SuperAdminBroadcast[] = [
    {
      id: makeId("bcast"),
      title: "Scheduled maintenance window",
      message: "We will perform database maintenance tonight 11:30 PM–12:10 AM IST. Brief downtime expected.",
      channels: ["IN_APP", "EMAIL"],
      priority: "IMPORTANT",
      status: "SENT",
      audience: { kind: "ALL_SCHOOLS" },
      scheduleAtISO: null,
      sentAtISO: now,
      createdAtISO: now,
      updatedAtISO: now,
      deliveredCount: delivered,
      openedCount: Math.round(delivered * 0.62),
    },
    {
      id: makeId("bcast"),
      title: "New feature: Staff directory improvements",
      message: "We’ve shipped faster filters and profile editing improvements. Check Admin → Staff.",
      channels: ["IN_APP"],
      priority: "INFO",
      status: "DRAFT",
      audience: { kind: "PLANS", planCodes: ["PRO", "ENTERPRISE"] },
      scheduleAtISO: null,
      sentAtISO: null,
      createdAtISO: now,
      updatedAtISO: now,
      deliveredCount: 0,
      openedCount: 0,
    },
  ];

  localStorage.setItem(SUPER_ADMIN_NOTIFICATIONS_KEY, JSON.stringify(seeded));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_NOTIFICATIONS_EVENT));
}

export function readSuperAdminBroadcasts(): SuperAdminBroadcast[] {
  if (typeof window === "undefined") return [];
  seedSuperAdminBroadcasts();
  const all = safeArray<SuperAdminBroadcast>(localStorage.getItem(SUPER_ADMIN_NOTIFICATIONS_KEY));
  return all.sort((a, b) => Date.parse(b.updatedAtISO) - Date.parse(a.updatedAtISO));
}

export function writeSuperAdminBroadcasts(next: SuperAdminBroadcast[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SUPER_ADMIN_NOTIFICATIONS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_NOTIFICATIONS_EVENT));
}

export function createBroadcastDraft(): SuperAdminBroadcast {
  const now = nowISO();
  return {
    id: makeId("bcast"),
    title: "",
    message: "",
    channels: ["IN_APP"],
    priority: "INFO",
    status: "DRAFT",
    audience: { kind: "ALL_SCHOOLS" },
    scheduleAtISO: null,
    sentAtISO: null,
    createdAtISO: now,
    updatedAtISO: now,
    deliveredCount: 0,
    openedCount: 0,
  };
}

export function upsertBroadcast(next: SuperAdminBroadcast): void {
  const all = readSuperAdminBroadcasts();
  const now = nowISO();
  const updated = { ...next, updatedAtISO: now, channels: uniq(next.channels) };
  const idx = all.findIndex((b) => b.id === updated.id);
  const out = idx >= 0 ? all.map((b) => (b.id === updated.id ? updated : b)) : [updated, ...all];
  writeSuperAdminBroadcasts(out);
}

export function deleteBroadcast(id: string): void {
  const all = readSuperAdminBroadcasts();
  writeSuperAdminBroadcasts(all.filter((b) => b.id !== id));
}

export function sendBroadcastNow(id: string): void {
  const all = readSuperAdminBroadcasts();
  const schools = readSuperAdminSchools();
  const now = nowISO();
  writeSuperAdminBroadcasts(
    all.map((b) => {
      if (b.id !== id) return b;
      const size = estimateAudienceSize(b, schools);
      const delivered = Math.max(0, Math.round(size * 0.92));
      const opened = Math.max(0, Math.round(delivered * (b.channels.includes("EMAIL") ? 0.55 : 0.72)));
      return {
        ...b,
        status: "SENT" as const,
        scheduleAtISO: null,
        sentAtISO: now,
        deliveredCount: delivered,
        openedCount: opened,
        updatedAtISO: now,
      };
    }),
  );
}

export function scheduleBroadcast(id: string, scheduleAtISO: string): void {
  const all = readSuperAdminBroadcasts();
  const now = nowISO();
  writeSuperAdminBroadcasts(
    all.map((b) =>
      b.id === id
        ? { ...b, status: "SCHEDULED" as const, scheduleAtISO, updatedAtISO: now }
        : b,
    ),
  );
}

export function cancelBroadcast(id: string): void {
  const all = readSuperAdminBroadcasts();
  const now = nowISO();
  writeSuperAdminBroadcasts(
    all.map((b) =>
      b.id === id ? { ...b, status: "CANCELLED" as const, updatedAtISO: now } : b,
    ),
  );
}

export function broadcastsSummary(): {
  total: number;
  drafts: number;
  scheduled: number;
  sent: number;
  delivered: number;
  opened: number;
} {
  const all = readSuperAdminBroadcasts();
  return {
    total: all.length,
    drafts: all.filter((b) => b.status === "DRAFT").length,
    scheduled: all.filter((b) => b.status === "SCHEDULED").length,
    sent: all.filter((b) => b.status === "SENT").length,
    delivered: all.reduce((s, b) => s + b.deliveredCount, 0),
    opened: all.reduce((s, b) => s + b.openedCount, 0),
  };
}

