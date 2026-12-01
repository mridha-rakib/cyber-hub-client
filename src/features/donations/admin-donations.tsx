"use client";

import { ArrowLeft, ChevronRight, HandCoins, History } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { LoadMore } from "@/components/common/load-more";
import { EmptyState, NotFoundState } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  ConsultingPageHeader,
  ConsultingQueryError,
  RequestListSkeleton,
  SectionHeading,
} from "@/features/consulting/consulting-ui";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useAdminDonation, useAdminDonations } from "@/hooks/use-donations";
import { isApiError } from "@/lib/errors/api-error";
import type { AdminDonation, AdminDonationPage } from "@/services/donation.service";
import { DONATION_STATUS_LABELS, type DonationStatus, formatMoney } from "./donation-model";

const selectClassName =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";
const dateTime = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
        new Date(value),
      )
    : "—";

export function DonationStatusBadge({ status }: { status: DonationStatus }) {
  return (
    <Badge variant={status === "CONFIRMED" ? "default" : "outline"}>
      {DONATION_STATUS_LABELS[status]}
    </Badge>
  );
}

/** "2026-11-01" (local date input) -> ISO instant at the start/end of that UTC day. */
const dayBoundary = (day: string, end: boolean) =>
  day ? `${day}T${end ? "23:59:59.999" : "00:00:00.000"}Z` : undefined;

/**
 * UI-ADM-026 Donation Reporting (API-DON-004). Totals are the server's
 * CONFIRMED-only sums per currency for the same date filters; currencies
 * are never added together and nothing is summed in the browser.
 */
export function AdminDonationList() {
  const ids = useId();
  const [status, setStatus] = useState<DonationStatus | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const query = useAdminDonations({
    status: status || undefined,
    from: dayBoundary(from, false),
    to: dayBoundary(to, true),
    limit: 25,
  });
  const donations = flattenCursorPages(query.data);
  // The server sends confirmedTotals on every page; the first page is authoritative for the filters.
  const totals = (query.data?.pages[0] as AdminDonationPage | undefined)?.meta.confirmedTotals;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <ConsultingPageHeader
        title="Donations"
        description="Donation records reconciled with Stripe (test mode). Only confirmed payments count towards totals."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-status`}>Status</Label>
          <select
            id={`${ids}-status`}
            className={selectClassName}
            value={status}
            onChange={(e) => setStatus(e.target.value as DonationStatus | "")}
          >
            <option value="">All statuses</option>
            {(Object.keys(DONATION_STATUS_LABELS) as DonationStatus[]).map((s) => (
              <option key={s} value={s}>
                {DONATION_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-from`}>Created from (UTC)</Label>
          <input
            id={`${ids}-from`}
            type="date"
            className={selectClassName}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-to`}>Created to (UTC)</Label>
          <input
            id={`${ids}-to`}
            type="date"
            className={selectClassName}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
      </div>

      <Card className="gap-4 py-5 [--card-spacing:--spacing(5)]">
        <CardHeader className="border-b">
          <SectionHeading
            icon={HandCoins}
            title="Confirmed totals"
            description="For the selected dates; pending, failed and cancelled donations are excluded."
          />
        </CardHeader>
        <CardContent>
          {query.isPending ? (
            <RequestListSkeleton rows={1} label="Loading totals…" />
          ) : query.isError && !query.data ? (
            <p className="text-sm text-muted-foreground">Totals are unavailable.</p>
          ) : !totals || totals.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No confirmed donations
              {status && status !== "CONFIRMED" ? " (status filter excludes confirmed)" : ""}.
            </p>
          ) : (
            <ul className="flex flex-wrap gap-6">
              {totals.map((t) => (
                <li key={t.currency}>
                  <p className="text-2xl font-semibold tabular-nums">
                    {formatMoney(t.confirmedAmount, t.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t.confirmedCount} confirmed · {t.currency}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {query.isPending ? (
        <RequestListSkeleton label="Loading donations…" />
      ) : query.isError && !query.data ? (
        <ConsultingQueryError
          error={query.error}
          onRetry={() => query.refetch()}
          subject="donations"
        />
      ) : donations.length === 0 ? (
        <EmptyState title="No donations" description="No donation matches these filters." />
      ) : (
        <>
          <ul className="divide-y rounded-xl ring-1 ring-foreground/10">
            {donations.map((donation) => (
              <DonationRow key={donation.id} donation={donation} />
            ))}
          </ul>
          <LoadMore
            hasMore={Boolean(query.hasNextPage)}
            isLoading={query.isFetchingNextPage}
            isError={query.isFetchNextPageError}
            onLoadMore={() => query.fetchNextPage()}
            onRetry={() => query.fetchNextPage()}
          />
        </>
      )}
    </div>
  );
}

function donorLabel(donation: AdminDonation) {
  if (donation.anonymous) return "Anonymous donor";
  return (
    donation.donorName ??
    donation.donorEmail ??
    (donation.registeredDonor ? "Registered donor" : "Not provided")
  );
}

function DonationRow({ donation }: { donation: AdminDonation }) {
  return (
    <li>
      <Link
        href={`/admin/donations/${donation.id}`}
        className="group flex items-center gap-3 px-4 py-3.5 outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:gap-4"
      >
        <div className="min-w-0 flex-1">
          <p className="font-medium tabular-nums">
            {formatMoney(donation.amount, donation.currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {donorLabel(donation)} · Created {dateTime(donation.createdAt)}
            {donation.confirmedAt ? ` · Confirmed ${dateTime(donation.confirmedAt)}` : ""}
          </p>
        </div>
        <DonationStatusBadge status={donation.status} />
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </li>
  );
}

/** UI-ADM-027 Donation Detail (API-DON-005): no provider secrets or payloads. */
export function AdminDonationDetail({ donationId }: { donationId: string }) {
  const query = useAdminDonation(donationId);
  if (query.isPending) return <RequestListSkeleton rows={3} label="Loading donation…" />;
  if (query.isError) {
    if (isApiError(query.error) && query.error.status === 404) return <NotFoundState />;
    return (
      <ConsultingQueryError
        error={query.error}
        onRetry={() => query.refetch()}
        subject="this donation"
      />
    );
  }
  const d = query.data;
  const fields: [string, string][] = [
    ["Amount", formatMoney(d.amount, d.currency)],
    ["Type", d.recurrenceType === "ONE_TIME" ? "One-time" : "Recurring"],
    ["Donor", donorLabel(d)],
    ["Email", d.anonymous ? "Hidden (anonymous)" : (d.donorEmail ?? "Not provided")],
    ["Registered donor", d.registeredDonor ? "Yes" : "No"],
    ["Created", dateTime(d.createdAt)],
    ["Confirmed", dateTime(d.confirmedAt)],
    ["Stripe Checkout Session", d.providerReference ?? "—"],
    ["Stripe PaymentIntent", d.providerPaymentReference ?? "—"],
  ];
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 self-start">
        <Link href="/admin/donations">
          <ArrowLeft aria-hidden="true" /> Back to donations
        </Link>
      </Button>
      <ConsultingPageHeader
        eyebrow={<span className="font-mono">Donation · {d.id.slice(0, 8)}</span>}
        title={formatMoney(d.amount, d.currency)}
        actions={<DonationStatusBadge status={d.status} />}
      />
      <Card className="py-5 [--card-spacing:--spacing(5)]">
        <CardContent>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {fields.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-sm break-all">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
      <Card className="gap-4 py-5 [--card-spacing:--spacing(5)]">
        <CardHeader className="border-b">
          <SectionHeading
            icon={History}
            title="Provider events"
            description="Verified Stripe webhook deliveries for this donation, newest first."
          />
        </CardHeader>
        <CardContent>
          {d.events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No provider events recorded yet.</p>
          ) : (
            <ul className="divide-y text-sm">
              {d.events.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <span className="font-mono text-xs">{event.eventType}</span>
                  <span className="text-xs text-muted-foreground">
                    {dateTime(event.receivedAt)} · {event.status}
                    {event.failureCode ? ` · ${event.failureCode}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
