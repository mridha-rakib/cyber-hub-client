"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { ErrorState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddOrUpdatePortfolioCertificate,
  useOwnPortfolio,
  useRemovePortfolioCertificate,
  useUpdatePortfolioCertificateDisplay,
} from "@/hooks/use-portfolio";
import type { Certificate } from "@/types/certificate";

const UNCONFIRMED = "Couldn't confirm the portfolio update. Please refresh or try again.";

type Feedback = { kind: "success" | "error"; text: string } | null;

/**
 * UI-LRN-013 portfolio display controls (Wave 7M) for one owned certificate.
 *
 * - API-PORT-002 (`useOwnPortfolio`) loads — and on first use creates — the
 *   Learner's portfolio. Every action stays disabled until it has loaded, so
 *   no certificate-link request is ever sent before the portfolio exists.
 * - Add uses API-PORT-022 with the existing private default; the public
 *   setting uses API-PORT-023 (PATCH `{ isPublic, sortOrder }`, sending the
 *   persisted sortOrder back unchanged);
 *   remove uses API-PORT-024 (the link only — the credential remains).
 * - No optimistic updates: each mutation's hook refreshes the portfolio
 *   before it settles, so success is announced only from server-confirmed
 *   state. A failure is never described as "unchanged"; the portfolio is
 *   re-read instead so the controls show what the server actually holds.
 *
 * Mount only for an authorised Learner viewing a successfully loaded,
 * owned certificate.
 */
export function CertificatePortfolioControls({
  certificate,
}: {
  certificate: Pick<Certificate, "id" | "status">;
}) {
  const portfolioQuery = useOwnPortfolio();
  const add = useAddOrUpdatePortfolioCertificate();
  const updateDisplay = useUpdatePortfolioCertificateDisplay();
  const remove = useRemovePortfolioCertificate();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const checkboxId = useId();

  const portfolio = portfolioQuery.data;
  const busy =
    add.isPending || updateDisplay.isPending || remove.isPending || portfolioQuery.isFetching;

  const onFailure = () => {
    setFeedback({ kind: "error", text: UNCONFIRMED });
    // Reconcile with the authoritative read rather than assuming a rollback.
    void portfolioQuery.refetch();
  };

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>
          <h2 className="text-base font-semibold">Portfolio display</h2>
        </CardTitle>
        <CardDescription>
          Choose whether this certificate appears on your portfolio and its public page.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {portfolioQuery.isPending ? (
          <div className="flex flex-col gap-2" role="status" aria-busy="true">
            <span className="sr-only">Loading your portfolio settings</span>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-9 w-44" />
          </div>
        ) : !portfolio ? (
          <ErrorState
            className="min-h-0 p-2"
            title="Couldn't load your portfolio settings"
            description="Portfolio actions are unavailable until your portfolio loads."
            onRetry={() => portfolioQuery.refetch()}
          />
        ) : (
          (() => {
            const link = portfolio.certificates.find((c) => c.certificateId === certificate.id);
            if (!link) {
              return (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-medium">Not on your portfolio</p>
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => {
                      setFeedback(null);
                      add.mutate(
                        { certificateId: certificate.id, input: { isPublic: false, sortOrder: 0 } },
                        {
                          onSuccess: () =>
                            setFeedback({ kind: "success", text: "Added to your portfolio." }),
                          onError: onFailure,
                        },
                      );
                    }}
                  >
                    {add.isPending ? "Adding…" : "Add to portfolio"}
                  </Button>
                </div>
              );
            }
            // The persisted order must come back from the server; never guess one.
            const persistedSortOrder =
              typeof link.sortOrder === "number" && Number.isInteger(link.sortOrder)
                ? link.sortOrder
                : null;
            return (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-medium">On your portfolio</p>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => {
                      setFeedback(null);
                      remove.mutate(certificate.id, {
                        onSuccess: () =>
                          setFeedback({ kind: "success", text: "Removed from your portfolio." }),
                        onError: onFailure,
                      });
                    }}
                  >
                    {remove.isPending ? "Removing…" : "Remove from portfolio"}
                  </Button>
                </div>
                <label htmlFor={checkboxId} className="flex items-center gap-2">
                  <Checkbox
                    id={checkboxId}
                    checked={link.isPublic}
                    disabled={busy || persistedSortOrder === null}
                    onCheckedChange={(checked) => {
                      if (persistedSortOrder === null) return;
                      setFeedback(null);
                      const isPublic = checked === true;
                      // The API-PORT-023 update schema fills omitted fields with
                      // defaults (sortOrder 0), so the persisted order is sent back
                      // unchanged to preserve it (owner decision, Wave 7M).
                      updateDisplay.mutate(
                        {
                          certificateId: certificate.id,
                          input: { isPublic, sortOrder: persistedSortOrder },
                        },
                        {
                          onSuccess: () =>
                            setFeedback({
                              kind: "success",
                              text: isPublic
                                ? "Public display turned on."
                                : "Public display turned off.",
                            }),
                          onError: onFailure,
                        },
                      );
                    }}
                  />
                  Show on public portfolio
                </label>
                {persistedSortOrder === null && (
                  <div className="flex flex-wrap items-center gap-2" role="alert">
                    <p className="text-destructive">
                      Couldn&apos;t read this certificate&apos;s portfolio settings, so the public
                      display setting can&apos;t be changed right now.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => portfolioQuery.refetch()}
                    >
                      Try again
                    </Button>
                  </div>
                )}
                <VisibilityHint
                  linkIsPublic={link.isPublic}
                  portfolioIsPublic={portfolio.portfolio.isPublic}
                  publicSlug={portfolio.portfolio.publicSlug}
                  revoked={certificate.status === "REVOKED"}
                />
              </div>
            );
          })()
        )}
        <p
          aria-live="polite"
          role={feedback?.kind === "error" ? "alert" : undefined}
          className={
            feedback?.kind === "error" ? "text-destructive" : "text-muted-foreground empty:hidden"
          }
        >
          {feedback?.text ?? ""}
        </p>
      </CardContent>
    </Card>
  );
}

/** States the combined effect of both consent layers; never overstates public visibility. */
function VisibilityHint({
  linkIsPublic,
  portfolioIsPublic,
  publicSlug,
  revoked,
}: {
  linkIsPublic: boolean;
  portfolioIsPublic: boolean;
  publicSlug: string | null;
  revoked: boolean;
}) {
  if (!linkIsPublic) {
    return (
      <p className="text-muted-foreground">
        Private — this certificate is not shown on your public portfolio.
      </p>
    );
  }
  if (!portfolioIsPublic) {
    return (
      <p className="text-muted-foreground">
        Public display is on for this certificate, but your portfolio isn&apos;t published, so it
        isn&apos;t publicly visible.{" "}
        <Link
          href="/dashboard/portfolio/publication"
          className="underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Manage portfolio publication
        </Link>
      </p>
    );
  }
  return (
    <p className="text-muted-foreground">
      Shown on your public portfolio
      {revoked ? ", marked as revoked" : ""}.{" "}
      {publicSlug && (
        <Link
          href={`/portfolio/${publicSlug}`}
          className="underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          View public portfolio
        </Link>
      )}
    </p>
  );
}
