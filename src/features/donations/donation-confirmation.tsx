"use client";

import { CheckCircle2, Clock, Info, RotateCw, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDonationConfirmation } from "@/hooks/use-donations";
import { isApiError } from "@/lib/errors/api-error";
import {
  confirmationCopy,
  confirmationTokenKey,
  formatMoney,
  nextPollDelay,
} from "./donation-model";

/**
 * UI-PUB-022 (Wave 8E). Shows the server's reconciled status only: the
 * Stripe success/cancel return is context, never payment truth. While the
 * donation is PENDING the page re-checks with back-off (each check also
 * lets the server reconcile with Stripe if the webhook is delayed).
 */
export function DonationConfirmation({ donationId }: { donationId: string }) {
  const searchParams = useSearchParams();
  const returnedFromCancel = searchParams.get("checkout") === "cancelled";
  const [token, setToken] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const attempt = useRef(0);

  useEffect(() => {
    try {
      setToken(sessionStorage.getItem(confirmationTokenKey(donationId)) ?? undefined);
    } catch {
      setToken(undefined);
    }
    setReady(true);
  }, [donationId]);

  const query = useDonationConfirmation(donationId, token, ready);
  const notFound =
    query.isError && isApiError(query.error) && [404, 409].includes(query.error.status ?? 0);
  const copy = confirmationCopy(query.data?.status ?? null, returnedFromCancel);

  useEffect(() => {
    if (!query.data || !copy.poll) return;
    const delay = nextPollDelay(attempt.current);
    if (delay === null) return;
    const timer = setTimeout(() => {
      attempt.current += 1;
      void query.refetch();
    }, delay);
    return () => clearTimeout(timer);
  }, [query.data, copy.poll, query.refetch]);

  if (!ready || query.isPending) {
    return (
      <StatusCard icon={Clock} title="Checking your donation…" role="status">
        <p>One moment while we check the payment status.</p>
      </StatusCard>
    );
  }
  if (query.isError && !notFound) {
    return (
      <StatusCard icon={Info} title="We couldn't check the status" role="alert">
        <p>The status service didn&apos;t respond. Your payment, if made, is not affected.</p>
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>
          <RotateCw aria-hidden="true" /> Try again
        </Button>
      </StatusCard>
    );
  }

  const status = notFound ? null : (query.data?.status ?? null);
  const view = notFound ? confirmationCopy(null, returnedFromCancel) : copy;
  const Icon =
    view.state === "confirmed"
      ? CheckCircle2
      : view.state === "pending"
        ? Clock
        : view.state === "unavailable"
          ? Info
          : XCircle;
  const pollingStopped =
    status === "PENDING" && view.poll && nextPollDelay(attempt.current) === null;

  return (
    <StatusCard
      icon={Icon}
      title={view.title}
      role={view.state === "pending" ? "status" : undefined}
    >
      <p>{view.description}</p>
      {query.data && !notFound && (
        <dl className="grid grid-cols-2 gap-2 rounded-lg bg-muted/50 p-3 text-sm">
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="text-right font-medium">
            {formatMoney(query.data.amount, query.data.currency)}
          </dd>
          <dt className="text-muted-foreground">Reference</dt>
          <dd className="text-right font-mono text-xs">{query.data.id.slice(0, 8)}</dd>
        </dl>
      )}
      {pollingStopped && (
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>
          <RotateCw aria-hidden="true" /> Check again
        </Button>
      )}
      <div className="flex flex-wrap gap-2">
        {view.state !== "confirmed" && view.state !== "pending" && (
          <Button asChild size="sm">
            <Link href="/donate">Make a donation</Link>
          </Button>
        )}
        <Button asChild size="sm" variant="outline">
          <Link href="/">Return to ByteMedic</Link>
        </Button>
      </div>
    </StatusCard>
  );
}

function StatusCard({
  icon: Icon,
  title,
  role,
  children,
}: {
  icon: typeof Info;
  title: string;
  role?: "status" | "alert";
  children: React.ReactNode;
}) {
  return (
    <Card className="mx-auto w-full max-w-lg py-6 [--card-spacing:--spacing(6)]">
      <CardContent className="space-y-4" role={role}>
        <div className="flex items-start gap-3">
          <Icon className="mt-0.5 size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
        <div className="space-y-4 text-sm text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}
