"use client";

import { useEffect, useState } from "react";

import { readAdminAnnouncements, type AdminAnnouncement } from "./adminAnnouncementsStore";

export function useAdminAnnouncements(): AdminAnnouncement[] {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-announcements-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-admin-announcements-update", bump);
  }, []);

  return ready ? readAdminAnnouncements() : [];
}

