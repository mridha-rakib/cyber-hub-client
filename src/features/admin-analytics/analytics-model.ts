/**
 * Wave 8F UI-ADM-028 Platform Analytics client model (pure; runs under
 * `node --test`). The API (API-ADM-008) is authoritative for every figure;
 * these helpers only build period queries, pre-validate them and format.
 * Period rules mirror api/src/modules/analytics/analytics-period.ts:
 * UTC dates, `from` inclusive, `to` exclusive, at most 366 days, daily
 * buckets at most 92 days, no future periods, nothing before 2000-01-01.
 */

export type AnalyticsBucket = "day" | "week" | "month";
export type PeriodPreset = "7d" | "30d" | "90d" | "365d" | "custom";

export const PERIOD_PRESETS: {
  value: Exclude<PeriodPreset, "custom">;
  label: string;
  days: number;
}[] = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 90 days", days: 90 },
  { value: "365d", label: "Last 365 days", days: 365 },
];

export const PERIOD_LIMITS = { maxDays: 366, maxDayBucketDays: 92, earliest: "2000-01-01" };

const DAY_MS = 86_400_000;

export interface PeriodQuery {
  from: string;
  /** Exclusive end date. */
  to: string;
  bucket?: AnalyticsBucket;
}

function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseDay(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || utcDay(date) !== value ? null : date;
}

/** Start of tomorrow (UTC): the latest permitted exclusive end. */
function tomorrow(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
}

/** A preset covers the N UTC days ending today (today included). */
export function presetPeriod(preset: Exclude<PeriodPreset, "custom">, now: Date): PeriodQuery {
  const days = PERIOD_PRESETS.find((p) => p.value === preset)?.days ?? 30;
  const to = tomorrow(now);
  return { from: utcDay(new Date(to.getTime() - days * DAY_MS)), to: utcDay(to) };
}

/**
 * A custom range is chosen as first and last *included* day (what people
 * expect from two date pickers); the query's exclusive `to` is the day after.
 */
export function customPeriod(
  firstDay: string,
  lastDay: string,
  now: Date,
): { query: PeriodQuery; error: null } | { query: null; error: string } {
  const from = parseDay(firstDay);
  const last = parseDay(lastDay);
  if (!from || !last) return { query: null, error: "Choose a start and an end date." };
  if (last.getTime() < from.getTime()) {
    return { query: null, error: "The end date must be on or after the start date." };
  }
  const to = new Date(last.getTime() + DAY_MS);
  if (to.getTime() > tomorrow(now).getTime()) {
    return { query: null, error: "The period cannot end after today." };
  }
  if (from.getTime() < (parseDay(PERIOD_LIMITS.earliest) as Date).getTime()) {
    return { query: null, error: "The period cannot start before 1 January 2000." };
  }
  const days = Math.round((to.getTime() - from.getTime()) / DAY_MS);
  if (days > PERIOD_LIMITS.maxDays) {
    return { query: null, error: `Choose a period of at most ${PERIOD_LIMITS.maxDays} days.` };
  }
  return { query: { from: utcDay(from), to: utcDay(to) }, error: null };
}

/** Daily buckets are only offered for periods the API accepts them for. */
export function bucketOptions(query: PeriodQuery): AnalyticsBucket[] {
  const days = Math.round(
    ((parseDay(query.to)?.getTime() ?? 0) - (parseDay(query.from)?.getTime() ?? 0)) / DAY_MS,
  );
  return days <= PERIOD_LIMITS.maxDayBucketDays ? ["day", "week", "month"] : ["week", "month"];
}

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const shortDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "1 Nov 2026 – 30 Nov 2026 (UTC)": shows the last *included* day. */
export function describePeriod(from: string, to: string): string {
  const start = parseDay(from);
  const end = parseDay(to);
  if (!start || !end) return "";
  const last = new Date(end.getTime() - DAY_MS);
  return `${dayFormat.format(start)} – ${dayFormat.format(last)} (UTC)`;
}

/** Label for one bucket; week and clipped buckets show their included days. */
export function bucketLabel(start: string, end: string, bucket: AnalyticsBucket): string {
  const s = new Date(start);
  const last = new Date(new Date(end).getTime() - DAY_MS);
  if (bucket === "day") return shortDay.format(s);
  if (bucket === "month") return monthFormat.format(s);
  return s.getTime() === last.getTime()
    ? shortDay.format(s)
    : `${shortDay.format(s)} – ${shortDay.format(last)}`;
}

const countFormat = new Intl.NumberFormat("en-US");
export const formatCount = (value: number) => countFormat.format(value);

const ACRONYMS = new Set(["UTC"]);
/** "REMEDIATION_IN_PROGRESS" -> "Remediation in progress"; "ROLE_LEARNER" -> "Learner". */
export function humanize(value: string): string {
  const words = value.replace(/^ROLE_/, "").split("_");
  return words
    .map((w, i) =>
      ACRONYMS.has(w) ? w : i === 0 ? w.charAt(0) + w.slice(1).toLowerCase() : w.toLowerCase(),
    )
    .join(" ");
}

/** Bar heights as percentages of a rounded-up axis maximum (0 when all buckets are 0). */
export function barScale(counts: number[]): { max: number; heights: number[] } {
  const peak = Math.max(0, ...counts);
  if (peak === 0) return { max: 0, heights: counts.map(() => 0) };
  const magnitude = 10 ** Math.floor(Math.log10(peak));
  const max = [1, 2, 5, 10].map((m) => m * magnitude).find((m) => m >= peak) ?? peak;
  return { max, heights: counts.map((c) => (c / max) * 100) };
}

/** Entries of a zero-filled count record, in the API's (enum) order. */
export function distribution(
  record: Record<string, number>,
): { key: string; label: string; count: number }[] {
  return Object.entries(record).map(([key, count]) => ({ key, label: humanize(key), count }));
}
