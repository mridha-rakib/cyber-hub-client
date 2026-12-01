"use client";

import {
  ArrowRight,
  Building2,
  ClipboardList,
  FileText,
  Gauge,
  History,
  LayoutGrid,
  ListChecks,
  PlusIcon,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  BusinessReportRow,
  ReportDownloadControl,
} from "@/features/business-security/business-reports";
import {
  businessSecurityHref,
  ClientFindingItem,
  RiskCounts,
  ScoreSnapshot,
  ScoreUnavailable,
  ViewAllLink,
} from "@/features/business-security/business-security-ui";
import { classificationLabel, formatScore } from "@/features/business-security/score-display";
import {
  CONSULTING_SERVICE_LABELS,
  CONSULTING_STATUS_BUSINESS_MEANING,
  formatConsultingDate,
} from "@/features/consulting/consulting-labels";
import { ConsultingStatusBadge } from "@/features/consulting/consulting-status";
import {
  ConsultingQueryError,
  RequestListSkeleton,
  SectionHeading,
} from "@/features/consulting/consulting-ui";
import { requestHref } from "@/features/consulting/request-list";
import { AssessmentStatusBadge } from "@/features/security-work/security-work-status";
import {
  useBusinessReports,
  useBusinessScores,
  useBusinessSecurityDashboard,
} from "@/hooks/use-business-security";
import { useBusinessConsultingRequests } from "@/hooks/use-consulting";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useSession } from "@/hooks/use-session";
import {
  BUSINESS_DASHBOARD_LINKS,
  isNewBusiness,
  NEW_CONSULTING_REQUEST_ROUTE,
  requestProgress,
} from "./dashboard-model";

const cardSpacing = "gap-5 py-5 [--card-spacing:--spacing(5)]";
const PREVIEW = { requests: 5, reports: 3, scores: 3 } as const;

/**
 * UI-BIZ-001 Business Dashboard (Wave 8D) — the single Business landing
 * view, served at the canonical /business/dashboard and reused by /dashboard
 * for Business users. It composes only approved, organisation-scoped APIs:
 * API-CON-002 (own requests), API-SCR-003 (SecurityDashboardView: current
 * score, open risk counts, recent assessments, recommended actions),
 * API-SCR-005 (score history) and API-RPT-010/012 (released reports and
 * PDF download). Each section loads and fails independently. No totals or
 * other derived values are computed here (D6C-1); unavailable data is
 * never shown as zero.
 */
export function BusinessDashboard() {
  const { session } = useSession();
  const security = useBusinessSecurityDashboard();
  const requests = useBusinessConsultingRequests({ limit: PREVIEW.requests });
  const requestRows = flattenCursorPages(requests.data).slice(0, PREVIEW.requests);
  const welcome = isNewBusiness({
    requests: { loaded: requests.isSuccess, count: requestRows.length },
    security: {
      loaded: security.isSuccess,
      hasScore: Boolean(security.data?.currentScore),
      assessmentCount: security.data?.recentAssessments.length ?? 0,
    },
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">
            {session ? `Welcome, ${session.user.name}` : "Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {session?.employer?.companyName ?? "Your organisation"} · Business dashboard
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href={NEW_CONSULTING_REQUEST_ROUTE}>
              <PlusIcon aria-hidden="true" /> New consulting request
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/business/settings/profile">
              <Building2 aria-hidden="true" /> Organisation profile
            </Link>
          </Button>
        </div>
      </header>

      {welcome && <WelcomeCard />}

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          icon={Gauge}
          title="Current security score"
          action={<ViewAllLink href={businessSecurityHref.scores}>Score history</ViewAllLink>}
        >
          {security.isPending ? (
            <RequestListSkeleton rows={1} label="Loading your security score…" />
          ) : security.isError ? (
            <ConsultingQueryError
              error={security.error}
              onRetry={() => security.refetch()}
              subject="your security score"
            />
          ) : security.data.currentScore ? (
            <ScoreSnapshot score={security.data.currentScore} heading="Latest released score" />
          ) : (
            <ScoreUnavailable />
          )}
        </SectionCard>

        <SectionCard
          icon={ShieldCheck}
          title="Open risks"
          description="Open and in-remediation findings from currently released reports."
          action={<ViewAllLink href={businessSecurityHref.findings}>All findings</ViewAllLink>}
        >
          {security.isPending ? (
            <RequestListSkeleton rows={2} label="Loading open risks…" />
          ) : security.isError ? (
            <ConsultingQueryError
              error={security.error}
              onRetry={() => security.refetch()}
              subject="your open risks"
            />
          ) : (
            <div className="space-y-4">
              <RiskCounts counts={security.data.openRiskCounts} />
              <div>
                <p className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <ListChecks className="size-4 text-muted-foreground" aria-hidden="true" />
                  Recommended actions
                </p>
                {security.data.recommendedActions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No open findings in currently released reports.
                  </p>
                ) : (
                  <ul className="-mx-4 divide-y">
                    {security.data.recommendedActions.map((finding) => (
                      <ClientFindingItem key={finding.id} finding={finding} />
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          icon={ShieldCheck}
          title="Consulting requests"
          description="Your most recent requests and where each one is in the process."
          action={<ViewAllLink href="/business/consulting">All requests</ViewAllLink>}
        >
          {requests.isPending ? (
            <RequestListSkeleton rows={3} label="Loading consulting requests…" />
          ) : requests.isError && requests.data === undefined ? (
            <ConsultingQueryError
              error={requests.error}
              onRetry={() => requests.refetch()}
              subject="your consulting requests"
            />
          ) : requestRows.length === 0 ? (
            <EmptyState
              className="min-h-0 py-6"
              title="No consulting requests yet"
              description="Describe a security concern and choose a service to start your first request."
              action={
                <Button asChild size="sm">
                  <Link href={NEW_CONSULTING_REQUEST_ROUTE}>
                    <PlusIcon aria-hidden="true" /> New consulting request
                  </Link>
                </Button>
              }
            />
          ) : (
            <ul className="-mx-4 divide-y">
              {requestRows.map((request) => {
                const progress = requestProgress(request.status);
                return (
                  <li key={request.id}>
                    <Link
                      href={requestHref("business", request.id)}
                      className="block px-4 py-3 outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block font-medium">
                            {CONSULTING_SERVICE_LABELS[request.requestedService]}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Submitted {formatConsultingDate(request.submittedAt)} · {progress.label}
                          </span>
                        </span>
                        <ConsultingStatusBadge status={request.status} />
                      </span>
                      <span className="mt-1.5 block text-xs text-muted-foreground">
                        {progress.next ?? CONSULTING_STATUS_BUSINESS_MEANING[request.status]}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          icon={ClipboardList}
          title="Recent assessments"
          action={
            <ViewAllLink href={businessSecurityHref.assessments}>All assessments</ViewAllLink>
          }
        >
          {security.isPending ? (
            <RequestListSkeleton rows={3} label="Loading assessments…" />
          ) : security.isError ? (
            <ConsultingQueryError
              error={security.error}
              onRetry={() => security.refetch()}
              subject="your assessments"
            />
          ) : security.data.recentAssessments.length === 0 ? (
            <EmptyState
              className="min-h-0 py-6"
              title="No assessments yet"
              description="Assessments appear here once a consulting request becomes an assessment."
            />
          ) : (
            <ul className="-mx-4 divide-y">
              {security.data.recentAssessments.map((assessment) => (
                <li key={assessment.id}>
                  <Link
                    href={businessSecurityHref.assessment(assessment.id)}
                    className="flex items-center justify-between gap-3 px-4 py-3 outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium">
                        {CONSULTING_SERVICE_LABELS[assessment.service]}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {assessment.completedAt
                          ? `Completed ${formatConsultingDate(assessment.completedAt)}`
                          : assessment.startedAt
                            ? `Started ${formatConsultingDate(assessment.startedAt)}`
                            : `Created ${formatConsultingDate(assessment.createdAt)}`}
                      </span>
                    </span>
                    <AssessmentStatusBadge status={assessment.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ReleasedReportsSection />
        <ScoreHistorySection />
      </div>

      <SectionCard icon={LayoutGrid} title="Your Business workspace">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BUSINESS_DASHBOARD_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="group flex h-full flex-col gap-1 rounded-xl border p-3.5 outline-none transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="flex items-center justify-between gap-2 text-sm font-medium">
                  {link.label}
                  <ArrowRight
                    className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-xs text-muted-foreground">{link.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}

function SectionCard({
  icon,
  title,
  description,
  action,
  children,
}: {
  icon: React.ComponentProps<typeof SectionHeading>["icon"];
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className={`min-w-0 ${cardSpacing}`}>
      <CardHeader className="border-b">
        <SectionHeading icon={icon} title={title} description={description} action={action} />
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function WelcomeCard() {
  return (
    <Card className={cardSpacing}>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-medium">Welcome to ByteMedic</p>
          <p className="text-sm text-muted-foreground">
            Start with a consulting request. Once a consultant has assessed the scope you authorise
            and a report is released to you, your security score, findings and reports appear here.
          </p>
        </div>
        <Button asChild className="shrink-0">
          <Link href={NEW_CONSULTING_REQUEST_ROUTE}>
            <PlusIcon aria-hidden="true" /> Start a request
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

/** API-RPT-010 preview with the Business-only API-RPT-012 download. */
function ReleasedReportsSection() {
  const query = useBusinessReports({ limit: PREVIEW.reports });
  const reports = flattenCursorPages(query.data).slice(0, PREVIEW.reports);
  return (
    <SectionCard
      icon={FileText}
      title="Released reports"
      description="Reports released to your organisation, including replaced versions."
      action={<ViewAllLink href={businessSecurityHref.reports}>All reports</ViewAllLink>}
    >
      {query.isPending ? (
        <RequestListSkeleton rows={2} label="Loading reports…" />
      ) : query.isError && query.data === undefined ? (
        <ConsultingQueryError
          error={query.error}
          onRetry={() => query.refetch()}
          subject="your reports"
        />
      ) : reports.length === 0 ? (
        <EmptyState
          className="min-h-0 py-6"
          title="No released reports yet"
          description="Reports appear here once they have been reviewed and released to your organisation."
        />
      ) : (
        <ul className="-mx-4 divide-y">
          {reports.map((report) => (
            <BusinessReportRow
              key={report.id}
              report={report}
              trailing={<ReportDownloadControl report={report} compact />}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

/**
 * API-SCR-005 preview: the latest released snapshots as recorded, each with
 * its own methodology version. No trend line is drawn, so snapshots from
 * different methodology versions are never presented as directly comparable.
 */
function ScoreHistorySection() {
  const query = useBusinessScores({ limit: PREVIEW.scores });
  const scores = flattenCursorPages(query.data).slice(0, PREVIEW.scores);
  return (
    <SectionCard
      icon={History}
      title="Score history"
      description="Your most recent released score snapshots."
      action={<ViewAllLink href={businessSecurityHref.scores}>Full history</ViewAllLink>}
    >
      {query.isPending ? (
        <RequestListSkeleton rows={2} label="Loading score history…" />
      ) : query.isError && query.data === undefined ? (
        <ConsultingQueryError
          error={query.error}
          onRetry={() => query.refetch()}
          subject="your score history"
        />
      ) : scores.length === 0 ? (
        <EmptyState
          className="min-h-0 py-6"
          title="No released score snapshots yet"
          description="Scores appear here once a scored assessment has a report released to you."
        />
      ) : (
        <ul className="-mx-4 divide-y">
          {scores.map((score) => {
            const band = classificationLabel(score.classification);
            return (
              <li key={score.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0 text-sm">
                  <span className="block text-xs text-muted-foreground">
                    {formatConsultingDate(score.calculatedAt)} · Methodology{" "}
                    <span className="font-mono">{score.methodologyVersion}</span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatScore(score.overallScore)}
                  </span>
                  <span className="text-muted-foreground"> / 100</span>
                </span>
                {band && (
                  <span className="rounded-md border px-2 py-0.5 text-xs font-medium">{band}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
