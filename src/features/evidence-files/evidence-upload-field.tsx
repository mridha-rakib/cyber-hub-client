"use client";

import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  canAddAttachment,
  contentTypeLabel,
  EVIDENCE_ACCEPT,
  EVIDENCE_POLICY_TEXT,
  evidenceFileProblem,
  formatBytes,
  MAX_ATTACHMENTS_PER_SUBMISSION,
} from "@/features/evidence-files/evidence-file-policy";
import { useUploadEvidence } from "@/hooks/use-evidence-files";
import { isApiError } from "@/lib/errors/api-error";
import type { PendingEvidenceUpload } from "@/types/internship";

/** A staged upload plus the learner's own file name, kept only in this page's memory. */
export interface StagedEvidence {
  readonly upload: PendingEvidenceUpload;
  readonly originalName: string;
}

/**
 * Wave 7Z Option B: pick and upload evidence files BEFORE submitting. Each
 * upload is stored privately as pending; it becomes part of the submission
 * only when the parent page submits its id (the server attaches it in the
 * same transaction that creates the version). Removing a file here only
 * drops it from this submission; the unused upload expires on the server.
 *
 * The parent owns the staged list so it survives upload errors and is sent
 * with the submission. Evidence text lives in the parent and is never reset
 * by anything here.
 */
export function EvidenceUploadField({
  assignmentId,
  staged,
  onStagedChange,
  disabled,
  onBusyChange,
}: {
  assignmentId: string;
  staged: StagedEvidence[];
  onStagedChange: (next: StagedEvidence[]) => void;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadEvidence(assignmentId);
  const [selected, setSelected] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const full = !canAddAttachment(staged.length);
  const busy = upload.isPending;

  const choose = (file: File | null) => {
    setNotice(null);
    setSelected(file);
    setProblem(file ? evidenceFileProblem(file) : null);
  };

  const handleUpload = async () => {
    if (!selected || problem || full) return;
    setNotice(null);
    setProgress(0);
    onBusyChange?.(true);
    try {
      const result = await upload.mutateAsync({ file: selected, onProgress: setProgress });
      onStagedChange([...staged, { upload: result, originalName: selected.name }]);
      setSelected(null);
      if (inputRef.current) inputRef.current.value = "";
      setNotice(`${selected.name} uploaded. It will be attached when you submit.`);
    } catch (error) {
      // Keep the selected file so the learner can retry; nothing else is reset.
      setProblem(uploadErrorMessage(error));
    } finally {
      setProgress(null);
      onBusyChange?.(false);
    }
  };

  const remove = (id: string) => {
    setNotice(null);
    onStagedChange(staged.filter((item) => item.upload.id !== id));
  };

  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend className="text-sm font-medium">Evidence files (optional)</legend>
      <p className="text-xs text-muted-foreground">
        {EVIDENCE_POLICY_TEXT} Files are uploaded privately first and attached only when you submit.
      </p>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor={inputId} className="sr-only">
          Choose an evidence file
        </label>
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={EVIDENCE_ACCEPT}
          disabled={disabled || busy || full}
          onChange={(event) => choose(event.target.files?.[0] ?? null)}
          className="block w-full min-w-0 text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1 file:text-sm"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleUpload}
          disabled={disabled || busy || full || !selected || problem !== null}
        >
          {busy
            ? `Uploading… ${progress === null ? "" : `${Math.round(progress * 100)}%`}`
            : problem && selected && upload.isError
              ? "Try again"
              : "Upload file"}
        </Button>
      </div>

      {selected && !problem && !busy && (
        <p className="text-xs text-muted-foreground">
          Selected: <span className="break-all">{selected.name}</span> ·{" "}
          {formatBytes(selected.size)}
        </p>
      )}
      {problem && (
        <p className="text-sm text-destructive" role="alert">
          {problem}
          {upload.isError && selected && " Your written evidence is kept."}
        </p>
      )}
      {notice && (
        <p className="text-sm text-muted-foreground" role="status">
          {notice}
        </p>
      )}
      {full && (
        <p className="text-xs text-muted-foreground">
          You have selected the maximum of {MAX_ATTACHMENTS_PER_SUBMISSION} files.
        </p>
      )}

      {staged.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Files to attach">
          {staged.map(({ upload: item, originalName }) => (
            <li
              key={item.id}
              className="flex flex-col gap-1 rounded-md border p-2 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="break-all font-medium">{originalName}</p>
                <p className="text-xs text-muted-foreground">
                  {contentTypeLabel(item.contentType)} · {formatBytes(item.sizeBytes)} · Uploaded,
                  not yet submitted
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(item.id)}
                disabled={busy}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}

function uploadErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    if (error.status === 422) return error.message || "This file cannot be uploaded.";
    if (error.status === 409) {
      return "Files cannot be added to this task right now. Uploads are only possible before you submit, or when a revision is requested.";
    }
    if (error.status === 404 || error.status === 403) {
      return "You cannot upload files for this task.";
    }
    if (error.status === 503) return "File storage is temporarily unavailable. Try again shortly.";
    if (error.status === null) {
      return "The upload did not reach the server. Check your connection and try again.";
    }
  }
  return "The upload failed. Please try again.";
}

/** The ids sent as `storedObjectIds` with a submission or resubmission. */
export function stagedIds(staged: StagedEvidence[]): string[] {
  return staged.map((item) => item.upload.id);
}
