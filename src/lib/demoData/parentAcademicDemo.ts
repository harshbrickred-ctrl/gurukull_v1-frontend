/** Monday of the demo “current” week (aligned with parent portal demo dates). */
export const ACADEMIC_WEEK_START_MONDAY_ISO = "2026-04-27";

export type DemoWeekday = "MON" | "TUE" | "WED" | "THU" | "FRI";

export const DEMO_WEEKDAY_ORDER: DemoWeekday[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
];

export type DemoPeriodSlot = {
  periodNo: number;
  startHHMM: string;
  endHHMM: string;
};

/** Shared bell times for the demo grid. */
export const DEMO_PERIOD_SLOTS: DemoPeriodSlot[] = [
  { periodNo: 1, startHHMM: "08:00", endHHMM: "08:40" },
  { periodNo: 2, startHHMM: "08:45", endHHMM: "09:25" },
  { periodNo: 3, startHHMM: "09:40", endHHMM: "10:20" },
  { periodNo: 4, startHHMM: "10:25", endHHMM: "11:05" },
  { periodNo: 5, startHHMM: "11:10", endHHMM: "11:50" },
  { periodNo: 6, startHHMM: "11:55", endHHMM: "12:35" },
  { periodNo: 7, startHHMM: "12:40", endHHMM: "13:20" },
];

export type DemoTimetableCell = {
  subject: string;
  room: string;
  teacherShort: string;
};

export type DemoHomeworkItem = {
  id: string;
  title: string;
  subject: string;
  dueOn: string;
  status: "SUBMITTED" | "PENDING";
  /** Placeholder: would be file count in a live app. */
  attachmentCount: number;
};

export type DemoAssessmentRow = {
  id: string;
  termLabel: string;
  subject: string;
  gradeOrRemark: string;
  issuedOn: string;
};

export type DemoExamType = "UNIT" | "MID" | "FINAL";

export type DemoExamItem = {
  id: string;
  label: string;
  type: DemoExamType;
  dateISO: string;
  startHHMM: string;
  endHHMM: string;
  subject: string;
  room: string;
};

export type DemoExamWithClash = DemoExamItem & {
  clashWith: Array<{ id: string; label: string }>;
};

type StudentAcademicBundle = {
  timetable: Record<DemoWeekday, DemoTimetableCell[]>;
  homework: DemoHomeworkItem[];
  assessments: DemoAssessmentRow[];
  exams: DemoExamItem[];
};

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((x) => Number.parseInt(x, 10));
  return h * 60 + m;
}

function intervalsOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return (
    timeToMinutes(aStart) < timeToMinutes(bEnd) &&
    timeToMinutes(bStart) < timeToMinutes(aEnd)
  );
}

const BUNDLES: Record<string, StudentAcademicBundle> = {
  stu_001: {
    timetable: {
      MON: [
        { subject: "Mathematics", room: "B-204", teacherShort: "Ms K" },
        { subject: "Science", room: "Lab-1", teacherShort: "Mr P" },
        { subject: "English", room: "B-201", teacherShort: "Ms R" },
        { subject: "Hindi", room: "B-203", teacherShort: "Mr S" },
        { subject: "Social Science", room: "B-205", teacherShort: "Ms T" },
        { subject: "Computer", room: "IT-2", teacherShort: "Ms D" },
        { subject: "Art", room: "Art-1", teacherShort: "Ms V" },
      ],
      TUE: [
        { subject: "English", room: "B-201", teacherShort: "Ms R" },
        { subject: "Mathematics", room: "B-204", teacherShort: "Ms K" },
        { subject: "Science", room: "Lab-1", teacherShort: "Mr P" },
        { subject: "Physical Ed.", room: "Ground", teacherShort: "Mr G" },
        { subject: "Hindi", room: "B-203", teacherShort: "Mr S" },
        { subject: "Library", room: "Lib", teacherShort: "Ms L" },
        { subject: "Club", room: "Hall", teacherShort: "—" },
      ],
      WED: [
        { subject: "Science", room: "Lab-1", teacherShort: "Mr P" },
        { subject: "Mathematics", room: "B-204", teacherShort: "Ms K" },
        { subject: "English", room: "B-201", teacherShort: "Ms R" },
        { subject: "Social Science", room: "B-205", teacherShort: "Ms T" },
        { subject: "Hindi", room: "B-203", teacherShort: "Mr S" },
        { subject: "Value Ed.", room: "B-201", teacherShort: "Ms R" },
        { subject: "Music", room: "Music", teacherShort: "Mr N" },
      ],
      THU: [
        { subject: "Mathematics", room: "B-204", teacherShort: "Ms K" },
        { subject: "Hindi", room: "B-203", teacherShort: "Mr S" },
        { subject: "English", room: "B-201", teacherShort: "Ms R" },
        { subject: "Science", room: "Lab-1", teacherShort: "Mr P" },
        { subject: "Computer", room: "IT-2", teacherShort: "Ms D" },
        { subject: "Social Science", room: "B-205", teacherShort: "Ms T" },
        { subject: "Remedial", room: "B-204", teacherShort: "Ms K" },
      ],
      FRI: [
        { subject: "English", room: "B-201", teacherShort: "Ms R" },
        { subject: "Social Science", room: "B-205", teacherShort: "Ms T" },
        { subject: "Mathematics", room: "B-204", teacherShort: "Ms K" },
        { subject: "Hindi", room: "B-203", teacherShort: "Mr S" },
        { subject: "Science", room: "Lab-1", teacherShort: "Mr P" },
        { subject: "Work Education", room: "Craft", teacherShort: "Ms V" },
        { subject: "Assembly prep", room: "Hall", teacherShort: "—" },
      ],
    },
    homework: [
      {
        id: "hw_001_a",
        title: "Algebra problem set (Ch. 4)",
        subject: "Mathematics",
        dueOn: "2026-05-03",
        status: "PENDING",
        attachmentCount: 1,
      },
      {
        id: "hw_001_b",
        title: "Photosynthesis reading + worksheet",
        subject: "Science",
        dueOn: "2026-05-02",
        status: "SUBMITTED",
        attachmentCount: 2,
      },
      {
        id: "hw_001_c",
        title: "Essay draft — 300 words",
        subject: "English",
        dueOn: "2026-05-06",
        status: "PENDING",
        attachmentCount: 0,
      },
    ],
    assessments: [
      {
        id: "as_001_prev_a",
        termLabel: "Final · 2025–26",
        subject: "Mathematics",
        gradeOrRemark: "A2 · Consistent progress",
        issuedOn: "2026-03-20",
      },
      {
        id: "as_001_prev_b",
        termLabel: "Final · 2025–26",
        subject: "Science",
        gradeOrRemark: "B1 · Practical skills strong",
        issuedOn: "2026-03-20",
      },
      {
        id: "as_001_prev_c",
        termLabel: "Final · 2025–26",
        subject: "English",
        gradeOrRemark: "A1 · Excellent comprehension",
        issuedOn: "2026-03-20",
      },
      {
        id: "as_001_a",
        termLabel: "Term 1 · 2026–27",
        subject: "Mathematics",
        gradeOrRemark: "A2 · Strong problem solving",
        issuedOn: "2026-03-28",
      },
      {
        id: "as_001_b",
        termLabel: "Term 1 · 2026–27",
        subject: "Science",
        gradeOrRemark: "B1 · Lab work excellent",
        issuedOn: "2026-03-28",
      },
      {
        id: "as_001_c",
        termLabel: "Term 1 · 2026–27",
        subject: "English",
        gradeOrRemark: "A1",
        issuedOn: "2026-03-28",
      },
    ],
    exams: [
      {
        id: "ex_001_a",
        label: "UT-2 · Mathematics",
        type: "UNIT",
        dateISO: "2026-05-08",
        startHHMM: "08:00",
        endHHMM: "09:25",
        subject: "Mathematics",
        room: "B-204",
      },
      {
        id: "ex_001_b",
        label: "Mid-term · Science",
        type: "MID",
        dateISO: "2026-05-12",
        startHHMM: "08:00",
        endHHMM: "10:20",
        subject: "Science",
        room: "Hall A",
      },
      {
        id: "ex_001_c",
        label: "Annual · English",
        type: "FINAL",
        dateISO: "2026-03-15",
        startHHMM: "08:00",
        endHHMM: "11:05",
        subject: "English",
        room: "B-201",
      },
    ],
  },
  stu_002: {
    timetable: {
      MON: [
        { subject: "English", room: "A-112", teacherShort: "Ms A" },
        { subject: "Mathematics", room: "A-110", teacherShort: "Mr B" },
        { subject: "EVS", room: "A-114", teacherShort: "Ms C" },
        { subject: "Hindi", room: "A-111", teacherShort: "Mr S" },
        { subject: "Art & Craft", room: "Art-2", teacherShort: "Ms V" },
        { subject: "Games", room: "Ground", teacherShort: "Mr G" },
        { subject: "Story time", room: "A-112", teacherShort: "Ms A" },
      ],
      TUE: [
        { subject: "Mathematics", room: "A-110", teacherShort: "Mr B" },
        { subject: "English", room: "A-112", teacherShort: "Ms A" },
        { subject: "Hindi", room: "A-111", teacherShort: "Mr S" },
        { subject: "EVS", room: "A-114", teacherShort: "Ms C" },
        { subject: "Music", room: "Music", teacherShort: "Mr N" },
        { subject: "Library", room: "Lib", teacherShort: "Ms L" },
        { subject: "Value stories", room: "A-112", teacherShort: "Ms A" },
      ],
      WED: [
        { subject: "Hindi", room: "A-111", teacherShort: "Mr S" },
        { subject: "Mathematics", room: "A-110", teacherShort: "Mr B" },
        { subject: "English", room: "A-112", teacherShort: "Ms A" },
        { subject: "EVS", room: "A-114", teacherShort: "Ms C" },
        { subject: "Computer", room: "IT-1", teacherShort: "Ms D" },
        { subject: "Physical Ed.", room: "Ground", teacherShort: "Mr G" },
        { subject: "Rhymes", room: "A-112", teacherShort: "Ms A" },
      ],
      THU: [
        { subject: "English", room: "A-112", teacherShort: "Ms A" },
        { subject: "EVS", room: "A-114", teacherShort: "Ms C" },
        { subject: "Mathematics", room: "A-110", teacherShort: "Mr B" },
        { subject: "Hindi", room: "A-111", teacherShort: "Mr S" },
        { subject: "Work Education", room: "Craft", teacherShort: "Ms V" },
        { subject: "Club", room: "Hall", teacherShort: "—" },
        { subject: "Reading", room: "Lib", teacherShort: "Ms L" },
      ],
      FRI: [
        { subject: "Mathematics", room: "A-110", teacherShort: "Mr B" },
        { subject: "English", room: "A-112", teacherShort: "Ms A" },
        { subject: "Hindi", room: "A-111", teacherShort: "Mr S" },
        { subject: "EVS", room: "A-114", teacherShort: "Ms C" },
        { subject: "Show & tell", room: "A-112", teacherShort: "Ms A" },
        { subject: "Games", room: "Ground", teacherShort: "Mr G" },
        { subject: "Circle time", room: "A-112", teacherShort: "Ms A" },
      ],
    },
    homework: [
      {
        id: "hw_002_a",
        title: "Number bonds worksheet (1–20)",
        subject: "Mathematics",
        dueOn: "2026-05-04",
        status: "PENDING",
        attachmentCount: 1,
      },
      {
        id: "hw_002_b",
        title: "EVS: draw three sources of water",
        subject: "EVS",
        dueOn: "2026-05-01",
        status: "SUBMITTED",
        attachmentCount: 0,
      },
      {
        id: "hw_002_c",
        title: "Hindi: मात्रा अभ्यास",
        subject: "Hindi",
        dueOn: "2026-05-07",
        status: "PENDING",
        attachmentCount: 1,
      },
    ],
    assessments: [
      {
        id: "as_002_a",
        termLabel: "Term 1 · 2026–27",
        subject: "Mathematics",
        gradeOrRemark: "Outstanding · oral counting strong",
        issuedOn: "2026-03-25",
      },
      {
        id: "as_002_b",
        termLabel: "Term 1 · 2026–27",
        subject: "English",
        gradeOrRemark: "Good · needs neat handwriting",
        issuedOn: "2026-03-25",
      },
    ],
    exams: [
      {
        id: "ex_002_a",
        label: "Unit test · English",
        type: "UNIT",
        dateISO: "2026-05-06",
        startHHMM: "09:40",
        endHHMM: "10:20",
        subject: "English",
        room: "A-112",
      },
      {
        id: "ex_002_b",
        label: "Term-end · Mathematics",
        type: "MID",
        dateISO: "2026-05-15",
        startHHMM: "08:00",
        endHHMM: "09:25",
        subject: "Mathematics",
        room: "A-110",
      },
    ],
  },
  stu_003: {
    timetable: {
      MON: [
        { subject: "English", room: "C-301", teacherShort: "Ms R" },
        { subject: "Mathematics", room: "C-302", teacherShort: "Mr M" },
        { subject: "Science", room: "Lab-2", teacherShort: "Ms Q" },
        { subject: "Hindi", room: "C-303", teacherShort: "Mr S" },
        { subject: "Social Science", room: "C-304", teacherShort: "Ms T" },
        { subject: "Computer", room: "IT-2", teacherShort: "Ms D" },
        { subject: "Library", room: "Lib", teacherShort: "Ms L" },
      ],
      TUE: [
        { subject: "Mathematics", room: "C-302", teacherShort: "Mr M" },
        { subject: "Hindi", room: "C-303", teacherShort: "Mr S" },
        { subject: "English", room: "C-301", teacherShort: "Ms R" },
        { subject: "Science", room: "Lab-2", teacherShort: "Ms Q" },
        { subject: "Games", room: "Ground", teacherShort: "Mr G" },
        { subject: "Art", room: "Art-1", teacherShort: "Ms V" },
        { subject: "Club", room: "Hall", teacherShort: "—" },
      ],
      WED: [
        { subject: "Science", room: "Lab-2", teacherShort: "Ms Q" },
        { subject: "Social Science", room: "C-304", teacherShort: "Ms T" },
        { subject: "Mathematics", room: "C-302", teacherShort: "Mr M" },
        { subject: "English", room: "C-301", teacherShort: "Ms R" },
        { subject: "Hindi", room: "C-303", teacherShort: "Mr S" },
        { subject: "Value Ed.", room: "C-301", teacherShort: "Ms R" },
        { subject: "Music", room: "Music", teacherShort: "Mr N" },
      ],
      THU: [
        { subject: "English", room: "C-301", teacherShort: "Ms R" },
        { subject: "Mathematics", room: "C-302", teacherShort: "Mr M" },
        { subject: "Hindi", room: "C-303", teacherShort: "Mr S" },
        { subject: "Science", room: "Lab-2", teacherShort: "Ms Q" },
        { subject: "Social Science", room: "C-304", teacherShort: "Ms T" },
        { subject: "Computer", room: "IT-2", teacherShort: "Ms D" },
        { subject: "Remedial", room: "C-302", teacherShort: "Mr M" },
      ],
      FRI: [
        { subject: "Hindi", room: "C-303", teacherShort: "Mr S" },
        { subject: "Social Science", room: "C-304", teacherShort: "Ms T" },
        { subject: "Mathematics", room: "C-302", teacherShort: "Mr M" },
        { subject: "Science", room: "Lab-2", teacherShort: "Ms Q" },
        { subject: "English", room: "C-301", teacherShort: "Ms R" },
        { subject: "Work Education", room: "Craft", teacherShort: "Ms V" },
        { subject: "Assembly prep", room: "Hall", teacherShort: "—" },
      ],
    },
    homework: [
      {
        id: "hw_003_a",
        title: "Fractions practice sheet",
        subject: "Mathematics",
        dueOn: "2026-05-02",
        status: "SUBMITTED",
        attachmentCount: 1,
      },
      {
        id: "hw_003_b",
        title: "Map marking — Indian rivers",
        subject: "Social Science",
        dueOn: "2026-05-05",
        status: "PENDING",
        attachmentCount: 2,
      },
      {
        id: "hw_003_c",
        title: "Lab safety poster (A4)",
        subject: "Science",
        dueOn: "2026-05-08",
        status: "PENDING",
        attachmentCount: 0,
      },
    ],
    assessments: [
      {
        id: "as_003_a",
        termLabel: "Term 1 · 2026–27",
        subject: "Mathematics",
        gradeOrRemark: "B2 · steady improvement",
        issuedOn: "2026-03-30",
      },
      {
        id: "as_003_b",
        termLabel: "Term 1 · 2026–27",
        subject: "Science",
        gradeOrRemark: "A2",
        issuedOn: "2026-03-30",
      },
      {
        id: "as_003_c",
        termLabel: "Term 1 · 2026–27",
        subject: "Hindi",
        gradeOrRemark: "A1 · excellent participation",
        issuedOn: "2026-03-30",
      },
    ],
    exams: [
      {
        id: "ex_003_a",
        label: "UT-2 · Hindi",
        type: "UNIT",
        dateISO: "2026-05-12",
        startHHMM: "08:00",
        endHHMM: "09:25",
        subject: "Hindi",
        room: "C-303",
      },
      {
        id: "ex_003_b",
        label: "UT-2 · Science",
        type: "UNIT",
        dateISO: "2026-05-12",
        startHHMM: "08:15",
        endHHMM: "09:30",
        subject: "Science",
        room: "Lab-2",
      },
      {
        id: "ex_003_c",
        label: "Mid-term · Social Science",
        type: "MID",
        dateISO: "2026-05-14",
        startHHMM: "08:00",
        endHHMM: "10:20",
        subject: "Social Science",
        room: "C-304",
      },
      {
        id: "ex_003_d",
        label: "Final · Mathematics",
        type: "FINAL",
        dateISO: "2026-03-20",
        startHHMM: "08:00",
        endHHMM: "11:50",
        subject: "Mathematics",
        room: "Hall B",
      },
    ],
  },
};

export function hasAcademicDemo(studentId: string): boolean {
  return Boolean(BUNDLES[studentId]);
}

export function getTimetableForStudent(
  studentId: string,
): Record<DemoWeekday, DemoTimetableCell[]> | null {
  return BUNDLES[studentId]?.timetable ?? null;
}

export function getHomeworkForStudent(studentId: string): DemoHomeworkItem[] {
  return BUNDLES[studentId]?.homework ?? [];
}

export function getAssessmentsForStudent(studentId: string): DemoAssessmentRow[] {
  return BUNDLES[studentId]?.assessments ?? [];
}

export function getExamsSorted(studentId: string): DemoExamWithClash[] {
  const raw = BUNDLES[studentId]?.exams ?? [];
  const sorted = [...raw].sort((a, b) => {
    const d = a.dateISO.localeCompare(b.dateISO);
    if (d !== 0) return d;
    return a.startHHMM.localeCompare(b.startHHMM);
  });
  return sorted.map((exam) => {
    const clashWith = sorted
      .filter((o) => o.id !== exam.id)
      .filter(
        (o) =>
          o.dateISO === exam.dateISO &&
          intervalsOverlap(
            exam.startHHMM,
            exam.endHHMM,
            o.startHHMM,
            o.endHHMM,
          ),
      )
      .map((o) => ({ id: o.id, label: o.label }));
    return { ...exam, clashWith };
  });
}

export function formatWeekRangeLabel(): string {
  const start = new Date(`${ACADEMIC_WEEK_START_MONDAY_ISO}T12:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 4);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const y = start.toLocaleDateString("en-IN", { year: "numeric" });
  return `${fmt(start)} – ${fmt(end)} ${y}`;
}

export function weekdayShort(d: DemoWeekday): string {
  const map: Record<DemoWeekday, string> = {
    MON: "Mon",
    TUE: "Tue",
    WED: "Wed",
    THU: "Thu",
    FRI: "Fri",
  };
  return map[d];
}

export function examTypeLabel(t: DemoExamType): string {
  if (t === "UNIT") return "Unit test";
  if (t === "MID") return "Mid-term";
  return "Final";
}
