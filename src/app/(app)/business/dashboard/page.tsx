"use client";

import { BusinessDashboard } from "@/features/business-dashboard/business-dashboard";
import { RoleGate } from "@/features/consulting/role-gate";

/** UI-BIZ-001 — the canonical Business landing route. Business data hooks mount only inside the gate. */
export default function BusinessDashboardPage() {
  return (
    <RoleGate requiredRole="ROLE_BUSINESS">
      <BusinessDashboard />
    </RoleGate>
  );
}
