"use client";

import { useMutation } from "@tanstack/react-query";

import { safeDownloadName } from "@/features/evidence-files/evidence-file-policy";
import { evidenceFileService } from "@/services/evidence-file.service";

/** Wave 7Z: stage one evidence file for a task (API-FILE-001). */
export function useUploadEvidence(assignmentId: string) {
  return useMutation({
    mutationFn: ({ file, onProgress }: { file: File; onProgress?: (fraction: number) => void }) =>
      evidenceFileService.uploadForTask(assignmentId, file, onProgress),
  });
}

/**
 * Wave 7Z: authorized download (API-FILE-002). The bytes are fetched with
 * the session and saved through a short-lived object URL that is revoked
 * right after the save starts; nothing is opened or rendered in the page.
 */
export function useDownloadEvidence() {
  return useMutation({
    mutationFn: async ({ id, fileName }: { id: string; fileName: string }) => {
      const blob = await evidenceFileService.download(id);
      const url = URL.createObjectURL(blob);
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = safeDownloadName(fileName, id);
        link.rel = "noopener";
        document.body.appendChild(link);
        link.click();
        link.remove();
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1_000);
      }
    },
  });
}
