import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminAuditLogsWorkspace } from "@/components/portal/superAdmin/SuperAdminAuditLogsWorkspace";

export default function SuperAdminAuditLogsPage() {
  return (
    <PortalPageChrome
      title="Audit logs"
      description="Immutable-style trail for tenant, billing, RBAC, and security actions; export filtered rows (demo)."
    >
      <SuperAdminAuditLogsWorkspace />
    </PortalPageChrome>
  );
}

