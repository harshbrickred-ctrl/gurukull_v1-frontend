import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { StatCard } from "@/components/portal/StatCard";
import { BookOpen, CalendarDays, ClipboardCheck } from "lucide-react";

export default function StudentHomePage() {
  return (
    <PortalPageChrome
      title="Dashboard"
      description="Your school day at a glance—placeholder until live data is connected."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Today"
          value="5 periods"
          hint="Demo timetable summary"
          icon={<CalendarDays className="h-5 w-5" />}
        />
        <StatCard
          label="Homework due"
          value="2"
          hint="Due this week"
          icon={<BookOpen className="h-5 w-5" />}
        />
        <StatCard
          label="Attendance"
          value="97%"
          hint="This month"
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
      </div>

      <div className="glass-medium surface-lift rounded-2xl p-4">
        <p className="text-sm font-medium text-slate-900">Welcome back</p>
        <p className="mt-1 text-xs text-slate-600">
          Explore timetable, attendance, homework, exams, report cards, and your read-only profile
          from the sidebar.
          Numbers shown are illustrative only.
        </p>
      </div>
    </PortalPageChrome>
  );
}
