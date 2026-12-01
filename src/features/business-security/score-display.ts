import type { SecurityScoreView } from "@/types/business-security";

/**
 * Score presentation helpers (UX only; the API is authoritative).
 * Score values are JSON numbers (D6C-3) shown as received: 87.5 stays 87.5
 * and a genuine 0 stays 0. A category declared Not Applicable shows "Not
 * applicable"; a null value otherwise is "Not scored" — never 0. An absent
 * snapshot is rendered as an unavailable state by the caller. A band is
 * shown only when the snapshot carries one (Wave 8C BMSS-1.0); older
 * snapshots are never given a fabricated band.
 */
export function formatScore(value: number): string {
  return value.toLocaleString("en-GB", { maximumFractionDigits: 2, useGrouping: false });
}

export const NOT_SCORED_LABEL = "Not scored";
export const NOT_APPLICABLE_LABEL = "Not applicable";

/** Owner-approved principle (D8C-7), shown wherever a score is shown. */
export const SCORE_LIMITATION_TEXT =
  "ByteMedic Security Score is an assessment-based indicator of identified security findings within the assessed scope. It is not a certification, accreditation or guarantee of security.";

export const CLASSIFICATION_LABELS = {
  STRONG: "Strong",
  GOOD: "Good",
  FAIR: "Fair",
  WEAK: "Weak",
  POOR: "Poor",
} as const;

type CategoryKey =
  | "websiteSecurityScore"
  | "networkSecurityScore"
  | "emailSecurityScore"
  | "authenticationSecurityScore"
  | "employeeAwarenessScore"
  | "cloudSecurityScore"
  | "backupRecoveryScore";

/** Score view field -> API category identifier. */
const CATEGORY_ID: Record<CategoryKey, string> = {
  websiteSecurityScore: "WEBSITE_SECURITY",
  networkSecurityScore: "NETWORK_SECURITY",
  emailSecurityScore: "EMAIL_SECURITY",
  authenticationSecurityScore: "AUTHENTICATION_SECURITY",
  employeeAwarenessScore: "EMPLOYEE_AWARENESS",
  cloudSecurityScore: "CLOUD_SECURITY",
  backupRecoveryScore: "BACKUP_RECOVERY",
};

export interface ScoreCategoryRow {
  readonly key: CategoryKey;
  readonly label: string;
  readonly value: number | null;
  readonly notApplicable: boolean;
  readonly display: string;
}

/** One row per category in the given display order. */
export function scoreCategoryRows(
  score: Pick<SecurityScoreView, CategoryKey> & {
    categoryCoverage?: Record<string, string> | null;
  },
  categories: readonly { readonly key: CategoryKey; readonly label: string }[],
): ScoreCategoryRow[] {
  return categories.map(({ key, label }) => {
    const value = score[key];
    const notApplicable = score.categoryCoverage?.[CATEGORY_ID[key]] === "NOT_APPLICABLE";
    return {
      key,
      label,
      value,
      notApplicable,
      display: notApplicable
        ? NOT_APPLICABLE_LABEL
        : value === null
          ? NOT_SCORED_LABEL
          : formatScore(value),
    };
  });
}

/** "Fair" for a stored band; null when the snapshot has none. */
export function classificationLabel(classification: string | null | undefined): string | null {
  if (!classification) return null;
  return (CLASSIFICATION_LABELS as Record<string, string>)[classification] ?? null;
}

/** "6 of 7 categories assessed · 1 not applicable", or null for older snapshots. */
export function coverageSummary(coverage: Record<string, string> | null | undefined) {
  if (!coverage) return null;
  const values = Object.values(coverage);
  const assessed = values.filter((v) => v === "ASSESSED").length;
  const notApplicable = values.filter((v) => v === "NOT_APPLICABLE").length;
  return `${assessed} of ${values.length} categories assessed${notApplicable ? ` · ${notApplicable} not applicable` : ""}`;
}

/** 0..100 bar width; no bar at all for null. */
export function scoreBarWidth(value: number | null): string | null {
  return value === null ? null : `${Math.min(100, Math.max(0, value))}%`;
}
