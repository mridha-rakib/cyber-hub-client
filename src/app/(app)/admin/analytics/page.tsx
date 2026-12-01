"use client";

import { AdminAnalytics } from "@/features/admin-analytics/admin-analytics";
import { RoleGate } from "@/features/consulting/role-gate";

/** UI-ADM-028 Platform Analytics (API-ADM-008). */
export default function AdminAnalyticsPage() {
  return (
    <RoleGate requiredRole="ROLE_ADMIN">
      <AdminAnalytics />
    </RoleGate>
  );
}
