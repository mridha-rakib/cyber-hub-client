/**
 * Wave 8B pure helpers for authenticated PDF downloads (no React, no HTTP
 * client), unit tested with Node's built-in runner. The Wave 8A certificate
 * download keeps its own accepted helpers unchanged.
 */

/** True when the bytes start with the PDF signature (rejects a JSON or HTML body). */
export function looksLikePdf(firstBytes: Uint8Array): boolean {
  const signature = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
  return signature.every((byte, index) => firstBytes[index] === byte);
}

/**
 * Filename from the server's Content-Disposition when it is a safe,
 * server-generated `.pdf` name; otherwise the given fallback. Never a path.
 */
export function safePdfFileName(contentDisposition: string | null | undefined, fallback: string) {
  const match = /filename="([^"]+)"/.exec(contentDisposition ?? "");
  const fromServer = match?.[1] ?? "";
  return /^[A-Za-z0-9_-]+\.pdf$/.test(fromServer) ? fromServer : fallback;
}

export interface DownloadFailure {
  readonly status: number | null;
  readonly code?: string;
}

export interface DownloadFailureView {
  readonly message: string;
  /** False when retrying cannot help (the control is then disabled). */
  readonly retryable: boolean;
}

/** API-RPT-012 failures as user-facing text; never server or storage detail. */
export function reportDownloadErrorView(failure: DownloadFailure): DownloadFailureView {
  if (failure.status === 409 && failure.code === "FILE_POLICY_NOT_CONFIGURED") {
    return {
      message: "The report file isn't available for download yet.",
      retryable: false,
    };
  }
  if (failure.status === 404) {
    return { message: "This report is no longer available to you.", retryable: false };
  }
  if (failure.status === 401) {
    return { message: "Your session has ended. Sign in again to download.", retryable: false };
  }
  if (failure.status === 403) {
    return { message: "Your account can't download this report.", retryable: false };
  }
  if (failure.status === null) {
    return {
      message: "Could not reach the server. Check your connection and try again.",
      retryable: true,
    };
  }
  return { message: "The report file couldn't be downloaded. Please try again.", retryable: true };
}
