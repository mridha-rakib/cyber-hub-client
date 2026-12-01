import { CreditCard, HeartHandshake, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

import { PublicPage } from "@/components/shell/public-page";
import { Card, CardContent } from "@/components/ui/card";
import { DonateForm } from "@/features/donations/donate-form";
import { Notice, PageHero } from "@/features/public-site/sections";

export const metadata: Metadata = {
  title: "Donate",
  description: "Make a one-time donation to support ByteMedic, paid securely through Stripe.",
};

/*
 * UI-PUB-021 Donate (UC-DON-001, FR-DON-001/003/005), Wave 8E. One-time
 * donations only (recurring stays disabled). The disclosures below are
 * factual statements about how the flow works; no charitable status or tax
 * treatment is claimed. Final disclosure wording is an Owner decision (D2).
 */
export default function DonatePage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Donate"
        eyebrowIcon={HeartHandshake}
        title="Support ByteMedic"
        description={
          <p>
            A one-time donation helps fund ByteMedic&apos;s cybersecurity learning, career and
            business-security work.
          </p>
        }
      />
      <section className="mx-auto grid w-full max-w-5xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="py-6 [--card-spacing:--spacing(6)]">
          <CardContent>
            <DonateForm />
          </CardContent>
        </Card>
        <aside className="space-y-4" aria-label="Payment and privacy information">
          <Notice icon={CreditCard} title="Secure payment by Stripe">
            <p>
              You pay on a page hosted by Stripe. ByteMedic never sees or stores your card details.
              Your donation is recorded only once Stripe confirms the payment.
            </p>
          </Notice>
          <Notice icon={ShieldCheck} title="Your information">
            <p>
              Name and email are optional and used only to record your donation. Donations are
              voluntary, one-time payments; no charitable status or tax deductibility is claimed.
            </p>
          </Notice>
        </aside>
      </section>
    </PublicPage>
  );
}
