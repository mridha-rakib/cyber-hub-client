"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorState, NotFoundState, PageLoading } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  EvidenceUploadField,
  type StagedEvidence,
  stagedIds,
} from "@/features/evidence-files/evidence-upload-field";
import { useCreateSubmission, useOwnTaskAssignments } from "@/hooks/use-internship";
import { isApiError } from "@/lib/errors/api-error";

export default function TaskSubmissionPage() {
  const { enrollmentId, assignmentId } = useParams<{
    enrollmentId: string;
    assignmentId: string;
  }>();
  const router = useRouter();
  const assignmentsQuery = useOwnTaskAssignments(enrollmentId);
  const createSubmission = useCreateSubmission(assignmentId);
  const [evidenceText, setEvidenceText] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [duplicateNotice, setDuplicateNotice] = useState(false);
  const [staged, setStaged] = useState<StagedEvidence[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (assignmentsQuery.isPending) return <PageLoading />;
  if (assignmentsQuery.isError) {
    return isApiError(assignmentsQuery.error) && assignmentsQuery.error.status === 404 ? (
      <NotFoundState />
    ) : (
      <ErrorState onRetry={() => assignmentsQuery.refetch()} />
    );
  }

  const assignment = assignmentsQuery.data?.find((a) => a.id === assignmentId);
  if (!assignment) return <NotFoundState />;

  const handleSubmit = async () => {
    setDuplicateNotice(false);
    setSubmitError(null);
    const ids = stagedIds(staged);
    try {
      // Text and files are submitted together; the server attaches the files
      // to the new version in the same transaction, or rejects the whole submission.
      const submission = await createSubmission.mutateAsync({
        evidenceText: evidenceText.trim() ? evidenceText : undefined,
        storedObjectIds: ids.length > 0 ? ids : undefined,
      });
      setSubmittedId(submission.id);
    } catch (err) {
      // Evidence text and staged files are kept so nothing typed is lost.
      if (isApiError(err) && err.status === 409) {
        setDuplicateNotice(true);
      } else if (isApiError(err) && err.status === 422 && ids.length > 0) {
        setSubmitError(
          "Your files could not be attached (an upload may have expired). Remove them, upload them again, then submit. Your written evidence is kept.",
        );
      } else {
        setSubmitError(
          "Your submission could not be sent. Your evidence is kept — please try again.",
        );
      }
    }
  };

  const canSubmit = evidenceText.trim().length > 0 || staged.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Evidence Submission</CardTitle>
        <CardDescription>
          Assigned {new Date(assignment.assignedAt).toLocaleDateString()}
          {assignment.dueAt && ` · due ${new Date(assignment.dueAt).toLocaleDateString()}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {submittedId ? (
          <p className="text-sm text-muted-foreground">
            Submission received. It will appear in your mentor&apos;s review queue. View it{" "}
            <Link
              href={`/dashboard/submissions/${submittedId}`}
              className="underline underline-offset-4"
            >
              here
            </Link>
            .
          </p>
        ) : duplicateNotice ? (
          <p className="text-sm text-muted-foreground">
            You&apos;ve already submitted evidence for this task. Check back after it&apos;s
            reviewed — if revision is requested, you&apos;ll be able to resubmit.
          </p>
        ) : (
          <>
            <label className="text-sm font-medium" htmlFor="evidence">
              Evidence
            </label>
            <Textarea
              id="evidence"
              rows={6}
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder="Describe what you did and how it satisfies this task's requirements."
            />
            <EvidenceUploadField
              assignmentId={assignmentId}
              staged={staged}
              onStagedChange={setStaged}
              onBusyChange={setUploading}
              disabled={createSubmission.isPending}
            />
            {submitError && (
              <p className="text-sm text-destructive" role="alert">
                {submitError}
              </p>
            )}
            <Button
              onClick={handleSubmit}
              disabled={createSubmission.isPending || uploading || !canSubmit}
            >
              {createSubmission.isPending
                ? "Submitting…"
                : staged.length > 0
                  ? `Submit evidence with ${staged.length} file${staged.length === 1 ? "" : "s"}`
                  : "Submit evidence"}
            </Button>
          </>
        )}
        <Button variant="ghost" onClick={() => router.back()}>
          Back to programme
        </Button>
      </CardContent>
    </Card>
  );
}
