import { DEMO_TODAY_ISO, demoParent } from "./parentPortal";

export type DayMark =
  | "PRESENT"
  | "ABSENT"
  | "LATE"
  | "WEEKEND"
  | "HOLIDAY"
  | "FUTURE";

export type DemoAttendanceRow = {
  studentId: string;
  fullName: string;
  attendancePercent: number;
  periodLabel: string;
};

/** April 2026 → March 2027 (aligned with fee demo academic year). */
export const ATTENDANCE_ACADEMIC_YEAR_LABEL = "2026–27";

const ACADEMIC_START = { y: 2026, m0: 3 }; // April
const ACADEMIC_END = { y: 2027, m0: 2 }; // March

/** Fixed holidays (ISO date) — demo only. */
const HOLIDAY_ISOS = new Set([
  "2026-04-14",
  "2026-05-01",
  "2026-08-15",
  "2026-10-02",
  "2026-11-01",
  "2027-01-26",
  "2027-03-08",
]);

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function toISODate(y: number, m0: number, d: number): string {
  return `${y}-${pad2(m0 + 1)}-${pad2(d)}`;
}

function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

function mondayWeekIndex(d: Date): number {
  const sun = d.getDay();
  return sun === 0 ? 6 : sun - 1;
}

function hashStudentDate(studentId: string, iso: string): number {
  let h = 0;
  const s = `${studentId}|${iso}`;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

function isInAcademicYear(y: number, m0: number): boolean {
  const start = ACADEMIC_START.y * 12 + ACADEMIC_START.m0;
  const end = ACADEMIC_END.y * 12 + ACADEMIC_END.m0;
  const cur = y * 12 + m0;
  return cur >= start && cur <= end;
}

export function academicYearMonths(): Array<{ y: number; m0: number; label: string }> {
  const out: Array<{ y: number; m0: number; label: string }> = [];
  let y = ACADEMIC_START.y;
  let m0 = ACADEMIC_START.m0;
  const end = ACADEMIC_END.y * 12 + ACADEMIC_END.m0;
  while (y * 12 + m0 <= end) {
    const d = new Date(y, m0, 1);
    out.push({
      y,
      m0,
      label: d.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
    });
    m0 += 1;
    if (m0 > 11) {
      m0 = 0;
      y += 1;
    }
  }
  return out;
}

export function defaultCalendarCursor(): { y: number; m0: number } {
  const t = parseISODate(DEMO_TODAY_ISO);
  const y = t.getFullYear();
  const m0 = t.getMonth();
  if (isInAcademicYear(y, m0)) return { y, m0 };
  return { ...ACADEMIC_START };
}

export function markForDay(
  studentId: string,
  iso: string,
  todayIso = DEMO_TODAY_ISO,
): DayMark {
  const d = parseISODate(iso);
  if (iso > todayIso) return "FUTURE";
  if (HOLIDAY_ISOS.has(iso)) return "HOLIDAY";
  if (isWeekend(d)) return "WEEKEND";
  const h = hashStudentDate(studentId, iso) % 100;
  if (h < 7) return "ABSENT";
  if (h < 15) return "LATE";
  return "PRESENT";
}

export type CalendarCell =
  | { kind: "empty" }
  | { kind: "day"; iso: string; day: number; mark: DayMark };

export function buildMonthGrid(
  y: number,
  m0: number,
  studentId: string,
  todayIso = DEMO_TODAY_ISO,
): CalendarCell[] {
  const first = new Date(y, m0, 1, 12, 0, 0, 0);
  const pad = mondayWeekIndex(first);
  const dim = new Date(y, m0 + 1, 0).getDate();
  const cells: CalendarCell[] = [];
  for (let i = 0; i < pad; i++) cells.push({ kind: "empty" });
  for (let day = 1; day <= dim; day++) {
    const iso = toISODate(y, m0, day);
    cells.push({
      kind: "day",
      iso,
      day,
      mark: markForDay(studentId, iso, todayIso),
    });
  }
  while (cells.length % 7 !== 0) cells.push({ kind: "empty" });
  while (cells.length < 42) cells.push({ kind: "empty" });
  return cells;
}

export type MonthStat = {
  key: string;
  label: string;
  schoolDays: number;
  present: number;
  late: number;
  absent: number;
  /** (present + late) / schoolDays · 100; null if no school days yet. */
  percent: number | null;
};

function monthStatFor(
  studentId: string,
  y: number,
  m0: number,
  todayIso = DEMO_TODAY_ISO,
): MonthStat {
  const dim = new Date(y, m0 + 1, 0).getDate();
  let schoolDays = 0;
  let present = 0;
  let late = 0;
  let absent = 0;
  for (let day = 1; day <= dim; day++) {
    const iso = toISODate(y, m0, day);
    if (iso > todayIso) continue;
    const m = markForDay(studentId, iso, todayIso);
    if (m === "WEEKEND" || m === "HOLIDAY") continue;
    if (m === "FUTURE") continue;
    schoolDays += 1;
    if (m === "PRESENT") present += 1;
    else if (m === "LATE") late += 1;
    else absent += 1;
  }
  const attended = present + late;
  const percent =
    schoolDays === 0
      ? null
      : Math.round((attended / schoolDays) * 1000) / 10;
  return {
    key: `${y}-${m0}`,
    label: new Date(y, m0, 1).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    }),
    schoolDays,
    present,
    late,
    absent,
    percent,
  };
}

export function yearMonthStats(studentId: string): MonthStat[] {
  return academicYearMonths().map(({ y, m0 }) => monthStatFor(studentId, y, m0));
}

export function yearAttendancePercent(studentId: string): number {
  const months = yearMonthStats(studentId);
  let sd = 0;
  let att = 0;
  for (const m of months) {
    sd += m.schoolDays;
    att += m.present + m.late;
  }
  if (sd === 0) return 100;
  return Math.round((att / sd) * 1000) / 10;
}

export function currentMonthStat(
  studentId: string,
  y: number,
  m0: number,
): MonthStat {
  return monthStatFor(studentId, y, m0);
}

export function shiftMonth(
  y: number,
  m0: number,
  delta: -1 | 1,
): { y: number; m0: number } | null {
  let ny = y;
  let nm = m0 + delta;
  if (nm > 11) {
    nm = 0;
    ny += 1;
  }
  if (nm < 0) {
    nm = 11;
    ny -= 1;
  }
  if (!isInAcademicYear(ny, nm)) return null;
  return { y: ny, m0: nm };
}

export function getDemoAttendanceRows(): DemoAttendanceRow[] {
  return demoParent.children.map((c) => ({
    studentId: c.id,
    fullName: c.fullName,
    attendancePercent: yearAttendancePercent(c.id),
    periodLabel: `Year ${ATTENDANCE_ACADEMIC_YEAR_LABEL}`,
  }));
}

export function demoAttendanceAveragePercent(): number {
  const rows = getDemoAttendanceRows();
  if (rows.length === 0) return 0;
  return (
    Math.round(
      (rows.reduce((s, r) => s + r.attendancePercent, 0) / rows.length) * 10,
    ) / 10
  );
}
