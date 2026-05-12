export const ADMIN_AUDIT_KEY = "gurukull_admin_audit_v1";

export type AdminAuditAction = "CREATE" | "UPDATE" | "DELETE" | "IMPORT";

export type AdminAuditEntry = {
  id: string;
  atISO: string;
  actor: string; // e.g. Principal
  action: AdminAuditAction;
  entity: "STUDENT" | "TEACHER" | "STAFF";
  entityId?: string;
  summary: string;
  diff?: Record<string, { from: string; to: string }>;
};

function safeArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `audit_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function readAdminAudit(): AdminAuditEntry[] {
  if (typeof window === "undefined") return [];
  return safeArray<AdminAuditEntry>(localStorage.getItem(ADMIN_AUDIT_KEY));
}

export function writeAdminAudit(next: AdminAuditEntry[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_AUDIT_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-audit-update"));
}

export function appendAdminAudit(
  entry: Omit<AdminAuditEntry, "id" | "atISO">,
): AdminAuditEntry {
  const full: AdminAuditEntry = {
    ...entry,
    id: makeId(),
    atISO: new Date().toISOString(),
  };
  const cur = readAdminAudit();
  writeAdminAudit([full, ...cur].slice(0, 250));
  return full;
}

