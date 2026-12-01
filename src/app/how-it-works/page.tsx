import { ArrowRight, Info, LockKeyhole, Route } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { CtaBand, Notice, PageHero, Section, StepList } from "@/features/public-site/sections";
import { AUTHORISATION_NOTICE } from "@/features/public-site/service-catalogue";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "The business-security journey: discover, assess, analyse, report and improve, always within the scope you authorise.",
};

/*
 * UI-PUB-015 How It Works (UC-PUB-006, FR-PUB-016). Steps follow the SRS
 * business security journey (§5.2) and the implemented request, scope,
 * assessment, finding and report workflows. Monitoring is post-core, so it
 * is not presented as a step (owner decision F2).
 */
const STEPS = [
  {
    title: "Discover",
    body: "Review the cybersecurity services and submit a consulting request from your Business account, describing your concern and the service you need.",
  },
  {
    title: "Assess",
    body: "The request is reviewed. Once it is accepted and you have confirmed the exact scope, an authorised assessment is carried out within that scope only.",
  },
  {
    title: "Analyse",
    body: "Findings are recorded and prioritised as Critical, High, Medium or Low, and a Business Security Score may be calculated.",
  },
  {
    title: "Report",
    body: "A report is prepared and reviewed before it is released to you.",
  },
  {
    title: "Improve",
    body: "You receive the findings and remediation recommendations to act on.",
  },
];

export default function HowItWorksPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="How it works"
        eyebrowIcon={Route}
        title="From your first request to clear remediation steps."
        description={
          <p>
            The business-security journey has five steps. Assessment work happens only within the
            scope you authorise.
          </p>
        }
        actions={
          <Button asChild size="lg">
            <Link href="/consulting">
              Request a consultation <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <Section title="The five steps">
        <StepList steps={STEPS} />
        <p className="mt-6 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
          <Info className="mt-1 size-4 shrink-0" aria-hidden="true" />
          Ongoing monitoring is not currently offered.
        </p>
      </Section>

      <section className="border-y bg-muted/30">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
          <Notice icon={LockKeyhole} title={AUTHORISATION_NOTICE.title} headingLevel={2}>
            <p>{AUTHORISATION_NOTICE.body}</p>
          </Notice>
        </div>
      </section>

      <CtaBand
        title="Ready to start?"
        description="Begin with a consulting request. You decide what may be tested, and when."
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/consulting">
                Go to consulting <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/services">View services</Link>
            </Button>
          </>
        }
      />
    </PublicPage>
  );
}
