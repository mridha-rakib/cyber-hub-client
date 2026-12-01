"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  ClipboardCheck,
  GraduationCap,
  HandCoins,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { ErrorState } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ConsultingPageHeader, ConsultingQueryError } from "@/features/consulting/consulting-ui";
import { formatMoney } from "@/features/donations/donation-model";
import { useAdminAnalytics } from "@/hooks/use-admin-analytics";
import { isApiError } from "@/lib/errors/api-error";
import type {
  ActivitySeries,
  CurrencyTotal,
  PlatformAnalytics,
} from "@/services/analytics.service";
import {
  type AnalyticsBucket,
  barScale,
  bucketLabel,
  bucketOptions,
  customPeriod,
  describePeriod,
  distribution,
  formatCount,
  PERIOD_PRESETS,
  type PeriodPreset,
  type PeriodQuery,
  presetPeriod,
} from "./analytics-model";

const selectClassName =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

const dateTime = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));

/**
 * UI-ADM-028 Platform Analytics (API-ADM-008, Wave 8F). Every figure comes
 * from the server's aggregate response; nothing is computed from paginated
 * lists. Two kinds of figures are kept visibly apart:
 * - "Current state": records as they are now (not period-filtered);
 * - "Activity in period": events by their recorded timestamp, UTC buckets.
 * Metrics the data cannot support are shown as "Not available" with the
 * reason — never as 0. Metric catalogue: BMA-1.0, approved by the
 * Owner (D8F-1..D8F-3, GAP-014 closed).
 */
export function AdminAnalytics() {
  const ids = useId();
  const [preset, setPreset] = useState<PeriodPreset>("30d");
  const [bucket, setBucket] = useState<AnalyticsBucket | "">("");
  const [firstDay, setFirstDay] = useState("");
  const [lastDay, setLastDay] = useState("");
  const [custom, setCustom] = useState<PeriodQuery | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);

  const base = useMemo(
    () => (preset === "custom" ? custom : presetPeriod(preset, new Date())),
    [preset, custom],
  );
  const allowedBuckets = base ? bucketOptions(base) : (["day", "week", "month"] as const);
  const effectiveBucket = bucket && allowedBuckets.includes(bucket) ? bucket : undefined;
  const query = base ? { ...base, bucket: effectiveBucket } : null;
  const analytics = useAdminAnalytics(query);

  function applyCustom(event: React.FormEvent) {
    event.preventDefault();
    const result = customPeriod(firstDay, lastDay, new Date());
    setCustomError(result.error);
    if (result.query) setCustom(result.query);
  }

  return (
    <div className="flex flex-col gap-6">
      <ConsultingPageHeader
        eyebrow="Admin"
        title="Platform Analytics"
        description="Counts of persisted platform records. Current-state figures describe records as they are now; activity figures count recorded events inside the selected UTC period."
      />

      <form
        className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto] sm:items-end"
        onSubmit={applyCustom}
        aria-label="Reporting period"
      >
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={`${ids}-period`}>Period</Label>
          <select
            id={`${ids}-period`}
            className={selectClassName}
            value={preset}
            onChange={(event) => setPreset(event.target.value as PeriodPreset)}
          >
            {PERIOD_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
            <option value="custom">Custom range</option>
          </select>
        </div>
        {preset === "custom" && (
          <>
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${ids}-first`}>First day (UTC)</Label>
              <Input
                id={`${ids}-first`}
                type="date"
                value={firstDay}
                onChange={(event) => setFirstDay(event.target.value)}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${ids}-last`}>Last day (UTC)</Label>
              <Input
                id={`${ids}-last`}
                type="date"
                value={lastDay}
                onChange={(event) => setLastDay(event.target.value)}
              />
            </div>
          </>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={`${ids}-bucket`}>Group by</Label>
          <select
            id={`${ids}-bucket`}
            className={selectClassName}
            value={effectiveBucket ?? ""}
            onChange={(event) => setBucket(event.target.value as AnalyticsBucket | "")}
          >
            <option value="">Automatic</option>
            {allowedBuckets.map((b) => (
              <option key={b} value={b}>
                {b === "day" ? "Day" : b === "week" ? "Week (7 days)" : "Calendar month"}
              </option>
            ))}
          </select>
        </div>
        {preset === "custom" && <Button type="submit">Apply</Button>}
        {customError && (
          <p className="text-sm text-destructive sm:col-span-full" role="alert">
            {customError}
          </p>
        )}
      </form>

      <AnalyticsBody
        query={analytics}
        awaitingCustom={preset === "custom" && !custom}
        stale={analytics.isPlaceholderData}
      />
    </div>
  );
}

function AnalyticsBody({
  query,
  awaitingCustom,
  stale,
}: {
  query: ReturnType<typeof useAdminAnalytics>;
  awaitingCustom: boolean;
  stale: boolean;
}) {
  if (awaitingCustom) {
    return (
      <p className="text-sm text-muted-foreground">Choose the first and last day, then Apply.</p>
    );
  }
  if (query.isError) {
    if (isApiError(query.error) && query.error.status === 422) {
      return (
        <ErrorState
          title="This period can't be reported"
          description={query.error.message}
          onRetry={() => query.refetch()}
        />
      );
    }
    return (
      <ConsultingQueryError
        error={query.error}
        onRetry={() => query.refetch()}
        subject="platform analytics"
      />
    );
  }
  if (!query.data) return <AnalyticsSkeleton />;
  return (
    <div className={stale ? "opacity-60 transition-opacity" : undefined} aria-busy={stale}>
      <AnalyticsContent data={query.data} />
    </div>
  );
}

const SKELETON_TILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

function AnalyticsSkeleton() {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      role="status"
      aria-label="Loading analytics"
    >
      {SKELETON_TILES.map((tile) => (
        <Skeleton key={tile} className="h-24 rounded-xl" />
      ))}
    </div>
  );
}

function AnalyticsContent({ data }: { data: PlatformAnalytics }) {
  const c = data.current;
  const d = data.definitions;
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4" aria-labelledby="current-state">
        <div>
          <h2 id="current-state" className="text-lg font-semibold">
            Current state
          </h2>
          <p className="text-sm text-muted-foreground">
            As of {dateTime(data.generatedAt)} UTC. Not filtered by the selected period.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="User accounts" value={c.users.total} hint={d["users.total"]} />
          <StatTile
            label="Applications"
            value={c.internships.applications.total}
            hint={`${formatCount(c.internships.applications.distinctApplicants)} distinct applicants`}
          />
          <StatTile
            label="Valid certificates"
            value={c.certificates.valid}
            hint={`${formatCount(c.certificates.issued)} issued, ${formatCount(c.certificates.revoked)} revoked`}
          />
          <StatTile
            label="Open consulting engagements"
            value={c.consulting.openEngagements}
            hint={d["consulting.openEngagements"]}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <DomainCard
            icon={Users}
            title="Users"
            link={{ href: "/admin/users", label: "Manage users" }}
          >
            <Distribution title="By role" values={c.users.byRole} hint={d["users.byRole"]} />
            <FigureList
              items={[
                ["Email verified", c.users.verified, d["users.verified"]],
                ["Email not verified", c.users.unverified, d["users.unverified"]],
                ["Deletion requested", c.users.deletionRequested, d["users.deletionRequested"]],
              ]}
            />
          </DomainCard>

          <DomainCard
            icon={GraduationCap}
            title="Internships"
            link={{ href: "/admin/internship-applications", label: "Review applications" }}
          >
            <Distribution
              title="Programmes by status"
              values={c.internships.programmesByStatus}
              hint={d["internships.programmesByStatus"]}
            />
            <Distribution
              title="Applications by decision"
              values={c.internships.applications.byStatus}
              hint={d["internships.applications"]}
            />
            <FigureList
              items={[
                [
                  "Distinct applicants",
                  c.internships.applications.distinctApplicants,
                  d["internships.applications.distinctApplicants"],
                ],
                ["Enrollments", c.internships.enrollments.total, d["internships.enrollments"]],
                [
                  "Distinct enrolled learners",
                  c.internships.enrollments.distinctLearners,
                  d["internships.enrollments.distinctLearners"],
                ],
              ]}
            />
            <Distribution
              title="Enrollments by completion eligibility"
              values={c.internships.enrollments.byCompletionEligibility}
              hint={d["internships.enrollments.byCompletionEligibility"]}
            />
          </DomainCard>

          <DomainCard
            icon={ClipboardCheck}
            title="Submissions and reviews"
            link={{ href: "/admin/reviews/submissions", label: "Open review queue" }}
          >
            <Distribution
              title="Submissions by review status"
              values={c.internships.submissions.byStatus}
              hint={d["internships.submissions"]}
            />
            <FigureList
              items={[
                [
                  "Submission records",
                  c.internships.submissions.total,
                  d["internships.submissions"],
                ],
                [
                  "Submission versions",
                  c.internships.submissionVersions,
                  d["internships.submissionVersions"],
                ],
              ]}
            />
          </DomainCard>

          <DomainCard icon={Award} title="Certificates">
            <FigureList
              items={[
                ["Issued (all time)", c.certificates.issued, d["certificates.issued"]],
                ["Currently valid", c.certificates.valid, d["certificates.valid"]],
                ["Revoked", c.certificates.revoked, d["certificates.revoked"]],
              ]}
            />
          </DomainCard>

          <DomainCard
            icon={Building2}
            title="Consulting"
            link={{ href: "/admin/consulting", label: "Open consulting requests" }}
          >
            <Distribution
              title="Requests by workflow status"
              values={c.consulting.byStatus}
              hint={d["consulting.requests"]}
            />
            <FigureList
              items={[
                ["Open engagements", c.consulting.openEngagements, d["consulting.openEngagements"]],
                [
                  "Completed engagements",
                  c.consulting.completedEngagements,
                  d["consulting.completedEngagements"],
                ],
              ]}
            />
          </DomainCard>

          <DomainCard
            icon={ShieldCheck}
            title="Security services"
            link={{ href: "/admin/assessments", label: "Open assessments" }}
          >
            <Distribution
              title="Assessments by status"
              values={c.security.assessments.byStatus}
              hint={d["security.assessments"]}
            />
            <Distribution
              title="Assessments by service"
              values={c.security.assessments.byServiceType}
            />
            <FindingsTable
              bySeverity={c.security.findings.bySeverity}
              hint={d["security.findings"]}
            />
            <Distribution
              title="Reports by lifecycle status"
              values={c.security.reports.byStatus}
              hint={d["security.reports"]}
            />
          </DomainCard>

          <DomainCard
            icon={HandCoins}
            title="Donations"
            badge={<Badge variant="outline">Test Mode data only</Badge>}
            link={{ href: "/admin/donations", label: "Open donations" }}
          >
            <p className="text-sm text-muted-foreground">
              Production payments are disabled. These are Stripe Test Mode or synthetic records, not
              production financial results.
            </p>
            <Distribution
              title="Donations by payment status"
              values={c.donations.byStatus}
              hint={d["donations.byStatus"]}
            />
            <CurrencyTotals
              title="Confirmed totals (all time)"
              rows={c.donations.confirmedTotals}
              hint={d["donations.confirmedTotals"]}
            />
          </DomainCard>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="activity">
        <div>
          <h2 id="activity" className="text-lg font-semibold">
            Activity in period
          </h2>
          <p className="text-sm text-muted-foreground">
            {describePeriod(data.period.from, data.period.to)}, grouped by{" "}
            {data.period.bucket === "month"
              ? "calendar month"
              : data.period.bucket === "week"
                ? "7-day period"
                : "day"}
            . Events are counted by the time they were recorded.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.activity.series.map((series) => (
            <SeriesCard key={series.key} series={series} bucket={data.period.bucket} />
          ))}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Donations confirmed in period</CardTitle>
            <CardDescription>
              Confirmed donations only, per currency. Test Mode data only.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CurrencyTotals rows={data.activity.donationsConfirmedTotals} />
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="unavailable">
        <h2 id="unavailable" className="text-lg font-semibold">
          Not available
        </h2>
        <p className="text-sm text-muted-foreground">
          These figures are not reported because the platform does not record the data needed to
          produce them honestly.
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {data.unavailable.map((item) => (
            <li key={item.key} className="rounded-xl border p-4">
              <p className="font-medium">{item.label}</p>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Not available.</span> {item.reason}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function StatTile({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-3xl font-semibold tabular-nums">{formatCount(value)}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function DomainCard({
  icon: Icon,
  title,
  badge,
  link,
  children,
}: {
  icon: LucideIcon;
  title: string;
  badge?: React.ReactNode;
  link?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <Icon className="size-4 text-muted-foreground" aria-hidden={true} />
          {title}
          {badge}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {children}
        {link && (
          <Button asChild variant="ghost" size="sm" className="self-start">
            <Link href={link.href}>
              {link.label}
              <ArrowRight aria-hidden={true} />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function Distribution({
  title,
  values,
  hint,
}: {
  title: string;
  values: Record<string, number>;
  hint?: string;
}) {
  const rows = distribution(values);
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-sm font-medium">{title}</h3>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <dl className="flex flex-col gap-1">
        {rows.map((row) => (
          <div key={row.key} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="font-medium tabular-nums">{formatCount(row.count)}</dd>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted" aria-hidden={true}>
              <div
                className="h-1.5 rounded-full bg-primary"
                style={{ width: total ? `${(row.count / total) * 100}%` : 0 }}
              />
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

function FigureList({ items }: { items: [string, number, string | undefined][] }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-2">
      {items.map(([label, value, hint]) => (
        <div key={label} className="rounded-lg bg-muted/50 p-3">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="text-xl font-semibold tabular-nums">{formatCount(value)}</dd>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      ))}
    </dl>
  );
}

function FindingsTable({
  bySeverity,
  hint,
}: {
  bySeverity: Record<string, Record<string, number>>;
  hint?: string;
}) {
  const severities = Object.keys(bySeverity);
  const statuses = severities.length ? Object.keys(bySeverity[severities[0]]) : [];
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-sm font-medium">Findings by severity and remediation status</h3>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th scope="col" className="py-1 pr-3 font-normal">
                Severity
              </th>
              {statuses.map((s) => (
                <th key={s} scope="col" className="py-1 pr-3 text-right font-normal">
                  {distribution({ [s]: 0 })[0].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {severities.map((severity) => (
              <tr key={severity} className="border-t">
                <th scope="row" className="py-1 pr-3 text-left font-medium">
                  {distribution({ [severity]: 0 })[0].label}
                </th>
                {statuses.map((s) => (
                  <td key={s} className="py-1 pr-3 text-right tabular-nums">
                    {formatCount(bySeverity[severity][s])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CurrencyTotals({
  title,
  rows,
  hint,
}: {
  title?: string;
  rows: CurrencyTotal[];
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {title && <h3 className="text-sm font-medium">{title}</h3>}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No confirmed donations (0).</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {rows.map((row) => (
            <li key={row.currency} className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium tabular-nums">
                {formatMoney(row.amount, row.currency)}
              </span>
              <span className="text-muted-foreground">
                {formatCount(row.count)} confirmed {row.count === 1 ? "donation" : "donations"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Single-series bar chart: one hue, hover/focus tooltip per bar, table view. */
function SeriesCard({ series, bucket }: { series: ActivitySeries; bucket: AnalyticsBucket }) {
  const { max, heights } = barScale(series.buckets.map((b) => b.count));
  const labels = series.buckets.map((b) => bucketLabel(b.start, b.end, bucket));
  return (
    <Card size="sm" className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="size-4 text-muted-foreground" aria-hidden={true} />
          {series.label}
        </CardTitle>
        <CardDescription>{series.definition}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-2xl font-semibold tabular-nums">
          {formatCount(series.total)}
          <span className="ml-1 text-sm font-normal text-muted-foreground">in period</span>
        </p>
        <div
          className="relative flex h-24 items-end gap-0.5 border-b border-border"
          role="img"
          aria-label={`${series.label}: ${formatCount(series.total)} in the period, ${series.buckets.length} buckets, peak ${formatCount(Math.max(0, ...series.buckets.map((b) => b.count)))}.`}
        >
          {max > 0 && (
            <span className="pointer-events-none absolute top-0 right-0 text-[10px] text-muted-foreground tabular-nums">
              {formatCount(max)}
            </span>
          )}
          {series.buckets.map((b, i) => (
            <div
              key={b.start}
              className="group relative flex h-full min-w-0 flex-1 items-end"
              title={`${labels[i]}: ${formatCount(b.count)}`}
            >
              <div
                className="w-full rounded-t-sm bg-primary transition-opacity group-hover:opacity-80"
                style={{ height: b.count ? `max(${heights[i]}%, 2px)` : 0 }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-sm group-hover:block">
                {labels[i]}: {formatCount(b.count)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>{labels[0]}</span>
          <span>{labels[labels.length - 1]}</span>
        </div>
        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground">Show table</summary>
          <table className="mt-2 w-full">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th scope="col" className="font-normal">
                  Period
                </th>
                <th scope="col" className="text-right font-normal">
                  Count
                </th>
              </tr>
            </thead>
            <tbody>
              {series.buckets.map((b, i) => (
                <tr key={b.start} className="border-t">
                  <td className="py-0.5">{labels[i]}</td>
                  <td className="py-0.5 text-right tabular-nums">{formatCount(b.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </CardContent>
    </Card>
  );
}
