"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EvidenceAttachmentList } from "@/features/evidence-files/evidence-attachment-list";
import type { SubmissionReviewRecord, SubmissionVersion } from "@/types/internship";

/**
 * Written evidence and version history from API-REV-002 (Wave 7P), shared by
 * UI-MEN-002 and UI-ADM-018. Everything shown comes from the stored
 * submission versions; nothing is inferred. Wave 7Z: each version also
 * lists its ATTACHED files with an authorized download (API-FILE-002); a
 * learner's pending, unsubmitted uploads are never returned by the API.
 *
 * Only the latest review feedback is stored, so it is shown once on its own
 * and is not tied to any particular version.
 */
export function SubmissionEvidenceHistory({
  submission,
  onRefresh,
  refreshing,
}: {
  submission: SubmissionReviewRecord;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const versions = [...submission.versions].sort((a, b) => b.versionNo - a.versionNo);
  const current = versions.find((v) => v.versionNo === submission.currentVersion);
  const previous = versions.filter((v) => v.versionNo !== submission.currentVersion);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-base font-semibold">Evidence</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {versions.length === 0 ? (
          <RefreshNotice
            message="No evidence versions are recorded for this submission yet."
            onRefresh={onRefresh}
            refreshing={refreshing}
          />
        ) : current ? (
          <section aria-labelledby="current-evidence-heading" className="flex flex-col gap-3">
            <div>
              <h3 id="current-evidence-heading" className="text-sm font-semibold">
                Current evidence — Version {current.versionNo}
              </h3>
              <p className="text-xs text-muted-foreground">
                Submitted {formatDate(current.createdAt)}
              </p>
            </div>
            <EvidenceBody version={current} />
          </section>
        ) : (
          <RefreshNotice
            message={`Version ${submission.currentVersion} is not available yet. It may still be saving.`}
            onRefresh={onRefresh}
            refreshing={refreshing}
          />
        )}

        {previous.length > 0 && (
          <section aria-labelledby="previous-versions-heading" className="flex flex-col gap-2">
            <h3 id="previous-versions-heading" className="text-sm font-semibold">
              Previous versions ({previous.length})
            </h3>
            <ul className="flex flex-col gap-2">
              {previous.map((version) => (
                <li key={version.id}>
                  <details className="group rounded-lg border">
                    <summary className="cursor-pointer list-inside rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      Version {version.versionNo}
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {formatDate(version.createdAt)}
                      </span>
                    </summary>
                    <div className="border-t px-3 py-3">
                      <EvidenceBody version={version} />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="latest-feedback-heading" className="flex flex-col gap-1">
          <h3 id="latest-feedback-heading" className="text-sm font-semibold">
            Latest review feedback
          </h3>
          {submission.reviewFeedback ? (
            <p className="whitespace-pre-wrap break-words text-sm">{submission.reviewFeedback}</p>
          ) : (
            <p className="text-sm text-muted-foreground">No review feedback has been recorded.</p>
          )}
          <p className="text-xs text-muted-foreground">
            Only the most recent feedback is kept; earlier feedback is not stored.
          </p>
        </section>
      </CardContent>
    </Card>
  );
}

function EvidenceBody({ version }: { version: SubmissionVersion }) {
  const metadata = Object.entries(version.evidenceMetadata ?? {});
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-muted-foreground">Written evidence</p>
        {version.evidenceText ? (
          <p className="whitespace-pre-wrap break-words rounded-md bg-muted/50 p-3 text-sm [overflow-wrap:anywhere]">
            {version.evidenceText}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">No written evidence in this version.</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-muted-foreground">Evidence metadata</p>
        {metadata.length > 0 ? (
          <dl className="grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)]">
            {metadata.map(([key, value]) => (
              <div key={key} className="contents">
                <dt className="break-words font-medium [overflow-wrap:anywhere]">{key}</dt>
                <dd className="whitespace-pre-wrap break-words text-muted-foreground [overflow-wrap:anywhere]">
                  {metadataText(value)}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">No metadata.</p>
        )}
      </div>
      <EvidenceAttachmentList attachments={version.attachments} versionNo={version.versionNo} />
    </div>
  );
}

function RefreshNotice({
  message,
  onRefresh,
  refreshing,
}: {
  message: string;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed p-3 text-sm">
      <p className="text-muted-foreground">{message}</p>
      <Button variant="outline" size="sm" onClick={onRefresh} disabled={refreshing}>
        {refreshing ? "Refreshing…" : "Refresh evidence"}
      </Button>
    </div>
  );
}

/** Learner-supplied values are shown as plain text only: never HTML, never links. */
function metadataText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "—";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
