"use client";

import { useEffect, useMemo, useState } from "react";
import { ADMIN_ROLES_EVENT, readAdminRoles, type AdminPermission, type AdminRole } from "./adminRolesStore";
import {
  ADMIN_CURRENT_ROLE_EVENT,
  resolveCurrentAdminRole,
  writeCurrentAdminRoleId,
} from "./adminAccessControl";

export function useAdminAccessControl(): {
  roles: AdminRole[];
  currentRole: AdminRole | null;
  permissions: Set<AdminPermission>;
  setCurrentRoleId: (id: string) => void;
} {
  const [bump, setBump] = useState(0);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(ADMIN_ROLES_EVENT, fn);
    window.addEventListener(ADMIN_CURRENT_ROLE_EVENT, fn);
    return () => {
      window.removeEventListener(ADMIN_ROLES_EVENT, fn);
      window.removeEventListener(ADMIN_CURRENT_ROLE_EVENT, fn);
    };
  }, []);

  const roles = useMemo(() => readAdminRoles(), [bump]);
  const currentRole = useMemo(() => resolveCurrentAdminRole(), [bump, roles.length]);
  const permissions = useMemo(
    () => new Set<AdminPermission>(currentRole?.permissions ?? []),
    [currentRole],
  );

  return {
    roles,
    currentRole,
    permissions,
    setCurrentRoleId: (id: string) => writeCurrentAdminRoleId(id),
  };
}

