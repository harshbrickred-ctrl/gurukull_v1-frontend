import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { demoParent } from "@/lib/demoData/parentPortal";

export default function ParentMessagesPage() {
  return (
    <PortalPageChrome
      title="Messages"
      description="Inbox between parents and class teachers—demo shell until messaging is connected."
    >
      <div className="glass-medium surface-lift rounded-2xl p-8 text-center text-sm text-slate-600">
        <p>No messages yet for {demoParent.fullName}.</p>
        <p className="mt-2 text-xs text-slate-500">
          When teachers send an update, it will appear in this thread list with
          read receipts—this is a demo empty state.
        </p>
      </div>
    </PortalPageChrome>
  );
}
