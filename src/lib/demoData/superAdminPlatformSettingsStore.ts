import { appendAuditLog } from "./superAdminSecurityStore";

export const SUPER_ADMIN_PLATFORM_SETTINGS_KEY = "gurukull_super_admin_platform_settings_v1";
export const SUPER_ADMIN_PLATFORM_SETTINGS_EVENT = "gurukull-super-admin-platform-settings-update";

export type PlatformSettings = {
  platformDisplayName: string;
  productSubtitle: string;
  supportEmail: string;
  defaultTimezone: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  maxUploadMbPerTenant: number;
  emailFromName: string;
  emailFromAddress: string;
  smsEnabled: boolean;
  paymentGatewayLabel: string;
  featureOnlinePayments: boolean;
  featureParentMessaging: boolean;
  featurePublicApi: boolean;
  backupRetentionDays: number;
  lastBackupAtISO: string | null;
};

const DEFAULTS: PlatformSettings = {
  platformDisplayName: "Gurukull Cloud",
  productSubtitle: "Multi-tenant school operations suite",
  supportEmail: "support@gurukull.com",
  defaultTimezone: "Asia/Kolkata",
  maintenanceMode: false,
  maintenanceMessage: "We are upgrading the platform. Please try again shortly.",
  maxUploadMbPerTenant: 250,
  emailFromName: "Gurukull",
  emailFromAddress: "noreply@gurukull.com",
  smsEnabled: true,
  paymentGatewayLabel: "Razorpay (demo)",
  featureOnlinePayments: true,
  featureParentMessaging: true,
  featurePublicApi: false,
  backupRetentionDays: 30,
  lastBackupAtISO: new Date(Date.now() - 6 * 3600000).toISOString(),
};

function nowISO(): string {
  return new Date().toISOString();
}

function mergeWithDefaults(raw: unknown): PlatformSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULTS };
  const o = raw as Record<string, unknown>;
  return {
    platformDisplayName: typeof o.platformDisplayName === "string" ? o.platformDisplayName : DEFAULTS.platformDisplayName,
    productSubtitle: typeof o.productSubtitle === "string" ? o.productSubtitle : DEFAULTS.productSubtitle,
    supportEmail: typeof o.supportEmail === "string" ? o.supportEmail : DEFAULTS.supportEmail,
    defaultTimezone: typeof o.defaultTimezone === "string" ? o.defaultTimezone : DEFAULTS.defaultTimezone,
    maintenanceMode: typeof o.maintenanceMode === "boolean" ? o.maintenanceMode : DEFAULTS.maintenanceMode,
    maintenanceMessage:
      typeof o.maintenanceMessage === "string" ? o.maintenanceMessage : DEFAULTS.maintenanceMessage,
    maxUploadMbPerTenant:
      typeof o.maxUploadMbPerTenant === "number" && Number.isFinite(o.maxUploadMbPerTenant)
        ? Math.min(5000, Math.max(10, Math.round(o.maxUploadMbPerTenant)))
        : DEFAULTS.maxUploadMbPerTenant,
    emailFromName: typeof o.emailFromName === "string" ? o.emailFromName : DEFAULTS.emailFromName,
    emailFromAddress: typeof o.emailFromAddress === "string" ? o.emailFromAddress : DEFAULTS.emailFromAddress,
    smsEnabled: typeof o.smsEnabled === "boolean" ? o.smsEnabled : DEFAULTS.smsEnabled,
    paymentGatewayLabel: typeof o.paymentGatewayLabel === "string" ? o.paymentGatewayLabel : DEFAULTS.paymentGatewayLabel,
    featureOnlinePayments:
      typeof o.featureOnlinePayments === "boolean" ? o.featureOnlinePayments : DEFAULTS.featureOnlinePayments,
    featureParentMessaging:
      typeof o.featureParentMessaging === "boolean" ? o.featureParentMessaging : DEFAULTS.featureParentMessaging,
    featurePublicApi: typeof o.featurePublicApi === "boolean" ? o.featurePublicApi : DEFAULTS.featurePublicApi,
    backupRetentionDays:
      typeof o.backupRetentionDays === "number" && Number.isFinite(o.backupRetentionDays)
        ? Math.min(365, Math.max(7, Math.round(o.backupRetentionDays)))
        : DEFAULTS.backupRetentionDays,
    lastBackupAtISO:
      o.lastBackupAtISO === null || typeof o.lastBackupAtISO === "string"
        ? (o.lastBackupAtISO as string | null)
        : DEFAULTS.lastBackupAtISO,
  };
}

export function readPlatformSettings(): PlatformSettings {
  if (typeof window === "undefined") return { ...DEFAULTS };
  try {
    const raw = localStorage.getItem(SUPER_ADMIN_PLATFORM_SETTINGS_KEY);
    if (!raw) return { ...DEFAULTS };
    return mergeWithDefaults(JSON.parse(raw) as unknown);
  } catch {
    return { ...DEFAULTS };
  }
}

export function writePlatformSettings(next: PlatformSettings, opts?: { audit?: boolean }): void {
  if (typeof window === "undefined") return;
  const merged = mergeWithDefaults(next);
  localStorage.setItem(SUPER_ADMIN_PLATFORM_SETTINGS_KEY, JSON.stringify(merged));
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_PLATFORM_SETTINGS_EVENT));
  if (opts?.audit !== false) {
    appendAuditLog({
      actorKind: "SUPER_ADMIN",
      actorEmail: "superadmin@gurukull.com",
      schoolId: null,
      schoolName: null,
      action: "PLATFORM_SETTINGS_UPDATED",
      entityType: "PlatformSettings",
      entityId: "global",
      detail: "Configuration saved (demo)",
      ip: "127.0.0.1",
    });
  }
}

export function resetPlatformSettingsToDefaults(): void {
  writePlatformSettings({ ...DEFAULTS }, { audit: true });
}

export function recordDemoBackupRun(): void {
  const cur = readPlatformSettings();
  writePlatformSettings({ ...cur, lastBackupAtISO: nowISO() }, { audit: true });
}

export function platformSettingsSummary(settings: PlatformSettings): {
  maintenance: boolean;
  featuresOn: number;
  backupAgeLabel: string;
} {
  let featuresOn = 0;
  if (settings.featureOnlinePayments) featuresOn++;
  if (settings.featureParentMessaging) featuresOn++;
  if (settings.featurePublicApi) featuresOn++;
  if (settings.smsEnabled) featuresOn++;

  let backupAgeLabel = "Never";
  if (settings.lastBackupAtISO) {
    const h = Math.max(0, Math.round((Date.now() - Date.parse(settings.lastBackupAtISO)) / 3600000));
    backupAgeLabel = h < 1 ? "< 1h ago" : `${h}h ago`;
  }

  return { maintenance: settings.maintenanceMode, featuresOn, backupAgeLabel };
}

export const PLATFORM_TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "America/New_York",
  "UTC",
] as const;
