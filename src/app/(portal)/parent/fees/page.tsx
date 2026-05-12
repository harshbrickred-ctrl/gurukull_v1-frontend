import { FeesChildrenHub } from "@/components/portal/fees/FeesChildrenHub";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { FEES_ACADEMIC_YEAR_LABEL } from "@/lib/demoData/parentFeesWorkflow";
import { demoParent } from "@/lib/demoData/parentPortal";

export default function ParentFeesPage() {
  return (
    <PortalPageChrome
      title="Fees"
      description={`Pick a child to open their fee desk: class-wise structure, ${FEES_ACADEMIC_YEAR_LABEL} month ledger, receipts, and flexible payments (demo).`}
    >
      <FeesChildrenHub students={demoParent.children} />
    </PortalPageChrome>
  );
}
