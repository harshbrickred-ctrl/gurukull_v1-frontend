import { ParentStudentCard } from "@/components/portal/ParentStudentCard";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { demoParent } from "@/lib/demoData/parentPortal";

export default function ParentChildrenPage() {
  return (
    <PortalPageChrome
      title="My children"
      description="Students linked to your parent account—photos and details are illustrative for this demo."
    >
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        Demo data · {demoParent.children.length} linked
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {demoParent.children.map((student, index) => (
          <ParentStudentCard
            key={student.id}
            student={student}
            priority={index === 0}
            enterIndex={index}
          />
        ))}
      </div>
    </PortalPageChrome>
  );
}
