import { api } from "@/services/api";
import type { PendingEvidenceUpload } from "@/types/internship";

interface Envelope<T> {
  success: true;
  message: string;
  data: T;
  requestId: string;
}

/** Large files on slow links need more than the default 15 s request timeout. */
const UPLOAD_TIMEOUT_MS = 120_000;

/**
 * Wave 7Z evidence files. Upload is API-FILE-001 (multipart, CSRF via the
 * shared client); download is API-FILE-002, which re-authorizes each
 * request. Neither ever exposes storage locations.
 */
export const evidenceFileService = {
  /** Stages one file for a task before submitting (pending until submitted). */
  async uploadForTask(
    assignmentId: string,
    file: File,
    onProgress?: (fraction: number) => void,
  ): Promise<PendingEvidenceUpload> {
    const form = new FormData();
    form.append("category", "LEARNER_EVIDENCE");
    form.append("parentType", "TASK_ASSIGNMENT");
    form.append("parentId", assignmentId);
    form.append("file", file, file.name);
    const response = await api.post<Envelope<PendingEvidenceUpload>>("/files", form, {
      // Lets axios send FormData as multipart; the browser adds the boundary.
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
      onUploadProgress: (event) => {
        if (onProgress && event.total) onProgress(Math.min(event.loaded / event.total, 1));
      },
    });
    return response.data.data;
  },

  /** Fetches an authorized file as a Blob (never a public URL). */
  async download(storedObjectId: string): Promise<Blob> {
    const response = await api.get<Blob>(`/files/${storedObjectId}/download`, {
      responseType: "blob",
      timeout: UPLOAD_TIMEOUT_MS,
    });
    return response.data;
  },
};
