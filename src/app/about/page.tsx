import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ClipboardCheck,
  FileText,
  Gauge,
  GraduationCap,
  Info,
  LockKeyhole,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { CtaBand, FeatureGrid, Notice, PageHero, Section } from "@/features/public-site/sections";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/about");

const LEARNERS = [
  {
    title: "Learn the fundamentals",
    description: "Browse learning resources and course deals without needing an account.",
    icon: BookOpen,
    href: "/resources",
  },
  {
    title: "Gain practical experience",
    description:
      "Apply for internship programmes and complete tasks that are reviewed by mentors, with revision and resubmission when needed.",
    icon: GraduationCap,
    href: "/internships",
  },
  {
    title: "Earn verifiable certificates",
    description:
      "Completed programmes can lead to a certificate that anyone can check on the public verification page.",
    icon: Award,
    href: "/certificates/verify",
  },
  {
    title: "Build a professional portfolio",
    description:
      "Collect projects, skills, evidence and certificates, and publish only the items you choose.",
    icon: UserRound,
    href: "/career-tools",
  },
  {
    title: "Prepare for applications",
    description:
      "Use the CV & Interview Centre for CV, cover letter, interview, STAR and LinkedIn guidance.",
    icon: Briefcase,
    href: "/career-tools",
  },
];

const EMPLOYERS = [
  {
    title: "Publish opportunities",
    description: "Business accounts can publish opportunities and career listings for learners.",
    icon: Briefcase,
    href: "/employer-portal",
  },
  {
    title: "Discover talent",
    description:
      "The Talent Directory shows the portfolios learners have chosen to publish, with their public skills and evidence.",
    icon: Search,
    href: "/employer-portal",
  },
];

const BUSINESSES = [
  {
    title: "Request cybersecurity help",
    description:
      "Small businesses submit a consulting request describing what they need. Each request is reviewed before any work is agreed.",
    icon: Building2,
    href: "/consulting",
  },
  {
    title: "Authorised assessments",
    description:
      "No technical work starts until the business explicitly authorises its scope, and work stays within that scope.",
    icon: ClipboardCheck,
    href: "/how-it-works",
  },
  {
    title: "Security Score",
    description:
      "Findings from a completed assessment produce a ByteMedic Security Score under the published BMSS-1.0 methodology.",
    icon: Gauge,
    href: "/security-score",
  },
  {
    title: "Released reports",
    description:
      "Reports are reviewed before release, and each business sees only the reports released to its own organisation.",
    icon: FileText,
    href: "/services",
  },
];

/*
 * UI-PUB-023 About (UC-PUB-001, FR-PUB-009). Owner-authorised editorial
 * content describing implemented capabilities only. No company history,
 * team, partners, statistics or accreditation are stated, because none have
 * been approved for publication.
 */
export default function AboutPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="About ByteMedic"
        eyebrowIcon={ShieldCheck}
        title="Cybersecurity learning, careers and business security in one place."
        description={
          <>
            <p>
              ByteMedic is a UK-focused platform that connects three groups: people building a
              career in cybersecurity, employers looking for that talent, and small businesses that
              need practical help with their security.
            </p>
            <p className="mt-3">
              Learners gain reviewed, practical experience and evidence they can show. Employers can
              see that evidence. Businesses get security work that is authorised, scoped and
              reported clearly.
            </p>
          </>
        }
      />

      <Section
        title="For learners"
        description="From the fundamentals to evidence an employer can check."
      >
        <FeatureGrid items={LEARNERS} />
      </Section>

      <Section
        title="For employers"
        description="Reach people who can show what they have done."
        muted
      >
        <FeatureGrid items={EMPLOYERS} />
      </Section>

      <Section
        title="For small businesses"
        description="Cybersecurity consulting, assessment and reporting, always within the scope you authorise."
      >
        <FeatureGrid items={BUSINESSES} />
      </Section>

      <Section title="How we work" muted>
        <div className="grid gap-4 md:grid-cols-3">
          <Notice icon={LockKeyhole} title="Authorisation before testing">
            <p>
              Security work only covers what a business has explicitly authorised. Unauthorised
              testing is never part of a ByteMedic engagement.
            </p>
          </Notice>
          <Notice icon={UserRound} title="You choose what is public">
            <p>
              Portfolios are private until published, and each item is public only if its owner
              marks it so.
            </p>
          </Notice>
          <Notice icon={Info} title="Clear about limits">
            <p>
              Certificates, scores and reports describe what was reviewed or assessed. They are not
              guarantees of employment or of security.
            </p>
          </Notice>
        </div>
      </Section>

      <CtaBand
        title="Find out more"
        description="Read how ByteMedic protects accounts and data, or browse the most common questions."
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/trust">Trust and Security</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/faq">FAQ</Link>
            </Button>
          </>
        }
      />
    </PublicPage>
  );
}
