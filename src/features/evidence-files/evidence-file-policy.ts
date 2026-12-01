/**
 * Wave 7Z Option B client-side mirror of the server's development file
 * policy (API FilesService / file-policy.ts). It only gives early, friendly
 * feedback; the server re-validates type, extension, content and size and
 * is always authoritative.
 */
export const MAX_EVIDENCE_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_SUBMISSION = 5;

const TYPES: Readonly<Record<string, { label: string; extensions: readonly string[] }>> = {
  "application/pdf": { label: "PDF", extensions: ["pdf"] },
  "image/png": { label: "PNG", extensions: ["png"] },
  "image/jpeg": { label: "JPEG", extensions: ["jpg", "jpeg"] },
  "text/plain": { label: "Text", extensions: ["txt"] },
};

/** Value for the file input's `accept` attribute. */
export const EVIDENCE_ACCEPT =
  ".pdf,.png,.jpg,.jpeg,.txt,application/pdf,image/png,image/jpeg,text/plain";

export const EVIDENCE_POLICY_TEXT =
  "PDF, PNG, JPEG or plain text, up to 10 MB each, at most 5 files.";

export interface CandidateFile {
  readonly name: string;
  readonly type: string;
  readonly size: number;
}

/** Returns a user-facing problem, or null when the file may be uploaded. */
export function evidenceFileProblem(file: CandidateFile): string | null {
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_EVIDENCE_FILE_BYTES) return "This file is larger than 10 MB.";
  const dot = file.name.lastIndexOf(".");
  const extension = dot > 0 ? file.name.slice(dot + 1).toLowerCase() : "";
  const declared = file.type.split(";")[0]?.trim().toLowerCase() ?? "";
  const rule = Object.hasOwn(TYPES, declared) ? TYPES[declared] : undefined;
  if (!rule?.extensions.includes(extension)) {
    return "Only PDF, PNG, JPEG and plain text files are allowed.";
  }
  return null;
}

/** Human label for a stored content type, e.g. "PDF". */
export function contentTypeLabel(contentType: string): string {
  return Object.hasOwn(TYPES, contentType) ? TYPES[contentType].label : "File";
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** True when another file may still be selected for one submission. */
export function canAddAttachment(selectedCount: number): boolean {
  return selectedCount < MAX_ATTACHMENTS_PER_SUBMISSION;
}

/**
 * Only a server-generated download name ever reaches the user's disk; the
 * value comes from our own API, but is still reduced to a safe character set.
 */
export function safeDownloadName(fileName: string, fallbackId: string): string {
  const cleaned = fileName.replace(/[^A-Za-z0-9._-]/g, "");
  return cleaned.length > 0 && !cleaned.startsWith(".") ? cleaned : `evidence-${fallbackId}`;
}
