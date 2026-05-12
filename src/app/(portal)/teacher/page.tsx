import Link from "next/link";

import { PortalPageChrome } from "@/components/portal/PortalPageChrome";

export default function TeacherHomePage() {
  return (
    <PortalPageChrome
      title="Teacher home"
      description="Quick actions for your class: attendance, homework, assessments, and approvals (demo scaffolding)."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/teacher/meetings"
          className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 transition hover:border-cyan-400/35"
        >
          <p className="text-sm font-semibold text-slate-900">Meeting requests</p>
          <p className="mt-1 text-xs text-slate-600">
            Approve/decline parent meeting requests and schedule date/time.
          </p>
        </Link>
        <Link
          href="/teacher/leave"
          className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 transition hover:border-cyan-400/35"
        >
          <p className="text-sm font-semibold text-slate-900">Leave approvals</p>
          <p className="mt-1 text-xs text-slate-600">
            Review submitted leave requests and mark approved/declined.
          </p>
        </Link>
        <Link
          href="/teacher/attendance"
          className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 transition hover:border-cyan-400/35"
        >
          <p className="text-sm font-semibold text-slate-900">Attendance</p>
          <p className="mt-1 text-xs text-slate-600">Placeholder page for now.</p>
        </Link>
        <Link
          href="/teacher/classes"
          className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 transition hover:border-cyan-400/35"
        >
          <p className="text-sm font-semibold text-slate-900">My classes</p>
          <p className="mt-1 text-xs text-slate-600">Placeholder page for now.</p>
        </Link>
      </div>
    </PortalPageChrome>
  );
}

