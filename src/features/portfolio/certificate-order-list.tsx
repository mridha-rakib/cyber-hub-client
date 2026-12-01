"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { planMove, sortForDisplay } from "@/features/portfolio/portfolio-editing";
import { useReorderPortfolioItems } from "@/hooks/use-portfolio";
import type { PortfolioCertificateDisplay } from "@/types/portfolio";

type Feedback = { kind: "success" | "error"; text: string } | null;

const certificateId = (c: PortfolioCertificateDisplay) => c.certificateId;
const addedAt = (c: PortfolioCertificateDisplay) => c.addedAt;

/**
 * Wave 7X display order for certificates linked to the portfolio. Each move
 * sends API-PORT-023 `{ sortOrder }` only, so the public setting is never
 * touched, then re-reads the portfolio to show the saved order.
 */
export function CertificateOrderList({
  certificates,
  isRefreshing,
}: {
  certificates: readonly PortfolioCertificateDisplay[];
  isRefreshing: boolean;
}) {
  const reorder = useReorderPortfolioItems();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const ordered = sortForDisplay(certificates, certificateId, addedAt);

  if (ordered.length === 0) {
    return <p className="text-sm text-muted-foreground">No certificates on your portfolio yet.</p>;
  }

  const move = (index: number, direction: -1 | 1) => {
    const updates = planMove(ordered, index, direction, certificateId);
    if (!updates || updates.length === 0) return;
    setFeedback(null);
    reorder.mutate(
      { kind: "certificates", updates },
      {
        onSuccess: () => setFeedback({ kind: "success", text: "Order saved." }),
        onError: () =>
          setFeedback({
            kind: "error",
            text: "Couldn't save the new order. The list shows the order that is currently saved.",
          }),
      },
    );
  };

  const disabled = reorder.isPending || isRefreshing;

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {ordered.map((certificate, index) => (
          <li
            key={certificate.certificateId}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2 text-sm"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span>{certificate.programmeTitleSnapshot}</span>
              <StatusBadge status={certificate.status} />
              <span className="text-xs text-muted-foreground">
                {certificate.isPublic ? "Public" : "Private"}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Move certificate "${certificate.programmeTitleSnapshot}" up`}
                disabled={disabled || index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Move certificate "${certificate.programmeTitleSnapshot}" down`}
                disabled={disabled || index === ordered.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown />
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <p
        aria-live="polite"
        role={feedback?.kind === "error" ? "alert" : undefined}
        className={
          feedback?.kind === "error"
            ? "text-sm text-destructive"
            : "text-sm text-muted-foreground empty:hidden"
        }
      >
        {feedback?.text ?? ""}
      </p>
    </div>
  );
}
