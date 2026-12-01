"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { InlineLoading, NotFoundState } from "@/components/common/states";
import { PublicPage } from "@/components/shell/public-page";
import { isRouteId } from "@/features/consulting/role-gate";
import { DonationConfirmation } from "@/features/donations/donation-confirmation";

/** UI-PUB-022 Donation Confirmation (API-DON-002), also the Stripe cancel return. */
export default function DonationConfirmationPage() {
  const { donationId } = useParams<{ donationId: string }>();
  return (
    <PublicPage>
      <section className="px-4 py-14 sm:px-6">
        {isRouteId(donationId) ? (
          <Suspense fallback={<InlineLoading />}>
            <DonationConfirmation donationId={donationId} />
          </Suspense>
        ) : (
          <NotFoundState />
        )}
      </section>
    </PublicPage>
  );
}
