"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpenIcon,
  BriefcaseBusinessIcon,
  Building2Icon,
  ChartColumnIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  GraduationCapIcon,
  LayoutGridIcon,
  ScrollTextIcon,
  ShieldCheckIcon,
  UserCogIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import type * as React from "react";

import { EmptyState, ErrorState } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ConsultingRequestPreview } from "@/features/consulting/request-preview";
import { AssessmentPreview } from "@/features/security-work/assessment-list";
import { useAdminApplications } from "@/hooks/use-internship";
import { useSession } from "@/hooks/use-session";

/**
 * UI-ADM-001 Admin Dashboard (Wave 7I). A navigation and work-queue overview
 * composed only from existing Admin operations — API-APP-004, API-CON-006 and
 * API-ASM-002 — plus link-only shortcuts to existing Admin screens.
 * Owner decisions:
 * - I2: no analytics, KPIs or totals here. Platform analytics (API-ADM-008,
 *   Wave 8F) live only on UI-ADM-028 /admin/analytics, linked below, so there
 *   is a single analytics surface.
 * - I3: assessments of any status, from the endpoint's first page.
 * Each section shows only the first result window of its list, never a total,
 * and loads, fails and retries on its own.
 *
 * Mount only for an authenticated Admin (behind RoleGate or a role branch):
 * the Admin data hooks run as soon as this component renders.
 */

const APPLICATION_PREVIEW_SIZE = 5;
const QUEUE_PREVIEW_SIZE = 3;

const ROUTES = {
  applications: "/admin/internship-applications",
  consulting: "/admin/consulting",
  assessments: "/admin/assessments",
} as const;

const SHORTCUTS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Platform analytics", href: "/admin/analytics", icon: ChartColumnIcon },
  { label: "User management", href: "/admin/users", icon: UsersIcon },
  { label: "Employer management", href: "/admin/employers", icon: Building2Icon },
  { label: "Audit logs", href: "/admin/audit-logs", icon: ScrollTextIcon },
  { label: "Internship programmes", href: "/admin/internships", icon: UserCogIcon },
  { label: "Career moderation", href: "/admin/career-listings", icon: BriefcaseBusinessIcon },
  { label: "Opportunity moderation", href: "/admin/opportunities", icon: BriefcaseBusinessIcon },
  { label: "Learning resources", href: "/admin/resources", icon: BookOpenIcon },
  { label: "Course deals", href: "/admin/courses", icon: GraduationCapIcon },
];

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AdminDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader />
      <div className="grid gap-6 md:grid-cols-2">
        <ApplicationsSection />
        <ConsultingSection />
        <AssessmentsSection />
        <ManagementShortcuts />
      </div>
    </div>
  );
}

// --- Section A: header -------------------------------------------------------------

function DashboardHeader() {
  const { session } = useSession();
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-xl font-semibold">Admin Dashboard</h1>
      {session && <p className="text-sm text-muted-foreground">Signed in as {session.user.name}</p>}
      <p className="max-w-2xl text-sm text-muted-foreground">
        Pick up internship applications and consulting requests waiting for review, check on
        security assessments, and open the platform's management areas.
      </p>
    </header>
  );
}

// --- Shared section frame ------------------------------------------------------------

function DashboardSection({
  icon: Icon,
  title,
  description,
  link,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  link?: { href: string; label: string };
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
        {link && (
          <Button asChild variant="outline" size="sm" className="self-start">
            <Link href={link.href}>
              {link.label} <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// --- Section B: applications awaiting review (API-APP-004) ---------------------------

function ApplicationsSection() {
  const { data, isPending, isError, refetch } = useAdminApplications({
    status: "SUBMITTED",
    limit: APPLICATION_PREVIEW_SIZE,
  });
  // The endpoint orders by submittedAt descending; sorting again keeps the
  // preview correct even if a cached page arrives in another order.
  const applications = [...(data ?? [])]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, APPLICATION_PREVIEW_SIZE);
  return (
    <DashboardSection
      icon={FileTextIcon}
      title="Applications awaiting review"
      description="The most recently submitted internship applications that have not been picked up yet."
      link={{ href: ROUTES.applications, label: "View all applications" }}
    >
      {isPending ? (
        <div className="flex flex-col gap-2" role="status" aria-busy="true">
          <span className="sr-only">Loading applications awaiting review</span>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : isError ? (
        <ErrorState
          className="min-h-0 p-2"
          title="Couldn't load applications awaiting review"
          description="The rest of the dashboard is still available."
          onRetry={() => refetch()}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          className="min-h-0 p-2"
          title="No applications awaiting review"
          description="Newly submitted internship applications will appear here."
        />
      ) : (
        <ul className="flex flex-col divide-y rounded-md border">
          {applications.map((application) => (
            <li key={application.id}>
              <Link
                href={`${ROUTES.applications}/${application.id}`}
                className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">Application</span>
                  <span className="block text-xs text-muted-foreground">
                    Submitted {formatDate(application.submittedAt)}
                  </span>
                </span>
                <span className="shrink-0">
                  <StatusBadge status={application.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </DashboardSection>
  );
}

// --- Section C: consulting queue (API-CON-006, existing preview) ----------------------

function ConsultingSection() {
  return (
    <DashboardSection
      icon={ShieldCheckIcon}
      title="Consulting queue"
      description="Newly submitted consulting requests waiting to be picked up for review."
      link={{ href: ROUTES.consulting, label: "Open consulting queue" }}
    >
      <ConsultingRequestPreview
        audience="admin"
        status="SUBMITTED"
        limit={QUEUE_PREVIEW_SIZE}
        emptyTitle="No newly submitted requests"
        emptyDescription="New Business requests will appear here as they are submitted."
        viewAllHref={ROUTES.consulting}
      />
    </DashboardSection>
  );
}

// --- Section D: security assessments (API-ASM-002, existing preview) ------------------

function AssessmentsSection() {
  return (
    <DashboardSection
      icon={ClipboardCheckIcon}
      title="Security assessments"
      description="The most recently created assessments, in any status."
      link={{ href: ROUTES.assessments, label: "Open security assessments" }}
    >
      <AssessmentPreview audience="admin" limit={QUEUE_PREVIEW_SIZE} />
    </DashboardSection>
  );
}

// --- Section E: management shortcuts (links only, no requests) ------------------------

function ManagementShortcuts() {
  return (
    <DashboardSection
      icon={LayoutGridIcon}
      title="Management"
      description="Go straight to an administration area."
    >
      <nav aria-label="Management shortcuts">
        <ul className="grid gap-2 sm:grid-cols-2">
          {SHORTCUTS.map(({ label, href, icon: Icon }) => (
            <li key={href} className="min-w-0">
              <Button asChild variant="outline" size="sm" className="w-full justify-start">
                <Link href={href}>
                  <Icon aria-hidden="true" /> {label}
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      </nav>
    </DashboardSection>
  );
}
