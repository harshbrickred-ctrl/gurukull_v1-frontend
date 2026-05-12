import { ParentAttendanceExperience } from "@/components/portal/attendance/ParentAttendanceExperience";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { ATTENDANCE_ACADEMIC_YEAR_LABEL } from "@/lib/demoData/parentAttendanceCalendar";
import { demoStudentPortalSelf } from "@/lib/demoData/parentPortal";

export default function StudentAttendancePage() {
  const self = demoStudentPortalSelf();

  return (
    <PortalPageChrome
      title="Attendance"
      description={`Your calendar month by month. Colours show each day at a glance; the table summarises ${ATTENDANCE_ACADEMIC_YEAR_LABEL} with month-wise and yearly percentages (same demo data as the parent portal for your profile).`}
    >
      <ParentAttendanceExperience students={[self]} singleStudentHeading="Your attendance" />
    </PortalPageChrome>
  );
}
