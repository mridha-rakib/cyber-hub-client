"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  AwardIcon,
  BookmarkIcon,
  BookOpenIcon,
  BriefcaseIcon,
  FileTextIcon,
  GraduationCapIcon,
  UserIcon,
} from "lucide-react";
import Link from "next/link";
import type * as React from "react";

import { EmptyState, ErrorState } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccountSelf } from "@/hooks/use-account";
import { useOwnCertificates } from "@/hooks/use-certificate";
import { useOwnApplications, useOwnEnrollments } from "@/hooks/use-internship";

/**
 * UI-LRN-001 Learner Dashboard (Wave 7H). A read-only view composed from the
 * existing domain queries — API-ACC-001, API-APP-002, API-ENR-001 and
 * API-CER-003 — using the same hooks and parameters as the full list pages,
 * so their cached data is shared. Owner decisions:
 * - H1: no task or submission indicators (no per-enrolment requests).
 * - H2: generic labels where the API carries no internship/programme title.
 * - H3: no aggregate counts. The list operations return capped arrays with
 *   no total, so each section shows at most three records plus "View all".
 * Each section loads, fails and retries on its own.
 */

const PREVIEW_SIZE = 3;

const ROUTES = {
  internships: "/internships",
  resources: "/resources",
  portfolio: "/dashboard/portfolio",
  profile: "/account/profile",
  applications: "/dashboard/internships/applications",
  programmes: "/dashboard/internships/programmes",
  certificates: "/dashboard/certificates",
  savedResources: "/dashboard/resources/bookmarks",
} as const;

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function LearnerDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <QuickActions />
      <div className="grid gap-6 md:grid-cols-2">
        <ProfileSummarySection />
        <ApplicationsSection />
        <ProgrammesSection />
        <CertificatesSection />
        <SavedResourcesShortcut />
        <PortfolioShortcut />
      </div>
    </div>
  );
}

// --- Section A: quick actions ------------------------------------------------

function QuickActions() {
  return (
    <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={ROUTES.internships}>
          <BriefcaseIcon aria-hidden="true" /> Browse internships
        </Link>
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link href={ROUTES.resources}>
          <BookOpenIcon aria-hidden="true" /> Learning resources
        </Link>
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link href={ROUTES.portfolio}>
          <UserIcon aria-hidden="true" /> My portfolio
        </Link>
      </Button>
    </nav>
  );
}

// --- Shared section frame ------------------------------------------------------

function DashboardSection({
  icon: Icon,
  title,
  description,
  viewAll,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  viewAll?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Icon className="size-4" aria-hidden="true" />
            {title}
          </h2>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {children}
        {viewAll && (
          <Button asChild variant="outline" size="sm" className="self-start">
            <Link href={viewAll.href}>
              {viewAll.label} <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function SectionLoading({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-2" role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

function SectionError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <ErrorState
      className="min-h-0 p-2"
      title={`Couldn't load your ${what}`}
      description="The rest of your dashboard is still available."
      onRetry={onRetry}
    />
  );
}

function SectionEmpty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <EmptyState className="min-h-0 p-2" title={title} description={description} action={action} />
  );
}

function RecordList({ children }: { children: React.ReactNode }) {
  return <ul className="flex flex-col divide-y rounded-md border">{children}</ul>;
}

function RecordLink({
  href,
  label,
  detail,
  badge,
}: {
  href: string;
  label: string;
  detail: React.ReactNode;
  badge: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{label}</span>
          <span className="block text-xs text-muted-foreground">{detail}</span>
        </span>
        <span className="shrink-0">{badge}</span>
      </Link>
    </li>
  );
}

// --- Section B: profile summary (API-ACC-001) -------------------------------------

function ProfileSummarySection() {
  const { data, isPending, isError, refetch } = useAccountSelf();
  return (
    <DashboardSection
      icon={UserIcon}
      title="Your profile"
      description="Your account details."
      viewAll={{ href: ROUTES.profile, label: "Edit profile" }}
    >
      {isPending ? (
        <SectionLoading label="Loading your profile" />
      ) : isError || !data ? (
        <SectionError what="profile" onRetry={() => refetch()} />
      ) : (
        <dl className="grid gap-2 text-sm">
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Name</dt>
            <dd className="break-words font-medium">{data.name}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Email</dt>
            <dd className="break-all">{data.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Email verification</dt>
            <dd>
              <Badge variant={data.verified ? "default" : "outline"}>
                {data.verified ? "Verified" : "Not verified"}
              </Badge>
            </dd>
          </div>
        </dl>
      )}
    </DashboardSection>
  );
}

// --- Section C: applications (API-APP-002, newest submission first) -----------

function ApplicationsSection() {
  // Same parameters as My Applications, so the cached list is shared.
  const { data, isPending, isError, refetch } = useOwnApplications({ limit: 20 });
  // The endpoint orders by submittedAt descending; sorting again keeps the
  // preview correct even if a cached page arrives in another order.
  const recent = [...(data ?? [])]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, PREVIEW_SIZE);
  return (
    <DashboardSection
      icon={FileTextIcon}
      title="Internship applications"
      description="Your most recently submitted applications."
      viewAll={{ href: ROUTES.applications, label: "View all applications" }}
    >
      {isPending ? (
        <SectionLoading label="Loading your applications" />
      ) : isError ? (
        <SectionError what="applications" onRetry={() => refetch()} />
      ) : recent.length === 0 ? (
        <SectionEmpty
          title="No applications yet"
          description="Browse open internships to find one that suits you."
          action={
            <Button asChild size="sm">
              <Link href={ROUTES.internships}>Browse internships</Link>
            </Button>
          }
        />
      ) : (
        <RecordList>
          {recent.map((application) => (
            <RecordLink
              key={application.id}
              href={`${ROUTES.applications}/${application.id}`}
              label="Application"
              detail={`Submitted ${formatDate(application.submittedAt)}`}
              badge={<StatusBadge status={application.status} />}
            />
          ))}
        </RecordList>
      )}
    </DashboardSection>
  );
}

// --- Section D: programme enrolments (API-ENR-001) ---------------------------

function ProgrammesSection() {
  // Same parameters as My Programmes. The endpoint does not order by date, so
  // the returned items are sorted here and not described as the latest overall.
  const { data, isPending, isError, refetch } = useOwnEnrollments({ limit: 20 });
  const shown = [...(data ?? [])]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, PREVIEW_SIZE);
  return (
    <DashboardSection
      icon={GraduationCapIcon}
      title="Programme enrolments"
      description="Programmes you are enrolled in and their completion eligibility. Open one to see its tasks."
      viewAll={{ href: ROUTES.programmes, label: "View all programmes" }}
    >
      {isPending ? (
        <SectionLoading label="Loading your programmes" />
      ) : isError ? (
        <SectionError what="programmes" onRetry={() => refetch()} />
      ) : shown.length === 0 ? (
        <SectionEmpty
          title="No programme enrolments yet"
          description="If one of your internship applications is accepted, the programme enrolment will appear here."
        />
      ) : (
        <RecordList>
          {shown.map((enrollment) => (
            <RecordLink
              key={enrollment.id}
              href={`${ROUTES.programmes}/${enrollment.id}`}
              label="Programme enrolment"
              detail={`Enrolled on ${formatDate(enrollment.createdAt)}`}
              badge={<StatusBadge status={enrollment.completionEligibility} />}
            />
          ))}
        </RecordList>
      )}
    </DashboardSection>
  );
}

// --- Section E: certificates (API-CER-003, newest issue first) ----------------

function CertificatesSection() {
  const { data, isPending, isError, refetch } = useOwnCertificates();
  const recent = [...(data ?? [])]
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
    .slice(0, PREVIEW_SIZE);
  return (
    <DashboardSection
      icon={AwardIcon}
      title="Certificates"
      description="Your most recently issued certificates."
      viewAll={{ href: ROUTES.certificates, label: "View all certificates" }}
    >
      {isPending ? (
        <SectionLoading label="Loading your certificates" />
      ) : isError ? (
        <SectionError what="certificates" onRetry={() => refetch()} />
      ) : recent.length === 0 ? (
        <SectionEmpty
          title="No certificates yet"
          description="Certificates appear here once issued for a completed programme."
        />
      ) : (
        <RecordList>
          {recent.map((certificate) => (
            <RecordLink
              key={certificate.id}
              href={`${ROUTES.certificates}/${certificate.id}`}
              label={certificate.programmeTitleSnapshot}
              detail={
                certificate.status === "REVOKED" ? (
                  <>
                    {certificate.certificateNumber} · Revoked
                    {certificate.revokedAt ? ` ${formatDate(certificate.revokedAt)}` : ""} — no
                    longer valid
                  </>
                ) : (
                  <>
                    {certificate.certificateNumber} · Issued {formatDate(certificate.issuedAt)}
                  </>
                )
              }
              badge={<StatusBadge status={certificate.status} />}
            />
          ))}
        </RecordList>
      )}
    </DashboardSection>
  );
}

// --- Section F: link-only shortcuts ----------------------------------------------

/** UI-LRN-001 bookmarks shortcut (Wave 7G, owner decision D6): a link only, no data request. */
function SavedResourcesShortcut() {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookmarkIcon className="size-4" aria-hidden="true" />
          Saved resources
        </CardTitle>
        <CardDescription>Return to the learning resources you have saved.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant="outline">
          <Link href={ROUTES.savedResources}>
            View saved resources <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

/** Portfolio shortcut: a link only, no portfolio request. */
function PortfolioShortcut() {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserIcon className="size-4" aria-hidden="true" />
          Portfolio
        </CardTitle>
        <CardDescription>Showcase your projects, skills and certificates.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant="outline">
          <Link href={ROUTES.portfolio}>
            Open portfolio <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
