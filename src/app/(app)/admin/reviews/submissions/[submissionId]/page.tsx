"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { NotFoundState } from "@/components/common/states";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isRouteId, RoleGate } from "@/features/consulting/role-gate";
import { SubmissionReviewDetail } from "@/features/submission-review/submission-review-detail";
import { useSession } from "@/hooks/use-session";
import type { Submission } from "@/types/internship";

/**
 * UI-ADM-018 — the Mentor review workflow (API-REV-002..005) with Admin
 * permission. Admin does not bypass workflow guards: the backend still
 * enforces every transition and stale version.
 */
export default function AdminSubmissionReviewDetailPage() {
  const { submissionId } = useParams<{ submissionId: string }>();
  return (
    <RoleGate requiredRole="ROLE_ADMIN">
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/reviews/submissions"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          ← Back to Submission Reviews
        </Link>
        {isRouteId(submissionId) ? (
          <SubmissionReviewDetail
            submissionId={submissionId}
            context={(submission) => <SubmissionSummary submission={submission} />}
          />
        ) : (
          <NotFoundState />
        )}
      </div>
    </RoleGate>
  );
}

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : "—";
}

/**
 * Read-only record fields returned by API-REV-002; nothing beyond them is
 * shown. Review feedback is shown once, by the shared evidence section.
 */
function SubmissionSummary({ submission }: { submission: Submission }) {
  const { session } = useSession();
  const claim =
    submission.reviewerId === null
      ? "Unclaimed"
      : submission.reviewerId === session?.user.id
        ? "Claimed by you"
        : "Claimed by another reviewer";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          <h1 className="text-base font-semibold">Submission details</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-muted-foreground">Reviewer</dt>
            <dd>{claim}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-muted-foreground">Evidence version</dt>
            <dd>{submission.currentVersion}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-muted-foreground">Submitted</dt>
            <dd>{formatDate(submission.submittedAt)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-muted-foreground">Review started</dt>
            <dd>{formatDate(submission.reviewStartedAt)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-muted-foreground">Approved</dt>
            <dd>{formatDate(submission.approvedAt)}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
