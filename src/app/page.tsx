import {
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  Gauge,
  GraduationCap,
  Route,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { PUBLIC_BRAND } from "@/config/public-navigation";
import { ROUTES } from "@/constants";
import {
  CtaBand,
  FeatureGrid,
  type FeatureItem,
  PageHero,
  Section,
} from "@/features/public-site/sections";

/*
 * UI-PUB-001 Home. Copy is derived from the SRS v2.0 product vision and
 * goals and from features that are already implemented; no statistics,
 * testimonials, guarantees or prices.
 */

const LEARNER_ITEMS: FeatureItem[] = [
  {
    title: "Learning resources",
    description: "Search and browse published cybersecurity learning resources.",
    icon: BookOpen,
    href: "/resources",
  },
  {
    title: "Course deals",
    description: "Approved course deals with prices, expiry dates and affiliate disclosure.",
    icon: GraduationCap,
    href: "/courses",
  },
  {
    title: "UK Cyber Career Hub",
    description: "Published UK jobs, internships, graduate roles and apprenticeships.",
    icon: BriefcaseBusiness,
    href: "/careers",
  },
  {
    title: "Internships and programmes",
    description:
      "Structured programmes with clear completion criteria and verifiable certificates.",
    icon: ClipboardList,
    href: "/internships",
  },
  {
    title: "Employer opportunities",
    description: "Internship opportunities and student projects published by employers.",
    icon: Users,
    href: "/opportunities",
  },
  {
    title: "Verify a certificate",
    description: `Check the current status of a certificate issued on ${PUBLIC_BRAND}.`,
    icon: BadgeCheck,
    href: "/certificates/verify",
  },
];

const BUSINESS_ITEMS: FeatureItem[] = [
  {
    title: "Cybersecurity services",
    description: "The services a small business can request, from website to cloud security.",
    icon: ShieldCheck,
    href: "/services",
  },
  {
    title: "How it works",
    description:
      "The journey from request to authorised assessment, findings, report and improvement.",
    icon: Route,
    href: "/how-it-works",
  },
  {
    title: "Business Security Score",
    description: "How assessment results can be summarised on a 0–100 scale across seven areas.",
    icon: Gauge,
    href: "/security-score",
  },
  {
    title: "Consulting",
    description: "Start a consulting request from a Business account.",
    icon: Building2,
    href: "/consulting",
  },
];

export default function Home() {
  return (
    <PublicPage>
      <PageHero
        eyebrow={PUBLIC_BRAND}
        eyebrowIcon={ShieldCheck}
        title="Cybersecurity learning, careers, talent and business security for the UK."
        description={
          <p>
            {PUBLIC_BRAND} connects two journeys. Learners move from learning and practice through
            internships and a portfolio towards a UK cyber career. Businesses move from discovering
            services through authorised assessment, findings and reports towards improvement.
          </p>
        }
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/resources">Browse learning resources</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/services">Explore business services</Link>
            </Button>
          </div>
        }
      />

      <Section
        title="For learners"
        description="Build practical evidence, not only certificates, and explore UK cybersecurity careers."
      >
        <FeatureGrid items={LEARNER_ITEMS} />
      </Section>

      <Section
        muted
        title="For small businesses"
        description="Cybersecurity guidance and services, delivered only within the scope you authorise."
      >
        <FeatureGrid items={BUSINESS_ITEMS} />
      </Section>

      <Section
        title="For employers"
        description="Publish opportunities and career listings, and discover emerging cybersecurity talent."
      >
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/employer-portal">Visit the Employer Portal</Link>
          </Button>
        </div>
      </Section>

      <CtaBand
        title={`Get started with ${PUBLIC_BRAND}`}
        description="Create a learner or business account, or sign in to continue."
        actions={
          <>
            <Button asChild size="lg">
              <Link href={ROUTES.registerChoice}>Register</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={ROUTES.login}>Sign in</Link>
            </Button>
          </>
        }
      />
    </PublicPage>
  );
}
