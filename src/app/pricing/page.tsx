import { ArrowRight, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHero } from "@/features/public-site/sections";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Service pricing has not been published yet.",
};

/*
 * UI-PUB-014 Pricing (UC-PUB-006, FR-PUB-015). The specified "content
 * unpublished" state only: prices are hypotheses until validated (BR-008)
 * and paid consultancy is not defined (GAP-011). Wording is owner-approved
 * (decision F6).
 */
export default function PricingPage() {
  return (
    <PublicPage>
      <PageHero title="Pricing" />

      <section className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <Card className="gap-4 py-6 [--card-spacing:--spacing(6)]">
          <CardContent className="flex flex-col gap-6">
            <p className="flex items-start gap-3 text-base leading-7">
              <Info className="mt-1.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              Pricing isn&apos;t published yet. Request a consultation to discuss your needs.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/consulting">
                  Request a consultation <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/services">View services</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </PublicPage>
  );
}
