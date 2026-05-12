import Link from "next/link";

import {
  classSubtitle,
  classTitle,
  getTeacherClasses,
} from "@/lib/demoData/teacherPortalDemo";

export function TeacherClassesHub() {
  const classes = getTeacherClasses();
  const classTeacher = classes.filter((c) => c.isClassTeacher);

  return (
    <div className="space-y-5">
      <p className="text-xs text-slate-600">
        Your assigned classes (demo). Open a class where you are the{" "}
        <strong>class teacher</strong> to see class-level info.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {classes.map((c) => {
          const canOpen = c.isClassTeacher;
          return (
            <div
              key={c.id}
              className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                {c.isClassTeacher ? "Class teacher" : "Subject teacher"}
              </p>
              <p className="mt-1 text-base font-semibold text-slate-900">
                {classTitle(c)}
              </p>
              <p className="mt-1 text-xs text-slate-600">{classSubtitle(c)}</p>
              <p className="mt-2 text-[11px] text-slate-500">
                Base rooms: {c.roomBase}
              </p>

              {canOpen ? (
                <Link
                  href={`/teacher/classes/${c.id}`}
                  className="mt-4 inline-flex rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
                >
                  Open class →
                </Link>
              ) : (
                <p className="mt-4 text-[11px] text-slate-500">
                  Class info is shown only for your class-teacher section in this
                  portal.
                </p>
              )}
            </div>
          );
        })}
      </div>

      {classTeacher.length > 0 ? (
        <p className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-[11px] text-slate-600">
          Class teacher sections:{" "}
          <strong className="text-slate-900">
            {classTeacher.map((c) => classTitle(c)).join(", ")}
          </strong>
          .
        </p>
      ) : null}
    </div>
  );
}

