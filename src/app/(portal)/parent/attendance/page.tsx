import { ParentAttendanceExperience } from "@/components/portal/attendance/ParentAttendanceExperience";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { ATTENDANCE_ACADEMIC_YEAR_LABEL } from "@/lib/demoData/parentAttendanceCalendar";
import { demoParent } from "@/lib/demoData/parentPortal";

export default function ParentAttendancePage() {
  return (
    <PortalPageChrome
      title="Attendance"
      description={`Pick a child to review their calendar month by month. Colours show each day at a glance; the table below summarises ${ATTENDANCE_ACADEMIC_YEAR_LABEL} with month-wise and yearly percentages (demo data).`}
    >
      <ParentAttendanceExperience students={demoParent.children} />
    </PortalPageChrome>
  );
}
