import { DEMO_TODAY_ISO } from "./parentPortal";

export type DemoSchoolEvent = {
  id: string;
  title: string;
  summary: string;
  description: string;
  venue: string;
  /** Inclusive start (ISO date YYYY-MM-DD). */
  startDate: string;
  /** Inclusive end for multi-day events; omit for single day. */
  endDate?: string;
  startTimeHHMM?: string;
  endTimeHHMM?: string;
  category: string;
  /** Gallery + list thumbnails (demo stock photos). */
  imageUrls: string[];
};

/** Stable Lorem Picsum `/id/` URLs (verified low ids; same host for Next/Image). */
const PIC_IDS: Record<string, number[]> = {
  evt_republic_26: [237, 238, 239, 240],
  evt_science_fair: [180, 181, 182, 183, 184],
  evt_athletics_26: [64, 65, 66, 67, 68, 69],
  evt_art_open: [429, 431, 433],
  evt_quiz_may: [292, 295],
  evt_summer_fete: [342, 344, 346],
  evt_ptm_june: [52],
  evt_annual_day: [28, 29],
};

function picsByIndex(eventId: string, index0: number, w = 960, h = 640): string {
  const list = PIC_IDS[eventId];
  const id = list?.[index0] ?? 29 + index0;
  return `https://picsum.photos/id/${id}/${w}/${h}`;
}

export const demoSchoolEvents: DemoSchoolEvent[] = [
  {
    id: "evt_republic_26",
    title: "Republic Day celebration",
    summary: "Flag hoisting, march-past, and cultural performances by senior students.",
    description:
      "The entire school assembled on the main ground for the 77th Republic Day. The chief guest was a retired army officer from the local cantonment. Junior wing presented a patriotic dance medley; the senior choir closed with the national anthem as drones captured an aerial group photo.",
    venue: "Main sports ground",
    startDate: "2026-01-26",
    startTimeHHMM: "08:00",
    endTimeHHMM: "11:30",
    category: "National day",
    imageUrls: [
      picsByIndex("evt_republic_26", 0),
      picsByIndex("evt_republic_26", 1),
      picsByIndex("evt_republic_26", 2),
      picsByIndex("evt_republic_26", 3),
    ],
  },
  {
    id: "evt_science_fair",
    title: "Annual science fair",
    summary: "Projects from Class 5–10, judges from IIT outreach, and open house for parents.",
    description:
      "Students set up stalls by stream: physics toys, chemistry safely demos, biology models, and coding kiosks. Parents voted for a “People’s choice” trophy alongside the formal jury scores. The robotics club unveiled their line-follower refresh for the inter-school league.",
    venue: "Senior block · Halls A–C",
    startDate: "2026-03-15",
    startTimeHHMM: "09:00",
    endTimeHHMM: "15:30",
    category: "Academic showcase",
    imageUrls: [
      picsByIndex("evt_science_fair", 0),
      picsByIndex("evt_science_fair", 1),
      picsByIndex("evt_science_fair", 2),
      picsByIndex("evt_science_fair", 3),
      picsByIndex("evt_science_fair", 4),
    ],
  },
  {
    id: "evt_athletics_26",
    title: "Inter-house athletics",
    summary: "Track and field finals with house shields and relay cup.",
    description:
      "A full day of sprints, middle distance, jumps, and throws. Emerald house retained the overall shield; the mixed relay cup went to Sapphire after a photo finish reviewed on the new timing gates.",
    venue: "400 m track & field complex",
    startDate: "2026-04-12",
    startTimeHHMM: "07:30",
    endTimeHHMM: "17:00",
    category: "Sports",
    imageUrls: [
      picsByIndex("evt_athletics_26", 0),
      picsByIndex("evt_athletics_26", 1),
      picsByIndex("evt_athletics_26", 2),
      picsByIndex("evt_athletics_26", 3),
      picsByIndex("evt_athletics_26", 4),
      picsByIndex("evt_athletics_26", 5),
    ],
  },
  {
    id: "evt_art_open",
    title: "Spring art open house",
    summary: "Gallery walk of term projects with light refreshments.",
    description:
      "Primary and middle school exhibited printmaking, ceramics, and digital art on shared screens. Student docents led small groups; the PTA sponsored framing for twelve pieces now rotating in the admin corridor.",
    venue: "Arts wing · Gallery & courtyard",
    startDate: "2026-04-22",
    startTimeHHMM: "15:00",
    endTimeHHMM: "19:00",
    category: "Arts",
    imageUrls: [
      picsByIndex("evt_art_open", 0),
      picsByIndex("evt_art_open", 1),
      picsByIndex("evt_art_open", 2),
    ],
  },
  {
    id: "evt_quiz_may",
    title: "Inter-school general quiz (host)",
    summary: "Gurukull hosts eight schools; parents welcome as audience.",
    description:
      "Prelims in the morning, buzzer finals post-lunch. Parking will be directed via Gate 2. Snack coupons for student volunteers are issued from the help desk. Live scoreboard streams to the foyer screens.",
    venue: "Auditorium + Foyer",
    startDate: "2026-05-08",
    startTimeHHMM: "09:00",
    endTimeHHMM: "16:00",
    category: "Competition",
    imageUrls: [picsByIndex("evt_quiz_may", 0), picsByIndex("evt_quiz_may", 1)],
  },
  {
    id: "evt_summer_fete",
    title: "Summer community fete",
    summary: "Food stalls, games ring, and raffle for the scholarship fund.",
    description:
      "Bring hats and water bottles; sun shades will line the junior quadrangle. Raffle draw at 6:30 PM. Leftover perishables are donated to the partnered NGO—volunteer sign-up is on the portal.",
    venue: "Junior quadrangle & car park B",
    startDate: "2026-05-24",
    startTimeHHMM: "16:00",
    endTimeHHMM: "21:00",
    category: "Community",
    imageUrls: [
      picsByIndex("evt_summer_fete", 0),
      picsByIndex("evt_summer_fete", 1),
      picsByIndex("evt_summer_fete", 2),
    ],
  },
  {
    id: "evt_ptm_june",
    title: "PTM · Term review (all classes)",
    summary: "Slot booking opens two weeks prior; staggered by wing.",
    description:
      "Class teachers share progress folders; subject teachers rotate in shared subject rooms. Counsellor desk operates for senior secondary course choices. If you need a joint sibling slot, email the front office with both admission numbers.",
    venue: "All classroom wings",
    startDate: "2026-06-01",
    endDate: "2026-06-02",
    startTimeHHMM: "09:00",
    endTimeHHMM: "16:00",
    category: "PTM",
    imageUrls: [picsByIndex("evt_ptm_june", 0)],
  },
  {
    id: "evt_annual_day",
    title: "Annual day dress rehearsal (invited parents)",
    summary: "Closed technical rehearsal; selected parent observers only.",
    description:
      "Invite codes were emailed to class reps. Photography is permitted only from designated rows; official stills will appear in the portal album after the public show on 12 June.",
    venue: "Auditorium",
    startDate: "2026-06-05",
    startTimeHHMM: "14:00",
    endTimeHHMM: "18:30",
    category: "Performing arts",
    imageUrls: [picsByIndex("evt_annual_day", 0), picsByIndex("evt_annual_day", 1)],
  },
];

export function findSchoolEvent(id: string): DemoSchoolEvent | undefined {
  return demoSchoolEvents.find((e) => e.id === id);
}

export function allSchoolEventIds(): string[] {
  return demoSchoolEvents.map((e) => e.id);
}

/** YYYY-MM-DD for a calendar cell (local noon to avoid DST edge). */
export function isoFromYmd(y: number, m0: number, d: number): string {
  const mm = String(m0 + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

export function parseISODate(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

/** Inclusive range overlap with a calendar day. */
export function eventTouchesDate(ev: DemoSchoolEvent, dayIso: string): boolean {
  const day = parseISODate(dayIso).getTime();
  const start = parseISODate(ev.startDate).getTime();
  const end = parseISODate(ev.endDate ?? ev.startDate).getTime();
  return day >= start && day <= end;
}

export function isEventPast(ev: DemoSchoolEvent, todayIso = DEMO_TODAY_ISO): boolean {
  const end = parseISODate(ev.endDate ?? ev.startDate).getTime();
  const today = parseISODate(todayIso).getTime();
  return end < today;
}

export function isEventUpcoming(ev: DemoSchoolEvent, todayIso = DEMO_TODAY_ISO): boolean {
  const start = parseISODate(ev.startDate).getTime();
  const today = parseISODate(todayIso).getTime();
  return start >= today;
}

export function eventsForCalendarDay(
  dayIso: string,
  list: DemoSchoolEvent[] = demoSchoolEvents,
): DemoSchoolEvent[] {
  return list.filter((ev) => eventTouchesDate(ev, dayIso));
}

export function splitEventsByToday(todayIso = DEMO_TODAY_ISO): {
  upcoming: DemoSchoolEvent[];
  past: DemoSchoolEvent[];
} {
  const upcoming = demoSchoolEvents
    .filter((e) => isEventUpcoming(e, todayIso))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = demoSchoolEvents
    .filter((e) => isEventPast(e, todayIso))
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
  return { upcoming, past };
}

export function formatEventDateRange(ev: DemoSchoolEvent): string {
  const opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  const s = parseISODate(ev.startDate).toLocaleDateString("en-IN", opts);
  if (!ev.endDate || ev.endDate === ev.startDate) return s;
  const e = parseISODate(ev.endDate).toLocaleDateString("en-IN", opts);
  return `${s} – ${e}`;
}

export function formatTimeRange(ev: DemoSchoolEvent): string | null {
  if (!ev.startTimeHHMM) return null;
  const end = ev.endTimeHHMM ?? "";
  return end ? `${ev.startTimeHHMM} – ${end}` : ev.startTimeHHMM;
}
