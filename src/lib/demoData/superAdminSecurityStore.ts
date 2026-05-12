import { readSuperAdminSchools, type SuperAdminSchoolTenant } from "./superAdminSchoolsStore";

export const SUPER_ADMIN_SECURITY_EVENT = "gurukull-super-admin-security-update";

export const SUPER_ADMIN_LOGIN_EVENTS_KEY = "gurukull_super_admin_security_logins_v1";
export const SUPER_ADMIN_AUDIT_LOG_KEY = "gurukull_super_admin_security_audit_v1";
export const SUPER_ADMIN_SESSIONS_KEY = "gurukull_super_admin_security_sessions_v1";

export type LoginOutcome = "SUCCESS" | "FAILURE" | "LOCKOUT";

export type LoginEvent = {
  id: string;
  atISO: string;
  schoolId: string;
  schoolName: string;
  email: string;
  roleLabel: string;
  outcome: LoginOutcome;
  ip: string;
  country: string;
  city: string;
  device: string;
  userAgent: string;
  riskScore: number;
  suspicious: boolean;
};

export type AuditActorKind = "SUPER_ADMIN" | "SYSTEM" | "SCHOOL_ADMIN" | "API";

export type AuditLogEntry = {
  id: string;
  atISO: string;
  actorKind: AuditActorKind;
  actorEmail: string;
  schoolId: string | null;
  schoolName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  detail: string;
  ip: string;
};

export type SessionRecord = {
  id: string;
  userId: string;
  userEmail: string;
  schoolId: string;
  schoolName: string;
  deviceLabel: string;
  ip: string;
  startedAtISO: string;
  lastActiveAtISO: string;
  mfaVerified: boolean;
  revokedAtISO: string | null;
};

function nowISO(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `${prefix}_${crypto.randomUUID()}`
    : `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function safeRead<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function safeWrite<T>(key: string, rows: T[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(rows));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_SECURITY_EVENT));
}

/* ---------- Login events ---------- */

function seedLoginEvents(schools: SuperAdminSchoolTenant[]): LoginEvent[] {
  const now = Date.now();
  const ips = ["103.21.45.12", "49.36.110.88", "185.220.101.1", "157.240.8.35"];
  const cities = ["Pune", "Gurugram", "Kochi", "Jaipur"];
  const countries = ["IN", "IN", "IN", "IN"];
  const devices = ["Chrome / Windows", "Safari / iOS", "Firefox / macOS", "Edge / Windows"];
  const outcomes: LoginOutcome[] = ["SUCCESS", "SUCCESS", "FAILURE", "SUCCESS", "LOCKOUT"];

  const rows: LoginEvent[] = [];
  let i = 0;
  for (const s of schools) {
    for (let k = 0; k < 4; k++) {
      const outcome = outcomes[(i + k) % outcomes.length];
      rows.push({
        id: makeId("log"),
        atISO: new Date(now - (i * 4 + k + 1) * 3600000 * 2).toISOString(),
        schoolId: s.id,
        schoolName: s.schoolName,
        email: `admin@${s.schoolName.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 8)}.school`,
        roleLabel: k % 2 === 0 ? "School Admin" : "Teacher",
        outcome,
        ip: ips[(i + k) % ips.length],
        country: countries[(i + k) % countries.length],
        city: cities[(i + k) % cities.length],
        device: devices[(i + k) % devices.length],
        userAgent: "Mozilla/5.0 (demo)",
        riskScore: outcome === "FAILURE" ? 72 : outcome === "LOCKOUT" ? 95 : 12 + (k % 3) * 8,
        suspicious: outcome !== "SUCCESS" || (i + k) % 7 === 0,
      });
    }
    i++;
  }
  return rows;
}

export function seedSuperAdminLoginEvents(): void {
  if (typeof window === "undefined") return;
  if (safeRead<LoginEvent>(SUPER_ADMIN_LOGIN_EVENTS_KEY).length > 0) return;
  const schools = readSuperAdminSchools();
  safeWrite(SUPER_ADMIN_LOGIN_EVENTS_KEY, seedLoginEvents(schools));
}

export function readLoginEvents(): LoginEvent[] {
  seedSuperAdminLoginEvents();
  return safeRead<LoginEvent>(SUPER_ADMIN_LOGIN_EVENTS_KEY).sort(
    (a, b) => Date.parse(b.atISO) - Date.parse(a.atISO),
  );
}

export function writeLoginEvents(rows: LoginEvent[]): void {
  safeWrite(SUPER_ADMIN_LOGIN_EVENTS_KEY, rows);
}

export function setLoginEventSuspicious(id: string, suspicious: boolean): void {
  const all = readLoginEvents();
  writeLoginEvents(all.map((e) => (e.id === id ? { ...e, suspicious } : e)));
}

export function loginActivitySummary(): {
  total24h: number;
  failures24h: number;
  suspicious: number;
  uniqueIps: number;
} {
  const all = readLoginEvents();
  const cutoff = Date.now() - 24 * 3600000;
  const recent = all.filter((e) => Date.parse(e.atISO) >= cutoff);
  const failures = recent.filter((e) => e.outcome === "FAILURE" || e.outcome === "LOCKOUT").length;
  const suspicious = all.filter((e) => e.suspicious).length;
  const ips = new Set(all.slice(0, 50).map((e) => e.ip));
  return { total24h: recent.length, failures24h: failures, suspicious, uniqueIps: ips.size };
}

/* ---------- Audit log ---------- */

function seedAuditLog(schools: SuperAdminSchoolTenant[]): AuditLogEntry[] {
  const now = nowISO();
  const actions = [
    ["TENANT_UPDATED", "SchoolTenant", "Plan changed"],
    ["ROLE_UPDATED", "SuperAdminRole", "Permissions matrix saved"],
    ["BROADCAST_SENT", "Broadcast", "Maintenance notice delivered"],
    ["PAYMENT_SETTLED", "SaaSPayment", "Manual settlement"],
    ["USER_LOCKED", "GlobalUser", "Account locked after policy"],
  ] as const;

  const rows: AuditLogEntry[] = [];
  schools.forEach((s, i) => {
    const [action, entityType, detail] = actions[i % actions.length];
    rows.push({
      id: makeId("aud"),
      atISO: new Date(Date.now() - i * 7200000).toISOString(),
      actorKind: i % 3 === 0 ? "SUPER_ADMIN" : i % 3 === 1 ? "SCHOOL_ADMIN" : "SYSTEM",
      actorEmail:
        i % 3 === 0
          ? "superadmin@gurukull.com"
          : `admin@${s.schoolName.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 6)}.school`,
      schoolId: s.id,
      schoolName: s.schoolName,
      action,
      entityType,
      entityId: `ent_${i}`,
      detail,
      ip: "103.21.45.12",
    });
  });
  rows.push({
    id: makeId("aud"),
    atISO: now,
    actorKind: "API",
    actorEmail: "webhooks@razorpay.demo",
    schoolId: null,
    schoolName: null,
    action: "WEBHOOK_RECEIVED",
    entityType: "BillingWebhook",
    entityId: "evt_demo",
    detail: "payment.captured",
    ip: "52.66.0.0",
  });
  return rows.sort((a, b) => Date.parse(b.atISO) - Date.parse(a.atISO));
}

export function seedSuperAdminAuditLog(): void {
  if (typeof window === "undefined") return;
  if (safeRead<AuditLogEntry>(SUPER_ADMIN_AUDIT_LOG_KEY).length > 0) return;
  const schools = readSuperAdminSchools();
  safeWrite(SUPER_ADMIN_AUDIT_LOG_KEY, seedAuditLog(schools));
}

export function readAuditLog(): AuditLogEntry[] {
  seedSuperAdminAuditLog();
  return safeRead<AuditLogEntry>(SUPER_ADMIN_AUDIT_LOG_KEY).sort(
    (a, b) => Date.parse(b.atISO) - Date.parse(a.atISO),
  );
}

export function appendAuditLog(entry: Omit<AuditLogEntry, "id" | "atISO"> & { atISO?: string }): void {
  const all = readAuditLog();
  const row: AuditLogEntry = {
    id: makeId("aud"),
    atISO: entry.atISO ?? nowISO(),
    actorKind: entry.actorKind,
    actorEmail: entry.actorEmail,
    schoolId: entry.schoolId,
    schoolName: entry.schoolName,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    detail: entry.detail,
    ip: entry.ip,
  };
  safeWrite(SUPER_ADMIN_AUDIT_LOG_KEY, [row, ...all]);
}

export function auditLogSummary(): { total: number; last24h: number; byActor: Record<string, number> } {
  const all = readAuditLog();
  const cutoff = Date.now() - 24 * 3600000;
  const last24h = all.filter((e) => Date.parse(e.atISO) >= cutoff).length;
  const byActor: Record<string, number> = {};
  for (const e of all.slice(0, 200)) {
    byActor[e.actorKind] = (byActor[e.actorKind] ?? 0) + 1;
  }
  return { total: all.length, last24h, byActor };
}

/* ---------- Sessions ---------- */

function seedSessions(schools: SuperAdminSchoolTenant[]): SessionRecord[] {
  const now = Date.now();
  const rows: SessionRecord[] = [];
  schools.forEach((s, i) => {
    rows.push({
      id: makeId("ses"),
      userId: `usr_${s.id.slice(-6)}`,
      userEmail: `principal@${s.schoolName.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 8)}.school`,
      schoolId: s.id,
      schoolName: s.schoolName,
      deviceLabel: i % 2 === 0 ? "Chrome · Windows" : "Safari · iPad",
      ip: "49.36.110.88",
      startedAtISO: new Date(now - (i + 1) * 86400000).toISOString(),
      lastActiveAtISO: new Date(now - i * 3600000).toISOString(),
      mfaVerified: i % 3 !== 0,
      revokedAtISO: null,
    });
  });
  return rows;
}

export function seedSuperAdminSessions(): void {
  if (typeof window === "undefined") return;
  if (safeRead<SessionRecord>(SUPER_ADMIN_SESSIONS_KEY).length > 0) return;
  const schools = readSuperAdminSchools();
  safeWrite(SUPER_ADMIN_SESSIONS_KEY, seedSessions(schools));
}

export function readSessions(): SessionRecord[] {
  seedSuperAdminSessions();
  return safeRead<SessionRecord>(SUPER_ADMIN_SESSIONS_KEY).sort(
    (a, b) => Date.parse(b.lastActiveAtISO) - Date.parse(a.lastActiveAtISO),
  );
}

export function writeSessions(rows: SessionRecord[]): void {
  safeWrite(SUPER_ADMIN_SESSIONS_KEY, rows);
}

export function revokeSession(id: string): void {
  const now = nowISO();
  const all = readSessions();
  writeSessions(all.map((s) => (s.id === id ? { ...s, revokedAtISO: now } : s)));
  const sess = all.find((s) => s.id === id);
  if (sess) {
    appendAuditLog({
      actorKind: "SUPER_ADMIN",
      actorEmail: "superadmin@gurukull.com",
      schoolId: sess.schoolId,
      schoolName: sess.schoolName,
      action: "SESSION_REVOKED",
      entityType: "Session",
      entityId: id,
      detail: `Forced logout for ${sess.userEmail}`,
      ip: "127.0.0.1",
    });
  }
}

export function revokeAllSessionsForSchool(schoolId: string): void {
  const now = nowISO();
  const all = readSessions();
  writeSessions(
    all.map((s) => (s.schoolId === schoolId && !s.revokedAtISO ? { ...s, revokedAtISO: now } : s)),
  );
  const school = readSuperAdminSchools().find((x) => x.id === schoolId);
  appendAuditLog({
    actorKind: "SUPER_ADMIN",
    actorEmail: "superadmin@gurukull.com",
    schoolId,
    schoolName: school?.schoolName ?? null,
    action: "SESSIONS_BULK_REVOKED",
    entityType: "SchoolTenant",
    entityId: schoolId,
    detail: "All active sessions revoked for tenant (demo)",
    ip: "127.0.0.1",
  });
}

export function sessionsSummary(): { active: number; mfaPending: number; schools: number } {
  const all = readSessions();
  const active = all.filter((s) => !s.revokedAtISO).length;
  const mfaPending = all.filter((s) => !s.revokedAtISO && !s.mfaVerified).length;
  const schools = new Set(all.filter((s) => !s.revokedAtISO).map((s) => s.schoolId)).size;
  return { active, mfaPending, schools };
}
