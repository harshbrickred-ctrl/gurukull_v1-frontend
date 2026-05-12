import type { PortalNavGroup } from "@/components/portal/PortalSidebar";

export const studentNavGroups: PortalNavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/student", label: "Home", icon: "home" },
      { href: "/student/profile", label: "Profile", icon: "profile" },
    ],
  },
  {
    label: "Learning",
    items: [
      { href: "/student/timetable", label: "Timetable", icon: "attendance" },
      { href: "/student/attendance", label: "Attendance", icon: "attendance" },
      { href: "/student/homework", label: "Homework", icon: "homework" },
      { href: "/student/exams", label: "Exams", icon: "events" },
      { href: "/student/report-cards", label: "Report cards", icon: "assessments" },
      { href: "/student/announcements", label: "Announcements", icon: "announcements" },
    ],
  },
];

export function getStudentPageTitle(pathname: string): string {
  if (pathname.startsWith("/student/announcements")) return "Announcements";
  if (pathname.startsWith("/student/exams")) return "Exam calendar";
  if (pathname.startsWith("/student/report-cards")) return "Report cards";
  if (pathname.startsWith("/student/homework")) return "Homework";
  if (pathname.startsWith("/student/attendance")) return "Attendance";
  if (pathname.startsWith("/student/timetable")) return "Timetable";
  if (pathname.startsWith("/student/profile")) return "Profile";
  return "Home";
}
