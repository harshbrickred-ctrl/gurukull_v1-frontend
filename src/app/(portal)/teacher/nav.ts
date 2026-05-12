import type { PortalNavGroup } from "@/components/portal/PortalSidebar";

export const teacherNavGroups: PortalNavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/teacher", label: "Home", icon: "home" }],
  },
  {
    label: "Classroom",
    items: [
      { href: "/teacher/classes", label: "My classes", icon: "classes" },
      { href: "/teacher/attendance", label: "Attendance", icon: "attendance" },
      { href: "/teacher/homework", label: "Homework", icon: "homework" },
      { href: "/teacher/assessments", label: "Assessments", icon: "assessments" },
    ],
  },
  {
    label: "Requests",
    items: [
      { href: "/teacher/leave", label: "Leave approvals", icon: "leaveApprovals" },
      { href: "/teacher/my-leave", label: "My leave", icon: "myLeave" },
      { href: "/teacher/meetings", label: "Meeting requests", icon: "meetings" },
    ],
  },
  {
    label: "Communication",
    items: [
      { href: "/teacher/messages", label: "Messages", icon: "messages" },
      { href: "/teacher/announcements", label: "Announcements", icon: "announcements" },
    ],
  },
];

export function getTeacherPageTitle(pathname: string): string {
  if (pathname.startsWith("/teacher/announcements")) return "Announcements";
  if (pathname.startsWith("/teacher/messages")) return "Messages";
  if (pathname.startsWith("/teacher/meetings")) return "Meeting requests";
  if (pathname.startsWith("/teacher/my-leave")) return "My leave";
  if (pathname.startsWith("/teacher/leave")) return "Leave approvals";
  if (pathname.startsWith("/teacher/assessments")) return "Assessments";
  if (pathname.startsWith("/teacher/homework")) return "Homework";
  if (pathname.startsWith("/teacher/attendance")) return "Attendance";
  if (pathname.startsWith("/teacher/classes")) return "My classes";
  return "Home";
}

