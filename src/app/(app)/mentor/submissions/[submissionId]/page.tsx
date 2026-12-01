"use client";

import { useParams } from "next/navigation";

import { ReviewerGate } from "@/features/submission-review/reviewer-gate";
import { SubmissionReviewDetail } from "@/features/submission-review/submission-review-detail";

export default function MentorReviewDetailPage() {
  const { submissionId } = useParams<{ submissionId: string }>();
  return (
    <ReviewerGate>
      <SubmissionReviewDetail submissionId={submissionId} />
    </ReviewerGate>
  );
}
