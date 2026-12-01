/**
 * Wave 8C BMSS-1.0 client helpers (UX only). The API is authoritative: it
 * reads the persisted findings and derives every number; these helpers only
 * label, pre-validate and explain. They mirror the server rules in
 * api/src/modules/security-score/methodology/score-methodology.ts.
 *
 * Pure module (type-only imports) so it runs under `node --test`.
 */

export const BMSS_VERSION = "BMSS-1.0";

/** The seven Security Score categories, in snapshot order (API identifiers). */
export const SCORE_CATEGORY_IDS = [
  "WEBSITE_SECURITY",
  "NETWORK_SECURITY",
  "EMAIL_SECURITY",
  "AUTHENTICATION_SECURITY",
  "EMPLOYEE_AWARENESS",
  "CLOUD_SECURITY",
  "BACKUP_RECOVERY",
] as const;
export type ScoreCategoryId = (typeof SCORE_CATEGORY_IDS)[number];

export type ScoreViewKey =
  | "websiteSecurityScore"
  | "networkSecurityScore"
  | "emailSecurityScore"
  | "authenticationSecurityScore"
  | "employeeAwarenessScore"
  | "cloudSecurityScore"
  | "backupRecoveryScore";

export const SCORE_CATEGORY_INFO: Record<
  ScoreCategoryId,
  { label: string; weight: number; viewKey: ScoreViewKey }
> = {
  WEBSITE_SECURITY: { label: "Website security", weight: 15, viewKey: "websiteSecurityScore" },
  NETWORK_SECURITY: { label: "Network security", weight: 15, viewKey: "networkSecurityScore" },
  EMAIL_SECURITY: { label: "Email security", weight: 15, viewKey: "emailSecurityScore" },
  AUTHENTICATION_SECURITY: {
    label: "Password & authentication",
    weight: 20,
    viewKey: "authenticationSecurityScore",
  },
  EMPLOYEE_AWARENESS: {
    label: "Employee security awareness",
    weight: 10,
    viewKey: "employeeAwarenessScore",
  },
  CLOUD_SECURITY: { label: "Cloud security", weight: 10, viewKey: "cloudSecurityScore" },
  BACKUP_RECOVERY: { label: "Backup & recovery", weight: 15, viewKey: "backupRecoveryScore" },
};

export const SEVERITY_DEDUCTIONS = { CRITICAL: 40, HIGH: 20, MEDIUM: 8, LOW: 3 } as const;

export const SCORE_CLASSIFICATIONS = ["STRONG", "GOOD", "FAIR", "WEAK", "POOR"] as const;
export type ScoreClassification = (typeof SCORE_CLASSIFICATIONS)[number];
export const CLASSIFICATION_INFO: Record<ScoreClassification, { label: string; range: string }> = {
  STRONG: { label: "Strong", range: "85.00–100.00" },
  GOOD: { label: "Good", range: "70.00–84.99" },
  FAIR: { label: "Fair", range: "50.00–69.99" },
  WEAK: { label: "Weak", range: "30.00–49.99" },
  POOR: { label: "Poor", range: "0.00–29.99" },
};

export const MINIMUM_APPLICABLE_WEIGHT = 50;

export type CoverageStatus = "ASSESSED" | "NOT_APPLICABLE" | "NOT_ASSESSED";
export interface CoverageEntryDraft {
  status: CoverageStatus | "";
  evidenceReference: string;
  justification: string;
}
export type CoverageDraft = Record<ScoreCategoryId, CoverageEntryDraft>;

export function emptyCoverageDraft(): CoverageDraft {
  return Object.fromEntries(
    SCORE_CATEGORY_IDS.map((id) => [id, { status: "", evidenceReference: "", justification: "" }]),
  ) as CoverageDraft;
}

const PLACEHOLDERS = new Set([
  "na",
  "n/a",
  "none",
  "nil",
  "null",
  "tbd",
  "todo",
  "test",
  "testing",
  "pending",
  "unknown",
  "nothing",
  "no evidence",
  "not applicable",
  "see above",
  "same",
  "-",
]);

/** Same rule as the server: >= 8 chars, >= 4 letters, not a placeholder. */
export function isMeaningfulText(value: string | null | undefined): boolean {
  if (typeof value !== "string") return false;
  const text = value.trim().replace(/\s+/g, " ");
  if (text.length < 8) return false;
  if (PLACEHOLDERS.has(text.toLowerCase().replace(/[.!]+$/, ""))) return false;
  if ((text.match(/\p{L}/gu) ?? []).length < 4) return false;
  return new Set(text.replace(/\s/g, "").toLowerCase()).size >= 2;
}

export interface ScoreFindingLike {
  id: string;
  title: string;
  scoreCategory: ScoreCategoryId | null;
}

export interface CoverageCheck {
  /** Per-category message, when that category blocks calculation. */
  categoryErrors: Partial<Record<ScoreCategoryId, string>>;
  /** Messages about findings (uncategorised, or in an excluded category). */
  findingErrors: string[];
  /** A general message (e.g. too little applicable weight). */
  generalErrors: string[];
  applicableWeight: number;
  ready: boolean;
}

/** Pre-checks a coverage draft against the loaded findings (the server re-checks). */
export function checkCoverage(
  draft: CoverageDraft,
  findings: readonly ScoreFindingLike[],
): CoverageCheck {
  const categoryErrors: Partial<Record<ScoreCategoryId, string>> = {};
  let applicableWeight = 0;
  for (const id of SCORE_CATEGORY_IDS) {
    const entry = draft[id];
    if (entry.status !== "NOT_APPLICABLE") applicableWeight += SCORE_CATEGORY_INFO[id].weight;
    if (entry.status === "" || entry.status === "NOT_ASSESSED")
      categoryErrors[id] =
        "Every applicable category must be assessed before a score is calculated.";
    else if (entry.status === "ASSESSED" && !isMeaningfulText(entry.evidenceReference))
      categoryErrors[id] =
        "Enter where this category's assessment is recorded (at least 8 characters).";
    else if (entry.status === "NOT_APPLICABLE" && !isMeaningfulText(entry.justification))
      categoryErrors[id] = "Explain why this category doesn't apply (at least 8 characters).";
  }
  const generalErrors =
    applicableWeight < MINIMUM_APPLICABLE_WEIGHT
      ? [
          `Applicable categories must carry at least ${MINIMUM_APPLICABLE_WEIGHT}% of the weight (currently ${applicableWeight}%).`,
        ]
      : [];
  const findingErrors: string[] = [];
  for (const finding of findings) {
    if (finding.scoreCategory === null)
      findingErrors.push(`"${finding.title}" has no score category.`);
    else if (draft[finding.scoreCategory].status !== "ASSESSED")
      findingErrors.push(
        `"${finding.title}" is in ${SCORE_CATEGORY_INFO[finding.scoreCategory].label}, which must be marked Assessed.`,
      );
  }
  return {
    categoryErrors,
    findingErrors,
    generalErrors,
    applicableWeight,
    ready:
      Object.keys(categoryErrors).length === 0 &&
      findingErrors.length === 0 &&
      generalErrors.length === 0,
  };
}

/** API-SCR-001 `coverage`: only the field that belongs to each status. */
export function coveragePayload(draft: CoverageDraft) {
  const coverage: Partial<
    Record<
      ScoreCategoryId,
      { status: CoverageStatus; evidenceReference?: string; justification?: string }
    >
  > = {};
  for (const id of SCORE_CATEGORY_IDS) {
    const entry = draft[id];
    if (entry.status === "") continue;
    coverage[id] =
      entry.status === "ASSESSED"
        ? { status: "ASSESSED", evidenceReference: entry.evidenceReference.trim() }
        : entry.status === "NOT_APPLICABLE"
          ? { status: "NOT_APPLICABLE", justification: entry.justification.trim() }
          : { status: "NOT_ASSESSED" };
  }
  return coverage;
}

export interface ScoreInputIssue {
  reason: string;
  subject: string;
}

/** Human message for a 422 SCORE_INPUTS_INSUFFICIENT issue. */
export function describeScoreIssue(
  issue: ScoreInputIssue,
  findingTitle: (id: string) => string | undefined = () => undefined,
): string {
  const category = (SCORE_CATEGORY_INFO as Record<string, { label: string }>)[issue.subject]?.label;
  const finding = findingTitle(issue.subject);
  const findingName = finding ? `"${finding}"` : "A finding";
  switch (issue.reason) {
    case "CATEGORY_NOT_ASSESSED":
      return `${category ?? issue.subject} must be assessed, or marked not applicable with a justification.`;
    case "EVIDENCE_REFERENCE_REQUIRED":
      return `${category ?? issue.subject} needs a meaningful evidence or verification reference.`;
    case "NOT_APPLICABLE_JUSTIFICATION_REQUIRED":
      return `${category ?? issue.subject} needs a meaningful not-applicable justification.`;
    case "APPLICABLE_WEIGHT_TOO_LOW":
      return `Applicable categories carry only ${issue.subject}% of the weight; at least ${MINIMUM_APPLICABLE_WEIGHT}% is required.`;
    case "UNCATEGORISED_FINDING":
      return `${findingName} has no score category. Categorise it before the assessment is completed.`;
    case "FINDING_IN_EXCLUDED_CATEGORY":
      return `${findingName} belongs to a category that isn't marked Assessed.`;
    default:
      return "The assessment inputs aren't sufficient for a score.";
  }
}

/**
 * Category value for display: a justified N/A, a missing value ("Not
 * scored", never 0) or the number as received.
 */
export function categoryValueLabel(
  value: number | null,
  coverage: "ASSESSED" | "NOT_APPLICABLE" | undefined,
  format: (value: number) => string,
): string {
  if (coverage === "NOT_APPLICABLE") return "Not applicable";
  if (value === null) return "Not scored";
  return format(value);
}

/** The API-SCR-001 `coverage` object. */
export type CoveragePayload = ReturnType<typeof coveragePayload>;

/** The `issues` of a 422 SCORE_INPUTS_INSUFFICIENT body, defensively parsed. */
export function scoreIssuesFrom(body: unknown): ScoreInputIssue[] {
  const issues = (body as { error?: { details?: { issues?: unknown } } } | null)?.error?.details
    ?.issues;
  if (!Array.isArray(issues)) return [];
  return issues.filter(
    (issue): issue is ScoreInputIssue =>
      typeof issue === "object" &&
      issue !== null &&
      typeof (issue as ScoreInputIssue).reason === "string" &&
      typeof (issue as ScoreInputIssue).subject === "string",
  );
}
