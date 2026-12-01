import { ArrowRight, Calculator, Gauge, LockKeyhole, Scale } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CtaBand, Notice, PageHero, Section } from "@/features/public-site/sections";
import {
  BMSS_VERSION,
  CLASSIFICATION_INFO,
  MINIMUM_APPLICABLE_WEIGHT,
  SCORE_CATEGORY_IDS,
  SCORE_CATEGORY_INFO,
  SCORE_CLASSIFICATIONS,
  SEVERITY_DEDUCTIONS,
} from "@/features/security-score/bmss";

export const metadata: Metadata = {
  title: "Business Security Score",
  description:
    "How the ByteMedic Security Score (BMSS-1.0) turns the findings of a completed, authorised assessment into a 0–100 score across seven weighted categories.",
};

/*
 * UI-PUB-013 Business Security Score explainer (UC-PUB-006, FR-PUB-014),
 * updated for the Owner-approved BMSS-1.0 methodology (Wave 8C, D8C-7).
 * Every number here comes from the same constants the operational UI uses,
 * which mirror the server engine. No NIST/CIS endorsement, free scan or
 * automated scoring service is claimed.
 */
const SEVERITY_LABELS = { CRITICAL: "Critical", HIGH: "High", MEDIUM: "Medium", LOW: "Low" };

export default function SecurityScorePage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Business Security Score"
        eyebrowIcon={Gauge}
        title="An assessment-based indicator, explained."
        description={
          <p>
            ByteMedic Security Score is an assessment-based indicator of identified security
            findings within the assessed scope. It is not a certification, accreditation or
            guarantee of security.
          </p>
        }
      />

      <Section
        title="Seven weighted categories"
        description="Each finding recorded by a consultant belongs to exactly one category. The weights add up to 100%."
      >
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SCORE_CATEGORY_IDS.map((id) => (
            <li key={id}>
              <Card className="h-full py-4 [--card-spacing:--spacing(4)]">
                <CardContent className="flex items-baseline justify-between gap-3">
                  <h3 className="text-sm font-medium">{SCORE_CATEGORY_INFO[id].label}</h3>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {SCORE_CATEGORY_INFO[id].weight}%
                  </span>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        muted
        title="How a category is scored"
        description="Every category starts at 100. Each finding that is not yet resolved deducts points by severity; a category never goes below 0."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <table className="w-full text-sm">
            <caption className="sr-only">Points deducted per unresolved finding</caption>
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th scope="col" className="py-2 font-medium">
                  Severity
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Points deducted
                </th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(SEVERITY_DEDUCTIONS) as (keyof typeof SEVERITY_DEDUCTIONS)[]).map(
                (severity) => (
                  <tr key={severity} className="border-b last:border-0">
                    <td className="py-2">{SEVERITY_LABELS[severity]}</td>
                    <td className="py-2 text-right tabular-nums">
                      {SEVERITY_DEDUCTIONS[severity]}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6">
            <li>
              A finding deducts its full points while it is open or being remediated. Only a finding
              resolved through the verified resolution workflow stops counting.
            </li>
            <li>
              A category with no recorded findings scores 100 only when the consultant has recorded
              where that category&apos;s assessment is documented. No findings alone is never
              treated as evidence of good security.
            </li>
          </ul>
        </div>
      </Section>

      <Section
        title="From categories to an overall score"
        description="The overall score is the weighted average of the categories that apply, rounded half-up to two decimals."
      >
        <ul className="grid gap-4 md:grid-cols-3">
          <li>
            <Notice icon={Calculator} title="Complete coverage" headingLevel={3}>
              <p>
                Every applicable category must be assessed, with an evidence or verification
                reference. If any applicable category was not assessed, no score is produced.
              </p>
            </Notice>
          </li>
          <li>
            <Notice icon={Scale} title="Not applicable" headingLevel={3}>
              <p>
                A category may be excluded only with a written justification, and the applicable
                categories must still carry at least {MINIMUM_APPLICABLE_WEIGHT}% of the weight.
                Excluded categories are shown as Not applicable, never as 0.
              </p>
            </Notice>
          </li>
          <li>
            <Notice icon={LockKeyhole} title="Severity caps" headingLevel={3}>
              <p>
                Any unresolved Critical finding caps the overall score at 49.99. Otherwise, any
                unresolved High finding caps it at 69.99.
              </p>
            </Notice>
          </li>
        </ul>
      </Section>

      <Section
        muted
        title="Classifications"
        description="ByteMedic's own assessment classifications for BMSS-1.0. They are not official NIST or CIS ratings."
      >
        <ul className="grid gap-2 sm:grid-cols-5">
          {SCORE_CLASSIFICATIONS.map((band) => (
            <li key={band} className="rounded-lg border bg-background px-3 py-2.5 text-sm">
              <p className="font-medium">{CLASSIFICATION_INFO[band].label}</p>
              <p className="tabular-nums text-muted-foreground">
                {CLASSIFICATION_INFO[band].range}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <section className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-2">
        <Notice icon={Gauge} title="Versioned and reproducible" headingLevel={2}>
          <p>
            Every score records the methodology version ({BMSS_VERSION}), the date it was calculated
            and the inputs used. Recalculation adds a new score; earlier scores are never changed or
            reinterpreted under a later version.
          </p>
        </Notice>
        <Notice icon={LockKeyhole} title="Limitations" headingLevel={2}>
          <p>
            The score reflects only the findings identified within the scope you authorised, at the
            time it was calculated. Findings outside that scope, or issues not yet discovered, are
            not reflected. A high score does not mean an organisation is secure, compliant or
            certified. Scores are private to your business and appear once a report including them
            has been released to you.
          </p>
        </Notice>
      </section>

      <CtaBand
        title="Want to understand your organisation's security?"
        description="Start with a consulting request. Any assessment happens only within the scope you authorise."
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/consulting">
                Go to consulting <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/how-it-works">How it works</Link>
            </Button>
          </>
        }
      />
    </PublicPage>
  );
}
