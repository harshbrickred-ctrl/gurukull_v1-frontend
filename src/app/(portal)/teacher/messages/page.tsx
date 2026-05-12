import { PortalPageChrome } from "@/components/portal/PortalPageChrome";

export default function TeacherMessagesPage() {
  return (
    <PortalPageChrome
      title="Messages"
      description="Send and respond to parent messages (placeholder)."
    >
      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-5">
        <p className="text-sm font-medium text-slate-900">Placeholder</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          This will become the teacher’s inbox with threads per parent/student.
        </p>
      </div>
    </PortalPageChrome>
  );
}

