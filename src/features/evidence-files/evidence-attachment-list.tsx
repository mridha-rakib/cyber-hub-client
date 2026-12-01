"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { contentTypeLabel, formatBytes } from "@/features/evidence-files/evidence-file-policy";
import { useDownloadEvidence } from "@/hooks/use-evidence-files";
import { isApiError } from "@/lib/errors/api-error";
import type { SubmissionAttachment } from "@/types/internship";

/**
 * Wave 7Z: files attached to one submitted version. Shared by the learner's
 * own submission page (UI-LRN) and the Mentor/Admin review detail
 * (UI-MEN-002 / UI-ADM-018). Only ATTACHED files ever reach this list; the
 * API never returns a learner's pending uploads here. Every download is
 * re-authorized by API-FILE-002.
 */
export function EvidenceAttachmentList({
  attachments,
  versionNo,
}: {
  attachments: SubmissionAttachment[] | undefined;
  versionNo: number;
}) {
  const download = useDownloadEvidence();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ id: string; message: string } | null>(null);
  const files = attachments ?? [];

  const handleDownload = async (attachment: SubmissionAttachment) => {
    setFailure(null);
    setActiveId(attachment.id);
    try {
      await download.mutateAsync({ id: attachment.id, fileName: attachment.fileName });
    } catch (error) {
      setFailure({ id: attachment.id, message: downloadErrorMessage(error) });
    } finally {
      setActiveId(null);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-medium text-muted-foreground">Attached files</p>
      {files.length === 0 ? (
        <p className="text-sm text-muted-foreground">No files attached to this version.</p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label={`Files attached to version ${versionNo}`}>
          {files.map((file) => (
            <li
              key={file.id}
              className="flex flex-col gap-1 rounded-md border p-2 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="break-all font-medium">{file.fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {contentTypeLabel(file.contentType)} · {formatBytes(file.sizeBytes)} · Version{" "}
                  {versionNo}
                </p>
                {failure?.id === file.id && (
                  <p className="text-xs text-destructive" role="alert">
                    {failure.message}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload(file)}
                disabled={activeId !== null}
              >
                {activeId === file.id ? "Downloading…" : "Download"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function downloadErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    if (error.status === 404 || error.status === 403) {
      return "This file is not available to you.";
    }
    if (error.status === 409) return "File downloads are not available right now.";
    if (error.status === null)
      return "Could not reach the server. Check your connection and try again.";
  }
  return "The download failed. Please try again.";
}
