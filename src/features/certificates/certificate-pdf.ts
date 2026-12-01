/**
 * Wave 8A pure helpers for the learner's certificate PDF download
 * (API-CER-005). Kept free of React and the HTTP client so they can be unit
 * tested with Node's built-in runner.
 */

export type CertificatePdfAvailability = "AVAILABLE" | "REVOKED";

/** A revoked certificate's PDF is never offered (the API also refuses it). */
export function certificatePdfAvailability(status: string): CertificatePdfAvailability {
  return status === "ISSUED" ? "AVAILABLE" : "REVOKED";
}

export interface DownloadFailure {
  readonly status: number | null;
  readonly code?: string;
  readonly message?: string;
}

export interface DownloadFailureView {
  readonly message: string;
  /** False when retrying cannot help (the button is then disabled). */
  readonly retryable: boolean;
}

/** User-facing message for a failed download; never shows storage detail. */
export function certificatePdfErrorView(failure: DownloadFailure): DownloadFailureView {
  if (failure.status === 409 && failure.code === "FILE_POLICY_NOT_CONFIGURED") {
    return {
      message: "Certificate PDF downloads are not available yet. Please check back later.",
      retryable: false,
    };
  }
  if (failure.status === 409) {
    return {
      message:
        "This certificate has been revoked, so its PDF is not available. The public verification page shows its current status.",
      retryable: false,
    };
  }
  if (failure.status === 404) {
    return { message: "This certificate could not be found.", retryable: false };
  }
  if (failure.status === 401) {
    return { message: "Your session has ended. Sign in again to download.", retryable: false };
  }
  if (failure.status === 403) {
    return { message: "You cannot download this certificate.", retryable: false };
  }
  if (failure.status === null) {
    return {
      message: "Could not reach the server. Check your connection and try again.",
      retryable: true,
    };
  }
  return {
    message: "The PDF could not be prepared right now. Please try again.",
    retryable: true,
  };
}

/**
 * Filename from the server's Content-Disposition when it is a safe,
 * server-generated name; otherwise a local fallback. Never a path.
 */
export function certificatePdfFileName(
  contentDisposition: string | null | undefined,
  certificateNumber: string,
): string {
  const match = /filename="([^"]+)"/.exec(contentDisposition ?? "");
  const fromServer = match?.[1] ?? "";
  if (/^[A-Za-z0-9_-]+\.pdf$/.test(fromServer)) return fromServer;
  const safe = certificateNumber.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  return `bytemedic-certificate-${safe || "document"}.pdf`;
}

/** True when the bytes start with the PDF signature (rejects an HTML/JSON body). */
export function looksLikePdf(firstBytes: Uint8Array): boolean {
  const signature = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
  return signature.every((byte, index) => firstBytes[index] === byte);
}
