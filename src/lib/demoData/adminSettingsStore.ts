export const ADMIN_SETTINGS_STORAGE_KEY = "gurukull_admin_settings_v1";

export const ADMIN_SETTINGS_EVENT = "gurukull-admin-settings-update";

export type WeekdayCode = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export type AdminSettings = {
  version: 1;
  updatedAtISO: string;

  school: {
    legalName: string;
    shortName: string;
    board: string;
    boardRegistrationNo: string;
    affiliationValidTo: string;
    schoolCode: string;
    websiteUrl: string;
  };

  contact: {
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    principalName: string;
    phoneOffice: string;
    phoneAdmissions: string;
    emailGeneral: string;
    emailAccounts: string;
  };

  academic: {
    sessionLabel: string;
    sessionStartISO: string;
    sessionEndISO: string;
    workingDays: WeekdayCode[];
    defaultBellStart: string;
    periodsPerDay: number;
    periodMinutes: number;
    assemblyMinutes: number;
  };

  regional: {
    timezone: string;
    locale: string;
    dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
    currencyCode: string;
    taxIdLabel: string;
    taxIdValue: string;
  };

  notifications: {
    emailDigestHourLocal: number;
    notifyFeeReminders: boolean;
    notifyLeaveTeacherToAdmin: boolean;
    notifyTeacherMeetingRequests: boolean;
    notifyAnnouncementPublish: boolean;
    smsGatewayEnabled: boolean;
  };

  finance: {
    defaultFeeDueDayOfMonth: number;
    lateFeeGraceDays: number;
    lateFeePercentPerMonth: number;
    receiptPrefix: string;
  };

  security: {
    adminSessionTimeoutMinutes: number;
    requireMfaForAdmins: boolean;
    allowParentFileUploads: boolean;
    maxAttachmentMb: number;
  };

  portal: {
    maintenanceMode: boolean;
    maintenanceMessage: string;
    showDemoWatermark: boolean;
    defaultLandingMessage: string;
  };

  branding: {
    logoDataUrl: string | null;
  };

  integrations: {
    paymentGatewayLabel: string;
    paymentGatewayStatus: "NOT_CONNECTED" | "SANDBOX" | "LIVE";
    smsProviderLabel: string;
    smsProviderStatus: "NOT_CONNECTED" | "CONFIGURED";
    emailProviderLabel: string;
    emailProviderStatus: "NOT_CONNECTED" | "CONFIGURED";
  };

  data: {
    auditRetentionDays: number;
    backupReminderWeekday: WeekdayCode;
    anonymizeExports: boolean;
  };
};

export const WEEKDAY_OPTIONS: { code: WeekdayCode; label: string }[] = [
  { code: "MON", label: "Mon" },
  { code: "TUE", label: "Tue" },
  { code: "WED", label: "Wed" },
  { code: "THU", label: "Thu" },
  { code: "FRI", label: "Fri" },
  { code: "SAT", label: "Sat" },
  { code: "SUN", label: "Sun" },
];

function nowISO(): string {
  return new Date().toISOString();
}

export function defaultAdminSettings(): AdminSettings {
  return {
    version: 1,
    updatedAtISO: nowISO(),
    school: {
      legalName: "Gurukull International School",
      shortName: "GIS",
      board: "CBSE",
      boardRegistrationNo: "CBSE-AFF-123456",
      affiliationValidTo: "2028-03-31",
      schoolCode: "UDISE-09123456789",
      websiteUrl: "https://school.example",
    },
    contact: {
      addressLine1: "12 Lake View Road",
      addressLine2: "Near City Park",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560001",
      country: "India",
      principalName: "Dr. Ananya Rao",
      phoneOffice: "+91-80-1234-5678",
      phoneAdmissions: "+91-80-1234-5679",
      emailGeneral: "office@school.example",
      emailAccounts: "accounts@school.example",
    },
    academic: {
      sessionLabel: "2025–26",
      sessionStartISO: "2025-04-01",
      sessionEndISO: "2026-03-31",
      workingDays: ["MON", "TUE", "WED", "THU", "FRI", "SAT"],
      defaultBellStart: "08:30",
      periodsPerDay: 8,
      periodMinutes: 45,
      assemblyMinutes: 15,
    },
    regional: {
      timezone: "Asia/Kolkata",
      locale: "en-IN",
      dateFormat: "DD/MM/YYYY",
      currencyCode: "INR",
      taxIdLabel: "GSTIN",
      taxIdValue: "29AAAAA0000A1Z5",
    },
    notifications: {
      emailDigestHourLocal: 7,
      notifyFeeReminders: true,
      notifyLeaveTeacherToAdmin: true,
      notifyTeacherMeetingRequests: true,
      notifyAnnouncementPublish: true,
      smsGatewayEnabled: false,
    },
    finance: {
      defaultFeeDueDayOfMonth: 10,
      lateFeeGraceDays: 3,
      lateFeePercentPerMonth: 1,
      receiptPrefix: "GIS-RCPT",
    },
    security: {
      adminSessionTimeoutMinutes: 30,
      requireMfaForAdmins: false,
      allowParentFileUploads: true,
      maxAttachmentMb: 5,
    },
    portal: {
      maintenanceMode: false,
      maintenanceMessage:
        "We are upgrading systems. Parent and teacher portals may be briefly unavailable.",
      showDemoWatermark: true,
      defaultLandingMessage:
        "Welcome to the school portal. Use the role switcher on the home page to explore demos.",
    },
    branding: {
      logoDataUrl: null,
    },
    integrations: {
      paymentGatewayLabel: "Razorpay (demo)",
      paymentGatewayStatus: "SANDBOX",
      smsProviderLabel: "MSG91 (demo)",
      smsProviderStatus: "NOT_CONNECTED",
      emailProviderLabel: "SMTP / SendGrid (demo)",
      emailProviderStatus: "CONFIGURED",
    },
    data: {
      auditRetentionDays: 365,
      backupReminderWeekday: "SUN",
      anonymizeExports: false,
    },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function asWeekdayArray(v: unknown): WeekdayCode[] | null {
  if (!Array.isArray(v)) return null;
  const allowed = new Set(WEEKDAY_OPTIONS.map((w) => w.code));
  const out: WeekdayCode[] = [];
  for (const x of v) {
    if (typeof x === "string" && allowed.has(x as WeekdayCode)) out.push(x as WeekdayCode);
  }
  return out;
}

/** Coerce partial / legacy localStorage into a full settings object. */
export function normalizeAdminSettings(raw: unknown): AdminSettings {
  const base = defaultAdminSettings();
  if (!isRecord(raw) || raw.version !== 1) return base;

  const school = isRecord(raw.school) ? raw.school : {};
  const contact = isRecord(raw.contact) ? raw.contact : {};
  const academic = isRecord(raw.academic) ? raw.academic : {};
  const regional = isRecord(raw.regional) ? raw.regional : {};
  const notifications = isRecord(raw.notifications) ? raw.notifications : {};
  const finance = isRecord(raw.finance) ? raw.finance : {};
  const security = isRecord(raw.security) ? raw.security : {};
  const portal = isRecord(raw.portal) ? raw.portal : {};
  const branding = isRecord(raw.branding) ? raw.branding : {};
  const integrations = isRecord(raw.integrations) ? raw.integrations : {};
  const data = isRecord(raw.data) ? raw.data : {};

  const working = asWeekdayArray(academic.workingDays) ?? base.academic.workingDays;
  const df = regional.dateFormat;
  const dateFormat =
    df === "MM/DD/YYYY" || df === "YYYY-MM-DD" || df === "DD/MM/YYYY"
      ? df
      : base.regional.dateFormat;

  return {
    version: 1,
    updatedAtISO: typeof raw.updatedAtISO === "string" ? raw.updatedAtISO : base.updatedAtISO,
    school: {
      legalName: typeof school.legalName === "string" ? school.legalName : base.school.legalName,
      shortName: typeof school.shortName === "string" ? school.shortName : base.school.shortName,
      board: typeof school.board === "string" ? school.board : base.school.board,
      boardRegistrationNo:
        typeof school.boardRegistrationNo === "string"
          ? school.boardRegistrationNo
          : base.school.boardRegistrationNo,
      affiliationValidTo:
        typeof school.affiliationValidTo === "string"
          ? school.affiliationValidTo
          : base.school.affiliationValidTo,
      schoolCode: typeof school.schoolCode === "string" ? school.schoolCode : base.school.schoolCode,
      websiteUrl: typeof school.websiteUrl === "string" ? school.websiteUrl : base.school.websiteUrl,
    },
    contact: {
      addressLine1:
        typeof contact.addressLine1 === "string" ? contact.addressLine1 : base.contact.addressLine1,
      addressLine2:
        typeof contact.addressLine2 === "string" ? contact.addressLine2 : base.contact.addressLine2,
      city: typeof contact.city === "string" ? contact.city : base.contact.city,
      state: typeof contact.state === "string" ? contact.state : base.contact.state,
      pincode: typeof contact.pincode === "string" ? contact.pincode : base.contact.pincode,
      country: typeof contact.country === "string" ? contact.country : base.contact.country,
      principalName:
        typeof contact.principalName === "string" ? contact.principalName : base.contact.principalName,
      phoneOffice:
        typeof contact.phoneOffice === "string" ? contact.phoneOffice : base.contact.phoneOffice,
      phoneAdmissions:
        typeof contact.phoneAdmissions === "string"
          ? contact.phoneAdmissions
          : base.contact.phoneAdmissions,
      emailGeneral:
        typeof contact.emailGeneral === "string" ? contact.emailGeneral : base.contact.emailGeneral,
      emailAccounts:
        typeof contact.emailAccounts === "string" ? contact.emailAccounts : base.contact.emailAccounts,
    },
    academic: {
      sessionLabel:
        typeof academic.sessionLabel === "string" ? academic.sessionLabel : base.academic.sessionLabel,
      sessionStartISO:
        typeof academic.sessionStartISO === "string"
          ? academic.sessionStartISO
          : base.academic.sessionStartISO,
      sessionEndISO:
        typeof academic.sessionEndISO === "string" ? academic.sessionEndISO : base.academic.sessionEndISO,
      workingDays: working,
      defaultBellStart:
        typeof academic.defaultBellStart === "string"
          ? academic.defaultBellStart
          : base.academic.defaultBellStart,
      periodsPerDay:
        typeof academic.periodsPerDay === "number" && Number.isFinite(academic.periodsPerDay)
          ? Math.min(12, Math.max(1, Math.round(academic.periodsPerDay)))
          : base.academic.periodsPerDay,
      periodMinutes:
        typeof academic.periodMinutes === "number" && Number.isFinite(academic.periodMinutes)
          ? Math.min(120, Math.max(20, Math.round(academic.periodMinutes)))
          : base.academic.periodMinutes,
      assemblyMinutes:
        typeof academic.assemblyMinutes === "number" && Number.isFinite(academic.assemblyMinutes)
          ? Math.min(60, Math.max(0, Math.round(academic.assemblyMinutes)))
          : base.academic.assemblyMinutes,
    },
    regional: {
      timezone: typeof regional.timezone === "string" ? regional.timezone : base.regional.timezone,
      locale: typeof regional.locale === "string" ? regional.locale : base.regional.locale,
      dateFormat,
      currencyCode:
        typeof regional.currencyCode === "string" ? regional.currencyCode : base.regional.currencyCode,
      taxIdLabel: typeof regional.taxIdLabel === "string" ? regional.taxIdLabel : base.regional.taxIdLabel,
      taxIdValue: typeof regional.taxIdValue === "string" ? regional.taxIdValue : base.regional.taxIdValue,
    },
    notifications: {
      emailDigestHourLocal:
        typeof notifications.emailDigestHourLocal === "number" &&
        Number.isFinite(notifications.emailDigestHourLocal)
          ? Math.min(23, Math.max(0, Math.round(notifications.emailDigestHourLocal)))
          : base.notifications.emailDigestHourLocal,
      notifyFeeReminders:
        typeof notifications.notifyFeeReminders === "boolean"
          ? notifications.notifyFeeReminders
          : base.notifications.notifyFeeReminders,
      notifyLeaveTeacherToAdmin:
        typeof notifications.notifyLeaveTeacherToAdmin === "boolean"
          ? notifications.notifyLeaveTeacherToAdmin
          : base.notifications.notifyLeaveTeacherToAdmin,
      notifyTeacherMeetingRequests:
        typeof notifications.notifyTeacherMeetingRequests === "boolean"
          ? notifications.notifyTeacherMeetingRequests
          : base.notifications.notifyTeacherMeetingRequests,
      notifyAnnouncementPublish:
        typeof notifications.notifyAnnouncementPublish === "boolean"
          ? notifications.notifyAnnouncementPublish
          : base.notifications.notifyAnnouncementPublish,
      smsGatewayEnabled:
        typeof notifications.smsGatewayEnabled === "boolean"
          ? notifications.smsGatewayEnabled
          : base.notifications.smsGatewayEnabled,
    },
    finance: {
      defaultFeeDueDayOfMonth:
        typeof finance.defaultFeeDueDayOfMonth === "number" &&
        Number.isFinite(finance.defaultFeeDueDayOfMonth)
          ? Math.min(28, Math.max(1, Math.round(finance.defaultFeeDueDayOfMonth)))
          : base.finance.defaultFeeDueDayOfMonth,
      lateFeeGraceDays:
        typeof finance.lateFeeGraceDays === "number" && Number.isFinite(finance.lateFeeGraceDays)
          ? Math.min(30, Math.max(0, Math.round(finance.lateFeeGraceDays)))
          : base.finance.lateFeeGraceDays,
      lateFeePercentPerMonth:
        typeof finance.lateFeePercentPerMonth === "number" &&
        Number.isFinite(finance.lateFeePercentPerMonth)
          ? Math.min(10, Math.max(0, finance.lateFeePercentPerMonth))
          : base.finance.lateFeePercentPerMonth,
      receiptPrefix:
        typeof finance.receiptPrefix === "string" ? finance.receiptPrefix : base.finance.receiptPrefix,
    },
    security: {
      adminSessionTimeoutMinutes:
        typeof security.adminSessionTimeoutMinutes === "number" &&
        Number.isFinite(security.adminSessionTimeoutMinutes)
          ? Math.min(240, Math.max(5, Math.round(security.adminSessionTimeoutMinutes)))
          : base.security.adminSessionTimeoutMinutes,
      requireMfaForAdmins:
        typeof security.requireMfaForAdmins === "boolean"
          ? security.requireMfaForAdmins
          : base.security.requireMfaForAdmins,
      allowParentFileUploads:
        typeof security.allowParentFileUploads === "boolean"
          ? security.allowParentFileUploads
          : base.security.allowParentFileUploads,
      maxAttachmentMb:
        typeof security.maxAttachmentMb === "number" && Number.isFinite(security.maxAttachmentMb)
          ? Math.min(25, Math.max(1, Math.round(security.maxAttachmentMb)))
          : base.security.maxAttachmentMb,
    },
    portal: {
      maintenanceMode:
        typeof portal.maintenanceMode === "boolean" ? portal.maintenanceMode : base.portal.maintenanceMode,
      maintenanceMessage:
        typeof portal.maintenanceMessage === "string"
          ? portal.maintenanceMessage
          : base.portal.maintenanceMessage,
      showDemoWatermark:
        typeof portal.showDemoWatermark === "boolean"
          ? portal.showDemoWatermark
          : base.portal.showDemoWatermark,
      defaultLandingMessage:
        typeof portal.defaultLandingMessage === "string"
          ? portal.defaultLandingMessage
          : base.portal.defaultLandingMessage,
    },
    branding: {
      logoDataUrl:
        typeof branding.logoDataUrl === "string" || branding.logoDataUrl === null
          ? (branding.logoDataUrl as string | null)
          : base.branding.logoDataUrl,
    },
    integrations: {
      paymentGatewayLabel:
        typeof integrations.paymentGatewayLabel === "string"
          ? integrations.paymentGatewayLabel
          : base.integrations.paymentGatewayLabel,
      paymentGatewayStatus:
        integrations.paymentGatewayStatus === "NOT_CONNECTED" ||
        integrations.paymentGatewayStatus === "SANDBOX" ||
        integrations.paymentGatewayStatus === "LIVE"
          ? integrations.paymentGatewayStatus
          : base.integrations.paymentGatewayStatus,
      smsProviderLabel:
        typeof integrations.smsProviderLabel === "string"
          ? integrations.smsProviderLabel
          : base.integrations.smsProviderLabel,
      smsProviderStatus:
        integrations.smsProviderStatus === "NOT_CONNECTED" ||
        integrations.smsProviderStatus === "CONFIGURED"
          ? integrations.smsProviderStatus
          : base.integrations.smsProviderStatus,
      emailProviderLabel:
        typeof integrations.emailProviderLabel === "string"
          ? integrations.emailProviderLabel
          : base.integrations.emailProviderLabel,
      emailProviderStatus:
        integrations.emailProviderStatus === "NOT_CONNECTED" ||
        integrations.emailProviderStatus === "CONFIGURED"
          ? integrations.emailProviderStatus
          : base.integrations.emailProviderStatus,
    },
    data: {
      auditRetentionDays:
        typeof data.auditRetentionDays === "number" && Number.isFinite(data.auditRetentionDays)
          ? Math.min(3650, Math.max(30, Math.round(data.auditRetentionDays)))
          : base.data.auditRetentionDays,
      backupReminderWeekday:
        WEEKDAY_OPTIONS.some((w) => w.code === data.backupReminderWeekday)
          ? (data.backupReminderWeekday as WeekdayCode)
          : base.data.backupReminderWeekday,
      anonymizeExports:
        typeof data.anonymizeExports === "boolean" ? data.anonymizeExports : base.data.anonymizeExports,
    },
  };
}

export function readAdminSettings(): AdminSettings {
  if (typeof window === "undefined") return defaultAdminSettings();
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (!raw) return defaultAdminSettings();
    const parsed = JSON.parse(raw) as unknown;
    return normalizeAdminSettings(parsed);
  } catch {
    return defaultAdminSettings();
  }
}

export function writeAdminSettings(next: AdminSettings): void {
  if (typeof window === "undefined") return;
  const payload: AdminSettings = { ...next, updatedAtISO: nowISO() };
  localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(ADMIN_SETTINGS_EVENT));
}

export function resetAdminSettings(): void {
  if (typeof window === "undefined") return;
  const fresh = defaultAdminSettings();
  writeAdminSettings(fresh);
}
