import { demoSchoolEvents, type DemoSchoolEvent } from "./parentEventsDemo";

export const SCHOOL_EVENTS_KEY = "gurukull_school_events_v1";

function safeArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function nowISO(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `${prefix}_${crypto.randomUUID()}`
    : `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export type SchoolEvent = DemoSchoolEvent & {
  createdAtISO: string;
  updatedAtISO: string;
};

function seedEvents(): SchoolEvent[] {
  const t = nowISO();
  return demoSchoolEvents.map((e) => ({ ...e, createdAtISO: t, updatedAtISO: t }));
}

export function readSchoolEvents(): SchoolEvent[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<SchoolEvent>(localStorage.getItem(SCHOOL_EVENTS_KEY));
  if (cur.length > 0) return cur;
  const seed = seedEvents();
  localStorage.setItem(SCHOOL_EVENTS_KEY, JSON.stringify(seed));
  return seed;
}

export function writeSchoolEvents(next: SchoolEvent[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SCHOOL_EVENTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-school-events-update"));
}

export function findSchoolEventInStore(id: string): SchoolEvent | undefined {
  return readSchoolEvents().find((e) => e.id === id);
}

export function upsertSchoolEvent(
  ev: Omit<SchoolEvent, "createdAtISO" | "updatedAtISO"> & { createdAtISO?: string; updatedAtISO?: string },
): SchoolEvent {
  const cur = readSchoolEvents();
  const t = nowISO();
  const existing = cur.find((x) => x.id === ev.id);
  if (existing) {
    const next: SchoolEvent[] = cur.map((x) =>
      x.id !== ev.id
        ? x
        : {
            ...x,
            ...ev,
            updatedAtISO: t,
            createdAtISO: x.createdAtISO,
          },
    );
    writeSchoolEvents(next);
    return next.find((x) => x.id === ev.id)!;
  }
  const created: SchoolEvent = {
    ...ev,
    id: ev.id || makeId("evt"),
    createdAtISO: t,
    updatedAtISO: t,
  };
  writeSchoolEvents([created, ...cur]);
  return created;
}

export function deleteSchoolEvent(eventId: string): void {
  const cur = readSchoolEvents();
  writeSchoolEvents(cur.filter((e) => e.id !== eventId));
}

