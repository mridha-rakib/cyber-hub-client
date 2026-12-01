"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCursorPagination } from "@/hooks/use-cursor-pagination";
import { certificateService } from "@/services/certificate.service";

export const certificateKeys = {
  all: ["certificates"] as const,
  ownList: () => [...certificateKeys.all, "own", "list"] as const,
  /** Cursor-page family (Wave 7J). Distinct from the array ownList key. */
  ownPages: () => [...certificateKeys.all, "own", "pages"] as const,
  own: (id: string) => [...certificateKeys.all, "own", "detail", id] as const,
  publicVerify: (verificationPath: string) =>
    [...certificateKeys.all, "public", "verify", verificationPath] as const,
};

export function useOwnCertificates() {
  return useQuery({
    queryKey: certificateKeys.ownList(),
    queryFn: () => certificateService.listOwn(),
  });
}

/** API-CER-003 Load More pages (Wave 7J). useOwnCertificates keeps the first window. */
export function useOwnCertificatePages(params: { cursor?: string; limit?: number } = {}) {
  return useCursorPagination(certificateKeys.ownPages(), params, certificateService.listOwnPage);
}

export function useOwnCertificate(certificateId: string) {
  return useQuery({
    queryKey: certificateKeys.own(certificateId),
    queryFn: () => certificateService.getOwn(certificateId),
    enabled: Boolean(certificateId),
  });
}

/**
 * Public verification — deliberately its own query key namespace, never
 * merged with or backed by `certificateKeys.own`'s cached (session-owner)
 * data, so a private field could never leak into the public path.
 */
export function useVerifyCertificate(verificationPath: string) {
  return useQuery({
    queryKey: certificateKeys.publicVerify(verificationPath),
    queryFn: () => certificateService.verifyPublic(verificationPath),
    enabled: Boolean(verificationPath),
    retry: false,
  });
}

export function useIssueCertificate(enrollmentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (completedSkills: string[]) =>
      certificateService.issue(enrollmentId, completedSkills),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: certificateKeys.all });
    },
  });
}

export function useRevokeCertificate(certificateId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => certificateService.revoke(certificateId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: certificateKeys.all });
    },
  });
}

/**
 * Wave 8A: download the learner's own certificate PDF (API-CER-005) and save
 * it through a short-lived object URL that is revoked right after the save
 * starts. Nothing is rendered in the page and no storage URL is used.
 */
export function useDownloadCertificatePdf(certificateId: string, certificateNumber: string) {
  return useMutation({
    mutationFn: async () => {
      const { blob, fileName } = await certificateService.downloadPdf(
        certificateId,
        certificateNumber,
      );
      const url = URL.createObjectURL(blob);
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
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
