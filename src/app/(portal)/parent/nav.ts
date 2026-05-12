import type { PortalNavGroup } from "@/components/portal/PortalSidebar";

export const parentNavGroups: PortalNavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/parent", label: "Home", icon: "home" }],
  },
  {
    label: "Family",
    items: [
      { href: "/parent/children", label: "My children", icon: "children" },
      { href: "/parent/profile", label: "My profile", icon: "profile" },
    ],
  },
  {
    label: "School",
    items: [
      { href: "/parent/fees", label: "Fees", icon: "fees" },
      { href: "/parent/attendance", label: "Attendance", icon: "attendance" },
      { href: "/parent/announcements", label: "Announcements", icon: "announcements" },
      { href: "/parent/messages", label: "Messages", icon: "messages" },
    ],
  },
  {
    label: "Programme",
    items: [
      { href: "/parent/academic", label: "Academic", icon: "academic" },
      { href: "/parent/events", label: "Events", icon: "events" },
      { href: "/parent/leave", label: "Leave", icon: "leave" },
      { href: "/parent/meetings", label: "Meetings", icon: "meetings" },
    ],
  },
];

export function getParentPageTitle(pathname: string): string {
  if (pathname.startsWith("/parent/messages")) return "Messages";
  if (pathname.startsWith("/parent/announcements")) return "Announcements";
  if (pathname.startsWith("/parent/meetings")) return "Meetings";
  if (pathname.startsWith("/parent/leave")) return "Leave";
  if (pathname.startsWith("/parent/events/calendar")) return "Event calendar";
  if (pathname.startsWith("/parent/events/")) return "School event";
  if (pathname.startsWith("/parent/events")) return "Events";
  if (pathname.includes("/parent/academic/student/")) {
    if (pathname.includes("/timetable")) return "Timetable";
    if (pathname.includes("/homework")) return "Homework";
    if (pathname.includes("/assessments")) return "Assessments";
    if (pathname.includes("/exams")) return "Exam calendar";
    return "Academic";
  }
  if (pathname.startsWith("/parent/academic")) return "Academic";
  if (pathname.startsWith("/parent/attendance")) return "Attendance";
  if (pathname.includes("/parent/fees/invoice/") && pathname.endsWith("/receipt"))
    return "Receipt";
  if (pathname.includes("/parent/fees/invoice/")) return "Invoice";
  if (pathname.includes("/parent/fees/student/")) return "Student fees";
  if (pathname.startsWith("/parent/fees")) return "Fees";
  if (pathname.startsWith("/parent/children")) return "My children";
  if (pathname.startsWith("/parent/profile")) return "My profile";
  return "Home";
}
