import { ParentProfileEditor } from "@/components/portal/ParentProfileEditor";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { getMergedParentProfile } from "@/lib/demoData/parentProfileStorage";

export default function ParentProfilePage() {
  const school = getMergedParentProfile().schoolName;

  return (
    <PortalPageChrome
      title="My profile"
      description={`School-linked contact details for ${school}. Only fields the school needs are shown here.`}
    >
      <ParentProfileEditor />
    </PortalPageChrome>
  );
}
