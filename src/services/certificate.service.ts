import { certificatePdfFileName, looksLikePdf } from "@/features/certificates/certificate-pdf";
import { ApiError, isApiError } from "@/lib/errors/api-error";
import { api } from "@/services/api";
import type { CursorPage } from "@/types/api";
import type { Certificate, CertificatePublicVerification } from "@/types/certificate";

interface Envelope<T> {
  success: true;
  message: string;
  data: T;
  requestId: string;
}

async function unwrap<T>(promise: Promise<{ data: Envelope<T> }>): Promise<T> {
  const response = await promise;
  return response.data.data;
}

/** Typed wrappers around the backend's real Certificate endpoints (`api/src/modules/certificate`). */
export const certificateService = {
  async listOwn(): Promise<Certificate[]> {
    return unwrap(api.get("/me/certificates"));
  },

  /** API-CER-003 cursor page (Wave 7J); listOwn keeps returning the first window as an array. */
  async listOwnPage(
    params: { cursor?: string; limit?: number } = {},
  ): Promise<CursorPage<Certificate>> {
    const search = new URLSearchParams();
    if (params.limit !== undefined) search.set("limit", String(params.limit));
    if (params.cursor !== undefined) search.set("cursor", params.cursor);
    const qs = search.toString();
    const response = await api.get<
      Envelope<Certificate[]> & { meta: CursorPage<Certificate>["meta"] }
    >(`/me/certificates${qs ? `?${qs}` : ""}`);
    return { data: response.data.data, meta: response.data.meta };
  },

  async getOwn(certificateId: string): Promise<Certificate> {
    return unwrap(api.get(`/me/certificates/${certificateId}`));
  },

  /** Public — no session required. */
  async verifyPublic(verificationPath: string): Promise<CertificatePublicVerification> {
    return unwrap(api.get(`/certificates/verify/${verificationPath}`));
  },

  async issue(enrollmentId: string, completedSkills: string[]): Promise<Certificate> {
    return unwrap(
      api.post(`/admin/internship-enrollments/${enrollmentId}/certificate`, { completedSkills }),
    );
  },

  /**
   * API-CER-005 (Wave 8A): the learner's own certificate PDF as a Blob, via
   * the authenticated client (never a storage URL). The first request may
   * take a moment while the server generates and stores the PDF.
   */
  async downloadPdf(
    certificateId: string,
    certificateNumber: string,
  ): Promise<{ blob: Blob; fileName: string }> {
    try {
      const response = await api.get<Blob>(`/me/certificates/${certificateId}/download`, {
        responseType: "blob",
        timeout: 60_000,
      });
      const blob = response.data;
      if (!looksLikePdf(new Uint8Array(await blob.slice(0, 5).arrayBuffer()))) {
        throw ApiError.fromResponse(502, undefined);
      }
      const disposition = response.headers["content-disposition"] as string | undefined;
      return {
        blob: new Blob([blob], { type: "application/pdf" }),
        fileName: certificatePdfFileName(disposition, certificateNumber),
      };
    } catch (error) {
      throw await withJsonErrorBody(error);
    }
  },

  async revoke(certificateId: string, reason: string): Promise<Certificate> {
    return unwrap(api.post(`/admin/certificates/${certificateId}/revoke`, { reason }));
  },
};

/**
 * With `responseType: "blob"` an error body arrives as a Blob, so the shared
 * client cannot read its `{ error: { code, message } }`. Re-read it here so
 * callers can tell e.g. a revoked certificate from an unconfigured policy.
 */
async function withJsonErrorBody(error: unknown): Promise<unknown> {
  if (!isApiError(error) || !(error.data instanceof Blob)) return error;
  try {
    return ApiError.fromResponse(error.status, JSON.parse(await error.data.text()), error);
  } catch {
    return error;
  }
}
