"use client";

import { ArrowLeft, ArrowRight, Calculator, History } from "lucide-react";
import Link from "next/link";
import { LoadMore } from "@/components/common/load-more";
import { EmptyState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScoreSnapshot } from "@/features/business-security/business-security-ui";
import { CONSULTING_SERVICE_LABELS, shortReference } from "@/features/consulting/consulting-labels";
import {
  ConsultingPageHeader,
  ConsultingQueryError,
  RequestListSkeleton,
  SectionHeading,
  WorkspaceSkeleton,
} from "@/features/consulting/consulting-ui";
import { CalculateScorePanel } from "@/features/security-score/calculate-score-panel";
import { assessmentHref } from "@/features/security-work/security-work-labels";
import { AssessmentStatusBadge } from "@/features/security-work/security-work-status";
import type { OperationalAudience } from "@/hooks/use-consulting";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useAssessmentScores } from "@/hooks/use-security-reports";
import { useAssessment } from "@/hooks/use-security-work";
import type { Assessment } from "@/types/security-work";
import { scoreWorkspaceHref } from "./report-rules";

const cardSpacing = "gap-5 py-5 [--card-spacing:--spacing(5)]";

/** Assessment-workspace score panel (UI-CON-005 / UI-ADM-022): latest snapshot (API-SCR-002). */
export function ScorePanel({
  audience,
  assessment,
}: {
  audience: OperationalAudience;
  assessment: Assessment;
}) {
  const query = useAssessmentScores(audience, assessment.id, { limit: 1 });
  const latest = flattenCursorPages(query.data)[0];

  return (
    <div className="space-y-4">
      {query.isPending ? (
        <RequestListSkeleton rows={1} label="Loading score snapshots…" />
      ) : query.isError ? (
        <ConsultingQueryError
          error={query.error}
          onRetry={() => query.refetch()}
          subject="score snapshots"
        />
      ) : latest ? (
        <ScoreSnapshot score={latest} heading="Latest score snapshot" />
      ) : (
        <p className="text-sm text-muted-foreground">No score snapshots yet.</p>
      )}
      <Button asChild variant="outline" size="sm">
        <Link href={scoreWorkspaceHref(audience, assessment.id)}>
          Open score workspace <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}

/** UI-CON-007 / UI-ADM-024 — score history and the BMSS-1.0 calculation (Wave 8C). */
export function ScoreWorkspace({
  audience,
  assessmentId,
}: {
  audience: OperationalAudience;
  assessmentId: string;
}) {
  const assessment = useAssessment(audience, assessmentId);

  if (assessment.isPending) return <WorkspaceSkeleton label="Loading assessment…" />;
  if (assessment.isError) {
    return (
      <ConsultingQueryError
        error={assessment.error}
        onRetry={() => assessment.refetch()}
        subject="this assessment"
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={assessmentHref(audience, assessmentId)}>
          <ArrowLeft aria-hidden="true" /> Back to assessment
        </Link>
      </Button>
      <ConsultingPageHeader
        eyebrow={
          <span className="font-mono">Assessment · Ref {shortReference(assessment.data.id)}</span>
        }
        title={`Security score · ${CONSULTING_SERVICE_LABELS[assessment.data.service]}`}
        actions={<AssessmentStatusBadge status={assessment.data.status} />}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <aside className="order-first lg:order-last">
          <Card className={cardSpacing}>
            <CardHeader className="border-b">
              <SectionHeading icon={Calculator} title="Calculate score" />
            </CardHeader>
            <CardContent>
              <CalculateScorePanel audience={audience} assessment={assessment.data} />
            </CardContent>
          </Card>
        </aside>
        <Card className={`min-w-0 ${cardSpacing}`}>
          <CardHeader className="border-b">
            <SectionHeading
              icon={History}
              title="Score snapshots"
              description="Every snapshot recorded for this assessment, newest first."
            />
          </CardHeader>
          <CardContent>
            <ScoreHistory audience={audience} assessmentId={assessmentId} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ScoreHistory({
  audience,
  assessmentId,
}: {
  audience: OperationalAudience;
  assessmentId: string;
}) {
  const query = useAssessmentScores(audience, assessmentId, { limit: 10 });
  const scores = flattenCursorPages(query.data);

  if (query.isPending) return <RequestListSkeleton rows={2} label="Loading score snapshots…" />;
  if (query.isError && query.data === undefined) {
    return (
      <ConsultingQueryError
        error={query.error}
        onRetry={() => query.refetch()}
        subject="score snapshots"
      />
    );
  }
  if (scores.length === 0) {
    return (
      <EmptyState
        className="min-h-0 py-8"
        title="No score snapshots yet"
        description="Snapshots appear here once a score has been calculated for the completed assessment."
      />
    );
  }
  return (
    <div className="space-y-4">
      <ul className="divide-y">
        {scores.map((score) => (
          <li key={score.id} className="py-4 first:pt-0">
            <ScoreSnapshot score={score} />
          </li>
        ))}
      </ul>
      <LoadMore
        hasMore={Boolean(query.hasNextPage)}
        isLoading={query.isFetchingNextPage}
        isError={query.isFetchNextPageError}
        onLoadMore={() => query.fetchNextPage()}
        onRetry={() => query.fetchNextPage()}
      />
    </div>
  );
}
