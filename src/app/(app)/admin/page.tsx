"use client";

import { AdminDashboard } from "@/features/admin-dashboard/admin-dashboard";
import { RoleGate } from "@/features/consulting/role-gate";

/** UI-ADM-001 — the canonical Admin landing route. Admin data hooks mount only inside the gate. */
export default function AdminDashboardPage() {
  return (
    <RoleGate requiredRole="ROLE_ADMIN">
      <AdminDashboard />
    </RoleGate>
  );
}
