import {
  ArtAnnouncements,
  ArtAttendance,
  ArtLinkedStudents,
} from "@/components/portal/art/ParentHomeStatArt";
import { ParentFeesStatCard } from "@/components/portal/ParentFeesStatCard";
import { ParentNextStepsCard } from "@/components/portal/ParentNextStepsCard";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { StatCard } from "@/components/portal/StatCard";
import { demoAttendanceAveragePercent } from "@/lib/demoData/parentAttendanceCalendar";
import { demoParent, demoUnreadAnnouncementCount } from "@/lib/demoData/parentPortal";

export default function ParentHomePage() {
  const attendanceAvg = demoAttendanceAveragePercent();

  return (
    <PortalPageChrome
      title="Dashboard"
      description={`Welcome back, ${demoParent.fullName.split(" ")[0]}—overview for your linked students at ${demoParent.schoolName}.`}
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Linked students"
          value={String(demoParent.children.length)}
          hint={`${demoParent.schoolName} · Demo`}
          icon={<ArtLinkedStudents />}
        />
        <ParentFeesStatCard />
        <StatCard
          label="Attendance"
          value={`${attendanceAvg}%`}
          hint="Average across children · Demo"
          icon={<ArtAttendance />}
        />
        <StatCard
          label="Announcements"
          value={String(demoUnreadAnnouncementCount)}
          hint="Unread in demo feed"
          icon={<ArtAnnouncements />}
        />
      </div>

      <ParentNextStepsCard />
    </PortalPageChrome>
  );
}
