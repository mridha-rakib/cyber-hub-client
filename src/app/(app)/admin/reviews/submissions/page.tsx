"use client";

import { RoleGate } from "@/features/consulting/role-gate";
import { SubmissionReviewQueue } from "@/features/submission-review/submission-review-queue";

/** UI-ADM-017 — API-REV-001 with Admin oversight scope (all submissions). */
export default function AdminSubmissionReviewQueuePage() {
  return (
    <RoleGate requiredRole="ROLE_ADMIN">
      <SubmissionReviewQueue
        title="Submission Reviews"
        detailHref={(submissionId) => `/admin/reviews/submissions/${submissionId}`}
      />
    </RoleGate>
  );
}
