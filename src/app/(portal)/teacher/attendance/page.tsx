import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import Link from "next/link";
import { TeacherAttendanceSheet } from "@/components/portal/teacher/TeacherAttendanceSheet";
import { getTeacherClasses } from "@/lib/demoData/teacherPortalDemo";

export default function TeacherAttendancePage() {
  const classTeacher = getTeacherClasses().filter((c) => c.isClassTeacher);
  const cls = classTeacher[0] ?? null;

  return (
    <PortalPageChrome
      title="Attendance"
      description="Take attendance for your class-teacher section only. Mark students present, absent, or late (demo)."
    >
      {cls ? (
        <TeacherAttendanceSheet classId={cls.id} />
      ) : (
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-5">
          <p className="text-sm font-medium text-slate-900">
            No class-teacher section assigned
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Attendance can only be taken by the class teacher. In this demo profile,
            you currently have no class-teacher assignment.
          </p>
          <Link
            href="/teacher/classes"
            className="mt-4 inline-flex rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            View my classes
          </Link>
        </div>
      )}
    </PortalPageChrome>
  );
}

