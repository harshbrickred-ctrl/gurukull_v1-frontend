"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  CloudCog,
  Mail,
  RotateCcw,
  Save,
  Server,
  Shield,
  ToggleLeft,
  Wrench,
} from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  PLATFORM_TIMEZONES,
  platformSettingsSummary,
  readPlatformSettings,
  recordDemoBackupRun,
  resetPlatformSettingsToDefaults,
  SUPER_ADMIN_PLATFORM_SETTINGS_EVENT,
  writePlatformSettings,
  type PlatformSettings,
} from "@/lib/demoData/superAdminPlatformSettingsStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

function FieldLabel({ children, hint }: { children: string; hint?: string }) {
  return (
    <div className="mb-1.5">
      <p className="text-xs font-semibold text-slate-800">{children}</p>
      {hint ? <p className="text-[11px] text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function SuperAdminPlatformSettingsWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.platform.write");
  const [bump, setBump] = useState(0);
  const [draft, setDraft] = useState<PlatformSettings | null>(null);
  const [savedSig, setSavedSig] = useState("");
  const [banner, setBanner] = useState<"idle" | "saved" | "backup">("idle");

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_PLATFORM_SETTINGS_EVENT, fn);
    return () => window.removeEventListener(SUPER_ADMIN_PLATFORM_SETTINGS_EVENT, fn);
  }, []);

  useEffect(() => {
    const s = readPlatformSettings();
    setDraft(s);
    setSavedSig(JSON.stringify(s));
    setBanner("idle");
  }, [bump]);

  const summary = useMemo(() => (draft ? platformSettingsSummary(draft) : null), [draft]);
  const dirty = useMemo(() => {
    if (!draft) return false;
    return JSON.stringify(draft) !== savedSig;
  }, [draft, savedSig]);

  if (!draft || !summary) {
    return (
      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-8 text-center text-sm text-slate-600">
        Loading platform settings…
      </div>
    );
  }

  const patch = (p: Partial<PlatformSettings>) => setDraft((d) => (d ? { ...d, ...p } : d));

  const onSave = () => {
    if (!canWrite || !draft) return;
    writePlatformSettings(draft);
    setSavedSig(JSON.stringify(draft));
    setBanner("saved");
    window.setTimeout(() => setBanner("idle"), 2500);
  };

  const onReset = () => {
    if (!canWrite) return;
    if (!window.confirm("Reset all platform settings to demo defaults?")) return;
    resetPlatformSettingsToDefaults();
  };

  const onBackupNow = () => {
    if (!canWrite) return;
    recordDemoBackupRun();
    setBanner("backup");
    window.setTimeout(() => setBanner("idle"), 2500);
  };

  const disabled = !canWrite;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Maintenance"
          value={summary.maintenance ? "On" : "Off"}
          hint="Tenant-facing gate (demo)"
          icon={<Wrench className="h-5 w-5" />}
        />
        <StatCard
          label="Last backup"
          value={summary.backupAgeLabel}
          hint="Synthetic job timestamp"
          icon={<Archive className="h-5 w-5" />}
        />
        <StatCard
          label="Delivery & flags"
          value={String(summary.featuresOn)}
          hint="SMS + feature toggles on"
          icon={<ToggleLeft className="h-5 w-5" />}
        />
        <StatCard
          label="Write access"
          value={canWrite ? "Enabled" : "View only"}
          hint="Requires saas.platform.write"
          icon={<Shield className="h-5 w-5" />}
        />
      </div>

      {draft.maintenanceMode ? (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
          <p className="font-semibold">Maintenance mode is ON</p>
          <p className="mt-1 text-xs text-amber-900/90">
            New sessions would see your message below. Existing sessions are unchanged in this demo.
          </p>
        </div>
      ) : null}

      {banner === "saved" ? (
        <p className="text-sm font-semibold text-emerald-800">Settings saved. An audit row was recorded.</p>
      ) : null}
      {banner === "backup" ? (
        <p className="text-sm font-semibold text-emerald-800">Backup timestamp updated (demo).</p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-600">
          Changes persist in <span className="font-mono">localStorage</span> for this browser.
        </p>
        <div className="flex flex-wrap gap-2">
          {canWrite ? (
            <>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
                Reset defaults
              </button>
              <button
                type="button"
                disabled={!dirty}
                onClick={onSave}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-600/30 bg-cyan-600 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Save className="h-4 w-4" />
                Save changes
              </button>
            </>
          ) : (
            <p className="text-xs text-slate-600">
              Editing requires <span className="font-mono">saas.platform.write</span>.
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <CloudCog className="h-5 w-5 text-cyan-700" />
            <p className="text-sm font-semibold">Brand & support</p>
          </div>
          <div className="space-y-3">
            <div>
              <FieldLabel hint="Shown in Super Admin chrome and emails" children="Platform display name" />
              <input
                value={draft.platformDisplayName}
                disabled={disabled}
                onChange={(e) => patch({ platformDisplayName: e.target.value })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <FieldLabel children="Product subtitle" />
              <input
                value={draft.productSubtitle}
                disabled={disabled}
                onChange={(e) => patch({ productSubtitle: e.target.value })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <FieldLabel hint="Escalations and SLA notices" children="Support email" />
              <input
                value={draft.supportEmail}
                disabled={disabled}
                onChange={(e) => patch({ supportEmail: e.target.value })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
                type="email"
              />
            </div>
            <div>
              <FieldLabel children="Default timezone" />
              <select
                value={draft.defaultTimezone}
                disabled={disabled}
                onChange={(e) => patch({ defaultTimezone: e.target.value })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              >
                {PLATFORM_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <Server className="h-5 w-5 text-cyan-700" />
            <p className="text-sm font-semibold">Limits & maintenance</p>
          </div>
          <div className="space-y-3">
            <div>
              <FieldLabel hint="Per-tenant uploads (attachments, imports)" children="Max upload (MB / tenant)" />
              <input
                type="number"
                min={10}
                max={5000}
                value={draft.maxUploadMbPerTenant}
                disabled={disabled}
                onChange={(e) => patch({ maxUploadMbPerTenant: Number(e.target.value) || draft.maxUploadMbPerTenant })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={draft.maintenanceMode}
                disabled={disabled}
                onChange={(e) => patch({ maintenanceMode: e.target.checked })}
                className="rounded border-slate-300"
              />
              Maintenance mode
            </label>
            <div>
              <FieldLabel children="Maintenance message" />
              <textarea
                value={draft.maintenanceMessage}
                disabled={disabled || !draft.maintenanceMode}
                onChange={(e) => patch({ maintenanceMessage: e.target.value })}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <Mail className="h-5 w-5 text-cyan-700" />
            <p className="text-sm font-semibold">Delivery & billing</p>
          </div>
          <div className="space-y-3">
            <div>
              <FieldLabel children="Email From — display name" />
              <input
                value={draft.emailFromName}
                disabled={disabled}
                onChange={(e) => patch({ emailFromName: e.target.value })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <FieldLabel children="Email From — address" />
              <input
                value={draft.emailFromAddress}
                disabled={disabled}
                onChange={(e) => patch({ emailFromAddress: e.target.value })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
                type="email"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={draft.smsEnabled}
                disabled={disabled}
                onChange={(e) => patch({ smsEnabled: e.target.checked })}
                className="rounded border-slate-300"
              />
              SMS channel enabled (demo)
            </label>
            <div>
              <FieldLabel hint="Configured in billing integration" children="Payment gateway" />
              <input
                value={draft.paymentGatewayLabel}
                readOnly
                className="w-full cursor-not-allowed rounded-xl border border-slate-900/10 bg-slate-50 px-3 py-2 text-sm text-slate-600"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <ToggleLeft className="h-5 w-5 text-cyan-700" />
            <p className="text-sm font-semibold">Feature flags</p>
          </div>
          <div className="space-y-3 text-sm text-slate-800">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.featureOnlinePayments}
                disabled={disabled}
                onChange={(e) => patch({ featureOnlinePayments: e.target.checked })}
                className="rounded border-slate-300"
              />
              Online fee payments
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.featureParentMessaging}
                disabled={disabled}
                onChange={(e) => patch({ featureParentMessaging: e.target.checked })}
                className="rounded border-slate-300"
              />
              Parent ↔ school messaging
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.featurePublicApi}
                disabled={disabled}
                onChange={(e) => patch({ featurePublicApi: e.target.checked })}
                className="rounded border-slate-300"
              />
              Public REST API (beta)
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-900">
              <Archive className="h-5 w-5 text-cyan-700" />
              <p className="text-sm font-semibold">Backups (demo)</p>
            </div>
            {canWrite ? (
              <button
                type="button"
                onClick={onBackupNow}
                className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
              >
                Record backup now
              </button>
            ) : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel hint="Point-in-time copies retained" children="Retention (days)" />
              <input
                type="number"
                min={7}
                max={365}
                value={draft.backupRetentionDays}
                disabled={disabled}
                onChange={(e) => patch({ backupRetentionDays: Number(e.target.value) || draft.backupRetentionDays })}
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <FieldLabel children="Last successful backup" />
              <input
                value={draft.lastBackupAtISO ? draft.lastBackupAtISO.replace("T", " ").slice(0, 19) + " UTC" : "—"}
                readOnly
                className="w-full cursor-not-allowed rounded-xl border border-slate-900/10 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-600"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
