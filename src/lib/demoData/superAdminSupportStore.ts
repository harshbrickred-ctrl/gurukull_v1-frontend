import { readSuperAdminSchools } from "./superAdminSchoolsStore";

export const SUPER_ADMIN_TICKETS_KEY = "gurukull_super_admin_support_tickets_v1";
export const SUPER_ADMIN_TICKETS_EVENT = "gurukull-super-admin-support-update";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "WAITING_ON_SCHOOL" | "RESOLVED" | "CLOSED";

export type TicketMessage = {
  id: string;
  atISO: string;
  author: "SCHOOL" | "SAAS";
  body: string;
};

export type SupportTicket = {
  id: string;
  schoolId: string;
  schoolName: string;
  subject: string;
  category: "BILLING" | "TECH" | "DATA" | "FEATURE" | "SECURITY" | "OTHER";
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string; // demo string (operator name)
  createdAtISO: string;
  updatedAtISO: string;
  lastReplyAtISO: string | null;
  messages: TicketMessage[];
  internalNotes: string;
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

export function seedSupportTickets(): void {
  if (typeof window === "undefined") return;
  const existing = safeArray<SupportTicket>(localStorage.getItem(SUPER_ADMIN_TICKETS_KEY));
  if (existing.length > 0) return;

  const schools = readSuperAdminSchools();
  const now = nowISO();

  const mkMsg = (author: TicketMessage["author"], body: string): TicketMessage => ({
    id: makeId("msg"),
    atISO: now,
    author,
    body,
  });

  const mk = (t: Omit<SupportTicket, "id" | "createdAtISO" | "updatedAtISO">): SupportTicket => ({
    id: makeId("tkt"),
    createdAtISO: now,
    updatedAtISO: now,
    ...t,
  });

  const s0 = schools[0];
  const s1 = schools[1] ?? schools[0];

  const seeded: SupportTicket[] = [
    mk({
      schoolId: s0?.id ?? "unknown",
      schoolName: s0?.schoolName ?? "Unknown school",
      subject: "Payment failed but money deducted",
      category: "BILLING",
      priority: "HIGH",
      status: "OPEN",
      assignedTo: "Billing ops",
      lastReplyAtISO: null,
      messages: [
        mkMsg(
          "SCHOOL",
          "We tried paying the Pro subscription. Transaction failed but amount deducted. Please help.",
        ),
      ],
      internalNotes: "Ask for gateway ref + check webhook logs (demo).",
    }),
    mk({
      schoolId: s1?.id ?? "unknown",
      schoolName: s1?.schoolName ?? "Unknown school",
      subject: "Attendance page not loading for teachers",
      category: "TECH",
      priority: "CRITICAL",
      status: "IN_PROGRESS",
      assignedTo: "Platform engineer",
      lastReplyAtISO: now,
      messages: [
        mkMsg("SCHOOL", "Teachers see a blank screen on Attendance. Started today."),
        mkMsg("SAAS", "We’re investigating. Can you share browser + time?"),
      ],
      internalNotes: "Likely a client bundle regression; check release (demo).",
    }),
  ];

  localStorage.setItem(SUPER_ADMIN_TICKETS_KEY, JSON.stringify(seeded));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_TICKETS_EVENT));
}

export function readSupportTickets(): SupportTicket[] {
  if (typeof window === "undefined") return [];
  seedSupportTickets();
  const all = safeArray<SupportTicket>(localStorage.getItem(SUPER_ADMIN_TICKETS_KEY));
  return all.sort((a, b) => Date.parse(b.updatedAtISO) - Date.parse(a.updatedAtISO));
}

export function writeSupportTickets(next: SupportTicket[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SUPER_ADMIN_TICKETS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_TICKETS_EVENT));
}

export function createTicketDraft(): SupportTicket {
  const schools = readSuperAdminSchools();
  const now = nowISO();
  const s = schools[0];
  return {
    id: makeId("tkt"),
    schoolId: s?.id ?? "unknown",
    schoolName: s?.schoolName ?? "Unknown school",
    subject: "",
    category: "OTHER",
    priority: "MEDIUM",
    status: "OPEN",
    assignedTo: "Unassigned",
    createdAtISO: now,
    updatedAtISO: now,
    lastReplyAtISO: null,
    messages: [],
    internalNotes: "",
  };
}

export function upsertTicket(next: SupportTicket): void {
  const all = readSupportTickets();
  const now = nowISO();
  const updated = { ...next, updatedAtISO: now };
  const idx = all.findIndex((t) => t.id === updated.id);
  const out = idx >= 0 ? all.map((t) => (t.id === updated.id ? updated : t)) : [updated, ...all];
  writeSupportTickets(out);
}

export function updateTicketStatus(id: string, status: TicketStatus): void {
  const all = readSupportTickets();
  const now = nowISO();
  writeSupportTickets(all.map((t) => (t.id === id ? { ...t, status, updatedAtISO: now } : t)));
}

export function postTicketMessage(id: string, author: TicketMessage["author"], body: string): void {
  const all = readSupportTickets();
  const now = nowISO();
  writeSupportTickets(
    all.map((t) => {
      if (t.id !== id) return t;
      const msg: TicketMessage = { id: makeId("msg"), atISO: now, author, body };
      return {
        ...t,
        messages: [...t.messages, msg],
        lastReplyAtISO: now,
        updatedAtISO: now,
      };
    }),
  );
}

export function deleteTicket(id: string): void {
  const all = readSupportTickets();
  writeSupportTickets(all.filter((t) => t.id !== id));
}

export function ticketsSummary(): {
  total: number;
  open: number;
  inProgress: number;
  waiting: number;
  critical: number;
} {
  const all = readSupportTickets();
  return {
    total: all.length,
    open: all.filter((t) => t.status === "OPEN").length,
    inProgress: all.filter((t) => t.status === "IN_PROGRESS").length,
    waiting: all.filter((t) => t.status === "WAITING_ON_SCHOOL").length,
    critical: all.filter((t) => t.priority === "CRITICAL").length,
  };
}

