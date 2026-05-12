import {
  ACADEMIC_WEEK_START_MONDAY_ISO,
  DEMO_PERIOD_SLOTS,
  DEMO_WEEKDAY_ORDER,
  weekdayShort,
  type DemoWeekday,
} from "./parentAcademicDemo";

export type DemoTeacherProfile = {
  id: string;
  fullName: string;
  shortName: string;
  email: string;
};

export type DemoTeacherClass = {
  id: string; // e.g. cls_8B
  classLabel: string; // e.g. Class 8
  sectionLabel: string; // e.g. B
  roomBase: string; // e.g. B-2xx
  isClassTeacher: boolean;
};

export type DemoClassStudent = {
  id: string;
  fullName: string;
  rollNo: string;
  photoUrl: string;
};

export type DemoTeacherPeriod = {
  subject: string;
  classLabel: string;
  sectionLabel: string;
  room: string;
};

export type DemoTeacherTimetable = Record<DemoWeekday, Array<DemoTeacherPeriod | null>>;

export const demoTeacher: DemoTeacherProfile = {
  id: "t_001",
  fullName: "Riya Rao",
  shortName: "Ms R",
  email: "riya.rao@gurukull.school",
};

export const demoTeacherClasses: DemoTeacherClass[] = [
  {
    id: "cls_8B",
    classLabel: "Class 8",
    sectionLabel: "B",
    roomBase: "B-2xx",
    isClassTeacher: true,
  },
  {
    id: "cls_6C",
    classLabel: "Class 6",
    sectionLabel: "C",
    roomBase: "C-3xx",
    isClassTeacher: false,
  },
  {
    id: "cls_5A",
    classLabel: "Class 5",
    sectionLabel: "A",
    roomBase: "A-1xx",
    isClassTeacher: false,
  },
];

const makeStudent = (
  id: string,
  fullName: string,
  rollNo: number,
  imgSeed: number,
): DemoClassStudent => ({
  id,
  fullName,
  rollNo: String(rollNo),
  photoUrl: `https://i.pravatar.cc/400?img=${imgSeed}`,
});

/**
 * Demo roster data.
 * Only the class-teacher section is eligible for attendance in teacher portal.
 */
export const demoClassRosters: Record<string, DemoClassStudent[]> = {
  cls_8B: [
    makeStudent("8B_01", "Aanya Sharma", 24, 45),
    makeStudent("8B_02", "Arjun Patil", 1, 12),
    makeStudent("8B_03", "Diya Deshmukh", 2, 9),
    makeStudent("8B_04", "Kabir Joshi", 3, 18),
    makeStudent("8B_05", "Meera Kulkarni", 4, 36),
    makeStudent("8B_06", "Ishaan Naik", 5, 7),
    makeStudent("8B_07", "Sara Iyer", 6, 30),
    makeStudent("8B_08", "Rudra Singh", 7, 22),
    makeStudent("8B_09", "Tanvi Sharma", 8, 41),
    makeStudent("8B_10", "Yash Verma", 9, 14),
    makeStudent("8B_11", "Anaya Khan", 10, 27),
    makeStudent("8B_12", "Reyansh Gupta", 11, 16),
    makeStudent("8B_13", "Ira Banerjee", 12, 24),
    makeStudent("8B_14", "Aarav Nair", 13, 5),
    makeStudent("8B_15", "Mahi Chavan", 14, 37),
    makeStudent("8B_16", "Nakul Bhosale", 15, 20),
    makeStudent("8B_17", "Saanvi Rao", 16, 29),
    makeStudent("8B_18", "Vihaan Mehta", 17, 3),
    makeStudent("8B_19", "Riya Kulkarni", 18, 33),
    makeStudent("8B_20", "Aditya Shinde", 19, 11),
    makeStudent("8B_21", "Pihu Desai", 20, 39),
    makeStudent("8B_22", "Atharv Jadhav", 21, 8),
    makeStudent("8B_23", "Mysha Jain", 22, 35),
    makeStudent("8B_24", "Harshita Pawar", 23, 25),
    makeStudent("8B_25", "Neel Kulkarni", 25, 2),
    makeStudent("8B_26", "Rohan Shetty", 26, 19),
    makeStudent("8B_27", "Anvi Kapoor", 27, 40),
    makeStudent("8B_28", "Pranav Sinha", 28, 6),
    makeStudent("8B_29", "Sia Gupta", 29, 28),
    makeStudent("8B_30", "Omkar Patil", 30, 21),
  ],
};

const P = (subject: string, cls: DemoTeacherClass, room: string): DemoTeacherPeriod => ({
  subject,
  classLabel: cls.classLabel,
  sectionLabel: cls.sectionLabel,
  room,
});

const cls8B = demoTeacherClasses[0]!;
const cls6C = demoTeacherClasses[1]!;
const cls5A = demoTeacherClasses[2]!;

/** Teacher timetable uses the same bell times as the parent Academic demo. */
export const demoTeacherTimetable: DemoTeacherTimetable = {
  MON: [
    P("English", cls8B, "B-201"),
    P("English", cls8B, "B-201"),
    null,
    P("English", cls6C, "C-301"),
    null,
    P("English", cls5A, "A-112"),
    null,
  ],
  TUE: [
    null,
    P("English", cls6C, "C-301"),
    P("English", cls8B, "B-201"),
    null,
    P("English", cls5A, "A-112"),
    null,
    null,
  ],
  WED: [
    P("English", cls5A, "A-112"),
    null,
    P("English", cls6C, "C-301"),
    P("English", cls8B, "B-201"),
    null,
    null,
    null,
  ],
  THU: [
    P("English", cls8B, "B-201"),
    null,
    null,
    P("English", cls5A, "A-112"),
    P("English", cls6C, "C-301"),
    null,
    null,
  ],
  FRI: [
    null,
    P("English", cls8B, "B-201"),
    null,
    P("English", cls6C, "C-301"),
    null,
    P("English", cls5A, "A-112"),
    null,
  ],
};

export function teacherWeekLabel(): string {
  const start = new Date(`${ACADEMIC_WEEK_START_MONDAY_ISO}T12:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 4);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const y = start.toLocaleDateString("en-IN", { year: "numeric" });
  return `${fmt(start)} – ${fmt(end)} ${y}`;
}

export function teacherDayLabel(d: DemoWeekday): string {
  return weekdayShort(d);
}

export function periodLabel(periodNo: number): string {
  const slot = DEMO_PERIOD_SLOTS.find((s) => s.periodNo === periodNo);
  return slot ? `${slot.startHHMM}–${slot.endHHMM}` : "";
}

export function getTeacherTimetable(): DemoTeacherTimetable {
  // Ensure every weekday has exactly the number of period slots.
  const count = DEMO_PERIOD_SLOTS.length;
  const normalize = (arr: Array<DemoTeacherPeriod | null>) =>
    arr.length === count ? arr : [...arr.slice(0, count), ...Array(count - arr.length).fill(null)];
  const t = demoTeacherTimetable;
  return {
    MON: normalize(t.MON),
    TUE: normalize(t.TUE),
    WED: normalize(t.WED),
    THU: normalize(t.THU),
    FRI: normalize(t.FRI),
  };
}

export function getTeacherClasses(): DemoTeacherClass[] {
  return demoTeacherClasses;
}

export function findTeacherClass(classId: string): DemoTeacherClass | undefined {
  return demoTeacherClasses.find((c) => c.id === classId);
}

export function findTeacherClassByLabelSection(
  classLabel: string,
  sectionLabel: string,
): DemoTeacherClass | undefined {
  return demoTeacherClasses.find(
    (c) => c.classLabel === classLabel && c.sectionLabel === sectionLabel,
  );
}

export function getRosterForClass(classId: string): DemoClassStudent[] {
  return demoClassRosters[classId] ?? [];
}

export function classTitle(c: DemoTeacherClass): string {
  return `${c.classLabel} · ${c.sectionLabel}`;
}

export function classSubtitle(c: DemoTeacherClass): string {
  return c.isClassTeacher ? "You are the class teacher" : "Subject teacher";
}

export function teacherScheduleSummary(): Array<{
  weekday: string;
  periodNo: number;
  subject: string;
  classLabel: string;
  sectionLabel: string;
  room: string;
}> {
  const t = getTeacherTimetable();
  const rows: Array<{
    weekday: string;
    periodNo: number;
    subject: string;
    classLabel: string;
    sectionLabel: string;
    room: string;
  }> = [];
  for (const d of DEMO_WEEKDAY_ORDER) {
    for (let i = 0; i < DEMO_PERIOD_SLOTS.length; i++) {
      const cell = t[d][i];
      if (!cell) continue;
      rows.push({
        weekday: teacherDayLabel(d),
        periodNo: i + 1,
        subject: cell.subject,
        classLabel: cell.classLabel,
        sectionLabel: cell.sectionLabel,
        room: cell.room,
      });
    }
  }
  return rows;
}

