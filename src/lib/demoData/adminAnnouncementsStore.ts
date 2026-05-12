export const ADMIN_ANNOUNCEMENTS_KEY = "gurukull_admin_announcements_v1";

export type AdminAnnouncementAudience = {
  studentParent: boolean;
  teacher: boolean;
};

export type AdminAnnouncementAttachment = {
  fileName: string;
  sizeBytes: number;
};

export type AdminAnnouncement = {
  id: string;
  title: string;
  body: string;
  audience: AdminAnnouncementAudience;
  attachments: AdminAnnouncementAttachment[];
  postedAtISO: string;
  postedBy: string; // e.g. Principal
  /** recipientId -> readAtISO (demo) */
  readReceipts: Record<string, string>;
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
    : `adm_ann_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function seedAnnouncements(): AdminAnnouncement[] {
  const t = new Date().toISOString();
  return [
    {
      id: makeId(),
      title: "Fee reminder · May",
      body:
        "This is a gentle reminder to clear pending monthly fees by 10th May.\n\nIf you've already paid, please ignore this message.",
      audience: { studentParent: true, teacher: false },
      attachments: [],
      postedAtISO: t,
      postedBy: "Principal (demo)",
      readReceipts: {},
    },
    {
      id: makeId(),
      title: "Staff meeting · Friday 4:30 PM",
      body:
        "All teaching staff are requested to attend the weekly staff sync in the conference room.\nAgenda: academics review, upcoming events, and attendance SOP.",
      audience: { studentParent: false, teacher: true },
      attachments: [{ fileName: "agenda.pdf", sizeBytes: 220_000 }],
      postedAtISO: t,
      postedBy: "Principal (demo)",
      readReceipts: {},
    },
    {
      id: makeId(),
      title: "Campus safety update",
      body:
        "Gate entry process has been tightened during peak hours. Please use gate passes and follow the queue marshals.\n\nTeachers: share this with students in morning assembly.",
      audience: { studentParent: true, teacher: true },
      attachments: [],
      postedAtISO: t,
      postedBy: "Principal (demo)",
      readReceipts: {},
    },
  ];
}

export function readAdminAnnouncements(): AdminAnnouncement[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<AdminAnnouncement>(localStorage.getItem(ADMIN_ANNOUNCEMENTS_KEY));
  if (cur.length > 0) return cur;
  const seed = seedAnnouncements();
  localStorage.setItem(ADMIN_ANNOUNCEMENTS_KEY, JSON.stringify(seed));
  return seed;
}

export function writeAdminAnnouncements(next: AdminAnnouncement[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_ANNOUNCEMENTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-announcements-update"));
}

export function upsertAdminAnnouncement(
  input: Omit<AdminAnnouncement, "postedAtISO" | "postedBy" | "readReceipts"> & {
    postedAtISO?: string;
    postedBy?: string;
    readReceipts?: Record<string, string>;
  },
): AdminAnnouncement {
  const cur = readAdminAnnouncements();
  const existing = cur.find((a) => a.id === input.id);
  const now = new Date().toISOString();
  if (existing) {
    const next = cur.map((a) =>
      a.id !== input.id
        ? a
        : {
            ...a,
            ...input,
            postedAtISO: a.postedAtISO,
            postedBy: a.postedBy,
            readReceipts: a.readReceipts,
          },
    );
    writeAdminAnnouncements(next);
    return next.find((a) => a.id === input.id)!;
  }
  const created: AdminAnnouncement = {
    ...input,
    id: input.id || makeId(),
    postedAtISO: now,
    postedBy: input.postedBy ?? "Principal (demo)",
    readReceipts: {},
  };
  writeAdminAnnouncements([created, ...cur].slice(0, 500));
  return created;
}

export function deleteAdminAnnouncement(id: string): void {
  const cur = readAdminAnnouncements();
  writeAdminAnnouncements(cur.filter((a) => a.id !== id));
}

export function markAdminAnnouncementRead(announcementId: string, recipientId: string): void {
  const cur = readAdminAnnouncements();
  const t = new Date().toISOString();
  writeAdminAnnouncements(
    cur.map((a) =>
      a.id !== announcementId
        ? a
        : {
            ...a,
            readReceipts: {
              ...a.readReceipts,
              [recipientId]: t,
            },
          },
    ),
  );
}

