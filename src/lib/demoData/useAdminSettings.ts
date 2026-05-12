"use client";

import { useEffect, useState } from "react";
import {
  ADMIN_SETTINGS_EVENT,
  readAdminSettings,
  type AdminSettings,
} from "./adminSettingsStore";

export function useAdminSettings(): AdminSettings {
  const [s, setS] = useState<AdminSettings>(() => readAdminSettings());

  useEffect(() => {
    const bump = () => setS(readAdminSettings());
    window.addEventListener(ADMIN_SETTINGS_EVENT, bump);
    return () => window.removeEventListener(ADMIN_SETTINGS_EVENT, bump);
  }, []);

  return s;
}
