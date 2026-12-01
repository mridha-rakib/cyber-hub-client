import { BriefcaseBusiness, Building2, EyeOff, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";

import { PublicPage } from "@/components/shell/public-page";
import {
  CtaBand,
  FeatureGrid,
  type FeatureItem,
  Notice,
  PageHero,
  Section,
} from "@/features/public-site/sections";
import { EmployerPortalActions } from "@/features/public-site/session-cta";

export const metadata: Metadata = {
  title: "Employer Portal",
  description:
    "Publish internship opportunities, student projects and career listings, discover consented public learner portfolios, and request cybersecurity consulting.",
};

/*
 * UI-PUB-016 Employer Portal landing (UC-PUB-007, FR-PUB-007). Describes only
 * Business features that already exist (FR-BIZ-001..004, 006, 007, 014).
 * Protected employer tools are never rendered to visitors.
 */
const CAPABILITIES: FeatureItem[] = [
  {
    title: "Internship opportunities and student projects",
    description:
      "Submit internship opportunities and student projects. They are reviewed before they are published to learners.",
    icon: BriefcaseBusiness,
  },
  {
    title: "UK career listings",
    description:
      "Submit career listings. They are moderated before they appear on the UK Cyber Career Hub.",
    icon: Building2,
  },
  {
    title: "Talent Directory",
    description:
      "Browse learner portfolios that their owners have chosen to make public, and search by public skill.",
    icon: Users,
  },
  {
    title: "Consulting requests",
    description:
      "Request cybersecurity services for your organisation and track the status of each request.",
    icon: ShieldCheck,
  },
];

export default function EmployerPortalPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Employer Portal"
        eyebrowIcon={Building2}
        title="Reach emerging cybersecurity talent in the UK."
        description={
          <p>
            Use a Business account to publish opportunities and career listings, discover learners
            who have chosen to publish their portfolios, and request cybersecurity consulting.
          </p>
        }
        actions={<EmployerPortalActions />}
      />

      <Section
        title="What you can do with a Business account"
        description="These tools are available after you register a business and sign in."
      >
        <FeatureGrid items={CAPABILITIES} />
      </Section>

      <section className="border-y bg-muted/30">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
          <Notice icon={EyeOff} title="Only what learners choose to share" headingLevel={2}>
            <p>
              The Talent Directory shows only public portfolio information. Learners decide what is
              published, and a portfolio that is unpublished no longer appears.
            </p>
          </Notice>
        </div>
      </section>

      <CtaBand
        title="Ready to use the Employer Portal?"
        description="Register your business, or sign in to continue."
        actions={<EmployerPortalActions centered />}
      />
    </PublicPage>
  );
}
