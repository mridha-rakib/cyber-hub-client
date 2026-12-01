"use client";

import { ReviewerGate } from "@/features/submission-review/reviewer-gate";
import { SubmissionReviewQueue } from "@/features/submission-review/submission-review-queue";

export default function MentorReviewQueuePage() {
  return (
    <ReviewerGate>
      <SubmissionReviewQueue
        title="Submission Review Queue"
        detailHref={(submissionId) => `/mentor/submissions/${submissionId}`}
      />
    </ReviewerGate>
  );
}
