import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { TeacherTimetableWeek } from "@/components/portal/teacher/TeacherTimetableWeek";
import { TeacherClassesHub } from "@/components/portal/teacher/TeacherClassesHub";

export default function TeacherClassesPage() {
  return (
    <PortalPageChrome
      title="My classes"
      description="Your teaching timetable and assigned classes. Class-level info appears for your class-teacher section (demo)."
    >
      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Timetable · week view
        </h3>
        <TeacherTimetableWeek />
      </section>

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Assigned classes
        </h3>
        <TeacherClassesHub />
      </section>
    </PortalPageChrome>
  );
}

