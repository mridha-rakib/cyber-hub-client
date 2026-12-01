"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  certificatePdfAvailability,
  certificatePdfErrorView,
  type DownloadFailureView,
} from "@/features/certificates/certificate-pdf";
import { useDownloadCertificatePdf } from "@/hooks/use-certificate";
import { isApiError } from "@/lib/errors/api-error";
import type { Certificate } from "@/types/certificate";

/**
 * Wave 8A: secure PDF download on UI-LRN-013 Certificate Detail (API-CER-005).
 * The PDF is a copy of the certificate as issued; the public verification
 * page stays the authority for its current status. A revoked certificate
 * offers no download (the API refuses it too).
 */
export function CertificatePdfDownload({ certificate }: { certificate: Certificate }) {
  const download = useDownloadCertificatePdf(certificate.id, certificate.certificateNumber);
  const [failure, setFailure] = useState<DownloadFailureView | null>(null);
  const [saved, setSaved] = useState(false);
  const availability = certificatePdfAvailability(certificate.status);

  const handleDownload = async () => {
    setFailure(null);
    setSaved(false);
    try {
      await download.mutateAsync();
      setSaved(true);
    } catch (error) {
      setFailure(
        certificatePdfErrorView(
          isApiError(error) ? { status: error.status, code: error.code } : { status: 500 },
        ),
      );
    }
  };

  if (availability === "REVOKED") {
    return (
      <div className="flex flex-col gap-1">
        <p className="font-medium">Certificate PDF</p>
        <p className="text-muted-foreground">
          This certificate has been revoked, so its PDF is not available. The public verification
          page shows its revoked status.
        </p>
      </div>
    );
  }

  const blocked = failure !== null && !failure.retryable;

  return (
    <div className="flex flex-col gap-2">
      <p className="font-medium">Certificate PDF</p>
      <p className="text-muted-foreground">
        A printable copy of this certificate as issued. Anyone can check its current status with the
        QR code or the public verification link.
      </p>
      <div>
        <Button
          variant="outline"
          onClick={handleDownload}
          disabled={download.isPending || blocked}
          aria-describedby={failure ? "certificate-pdf-error" : undefined}
        >
          {download.isPending
            ? "Preparing PDF…"
            : failure?.retryable
              ? "Try again"
              : "Download PDF"}
        </Button>
      </div>
      {failure && (
        <p id="certificate-pdf-error" className="text-destructive" role="alert">
          {failure.message}
        </p>
      )}
      {saved && !failure && (
        <p className="text-muted-foreground" role="status">
          Your certificate PDF has been downloaded.
        </p>
      )}
    </div>
  );
}
