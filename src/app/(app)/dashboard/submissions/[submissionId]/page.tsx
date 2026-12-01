"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { ConflictState, ErrorState, NotFoundState, PageLoading } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { EvidenceAttachmentList } from "@/features/evidence-files/evidence-attachment-list";
import {
  EvidenceUploadField,
  type StagedEvidence,
  stagedIds,
} from "@/features/evidence-files/evidence-upload-field";
import { useOwnSubmission, useResubmit } from "@/hooks/use-internship";
import { isApiError } from "@/lib/errors/api-error";
import type { SubmissionVersion } from "@/types/internship";

export default function SubmissionDetailPage() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const { data, isPending, isError, error, refetch } = useOwnSubmission(submissionId);
  const resubmit = useResubmit(submissionId);
  const [evidenceText, setEvidenceText] = useState("");
  const [conflict, setConflict] = useState(false);
  const [staged, setStaged] = useState<StagedEvidence[]>([]);
  const [uploading, setUploading] = useState(false);
  const [resubmitError, setResubmitError] = useState<string | null>(null);

  if (isPending) return <PageLoading />;
  if (isError) {
    return isApiError(error) && error.status === 404 ? (
      <NotFoundState />
    ) : (
      <ErrorState onRetry={() => refetch()} />
    );
  }

  const { submission } = data;
  const versions = [...(data.versions ?? [])].sort((a, b) => b.versionNo - a.versionNo);

  const handleResubmit = async () => {
    setConflict(false);
    setResubmitError(null);
    const ids = stagedIds(staged);
    try {
      await resubmit.mutateAsync({
        expectedStateVersion: submission.stateVersion,
        evidenceText: evidenceText.trim() ? evidenceText : undefined,
        storedObjectIds: ids.length > 0 ? ids : undefined,
      });
      setEvidenceText("");
      setStaged([]);
    } catch (err) {
      // Revised text and staged files are kept on every failure.
      if (isApiError(err) && err.status === 409) setConflict(true);
      else if (isApiError(err) && err.status === 422 && ids.length > 0) {
        setResubmitError(
          "Your files could not be attached (an upload may have expired). Remove them, upload them again, then resubmit. Your revised evidence is kept.",
        );
      } else {
        setResubmitError(
          "Your resubmission could not be sent. Your evidence is kept — please try again.",
        );
      }
    }
  };

  const canResubmit = evidenceText.trim().length > 0 || staged.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Submission</CardTitle>
          <StatusBadge status={submission.status} />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {submission.reviewFeedback && (
            <div className="rounded-lg border bg-muted/50 p-3 text-sm">
              <p className="font-medium">Mentor feedback</p>
              <p className="text-muted-foreground">{submission.reviewFeedback}</p>
            </div>
          )}

          {conflict && <ConflictState onRefresh={() => refetch()} />}

          {submission.status === "REVISION_REQUIRED" && !conflict && (
            <div className="flex flex-col gap-3">
              <label className="text-sm font-medium" htmlFor="revised-evidence">
                Revised evidence
              </label>
              <Textarea
                id="revised-evidence"
                rows={6}
                value={evidenceText}
                onChange={(e) => setEvidenceText(e.target.value)}
              />
              <EvidenceUploadField
                assignmentId={submission.taskAssignmentId}
                staged={staged}
                onStagedChange={setStaged}
                onBusyChange={setUploading}
                disabled={resubmit.isPending}
              />
              {resubmitError && (
                <p className="text-sm text-destructive" role="alert">
                  {resubmitError}
                </p>
              )}
              <Button
                onClick={handleResubmit}
                disabled={resubmit.isPending || uploading || !canResubmit}
              >
                {resubmit.isPending ? "Resubmitting…" : "Resubmit"}
              </Button>
            </div>
          )}

          {submission.status === "APPROVED" && (
            <p className="text-sm text-muted-foreground">
              This submission was approved and can no longer be edited.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-base font-semibold">Your submitted evidence</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {versions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No evidence versions are recorded yet.</p>
          ) : (
            versions.map((version) => (
              <OwnVersion
                key={version.id}
                version={version}
                current={version.versionNo === submission.currentVersion}
              />
            ))
          )}
          <p className="text-xs text-muted-foreground">
            Submitted versions cannot be changed. A resubmission adds a new version.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function OwnVersion({ version, current }: { version: SubmissionVersion; current: boolean }) {
  return (
    <section
      aria-label={`Version ${version.versionNo}`}
      className="flex flex-col gap-3 rounded-lg border p-3"
    >
      <div>
        <h3 className="text-sm font-semibold">
          Version {version.versionNo}
          {current && <span className="font-normal text-muted-foreground"> · current</span>}
        </h3>
        <p className="text-xs text-muted-foreground">
          Submitted {new Date(version.createdAt).toLocaleString()}
        </p>
      </div>
      {version.evidenceText ? (
        <p className="whitespace-pre-wrap break-words rounded-md bg-muted/50 p-3 text-sm [overflow-wrap:anywhere]">
          {version.evidenceText}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">No written evidence in this version.</p>
      )}
      <EvidenceAttachmentList attachments={version.attachments} versionNo={version.versionNo} />
    </section>
  );
}
