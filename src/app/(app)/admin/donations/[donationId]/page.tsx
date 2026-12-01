"use client";

import { useParams } from "next/navigation";
import { NotFoundState } from "@/components/common/states";
import { isRouteId, RoleGate } from "@/features/consulting/role-gate";
import { AdminDonationDetail } from "@/features/donations/admin-donations";

/** UI-ADM-027 Donation Detail (API-DON-005). */
export default function AdminDonationPage() {
  const { donationId } = useParams<{ donationId: string }>();
  return (
    <RoleGate requiredRole="ROLE_ADMIN">
      {isRouteId(donationId) ? <AdminDonationDetail donationId={donationId} /> : <NotFoundState />}
    </RoleGate>
  );
}
