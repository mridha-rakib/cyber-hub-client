"use client";

import { RoleGate } from "@/features/consulting/role-gate";
import { AdminDonationList } from "@/features/donations/admin-donations";

/** UI-ADM-026 Donation Reporting (API-DON-004). */
export default function AdminDonationsPage() {
  return (
    <RoleGate requiredRole="ROLE_ADMIN">
      <AdminDonationList />
    </RoleGate>
  );
}
