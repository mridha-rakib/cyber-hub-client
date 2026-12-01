"use client";

import { Calculator, Gauge, Info, Lock } from "lucide-react";
import { useId, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  describeSecurityWorkError,
  type SecurityWorkFailure,
} from "@/features/security-work/security-work-errors";
import { FailureAlert } from "@/features/security-work/security-work-ui";
import type { OperationalAudience } from "@/hooks/use-consulting";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useAssessmentScores, useCalculateScore } from "@/hooks/use-security-reports";
import { useFindings } from "@/hooks/use-security-work";
import { isApiError } from "@/lib/errors/api-error";
import { cn } from "@/lib/utils";
import { showNotification } from "@/stores/notification.store";
import type { Assessment } from "@/types/security-work";
import {
  BMSS_VERSION,
  CLASSIFICATION_INFO,
  type CoverageDraft,
  type CoverageStatus,
  checkCoverage,
  coveragePayload,
  describeScoreIssue,
  emptyCoverageDraft,
  MINIMUM_APPLICABLE_WEIGHT,
  SCORE_CATEGORY_IDS,
  SCORE_CATEGORY_INFO,
  type ScoreCategoryId,
  scoreIssuesFrom,
} from "./bmss";

const selectClassName =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30";

const STATUS_OPTIONS: { value: CoverageStatus; label: string }[] = [
  { value: "ASSESSED", label: "Assessed" },
  { value: "NOT_APPLICABLE", label: "Not applicable" },
  { value: "NOT_ASSESSED", label: "Not assessed" },
];

/**
 * API-SCR-001 (Wave 8C, BMSS-1.0). The Consultant or Admin declares the
 * coverage of all seven categories; the server reads the persisted findings
 * and derives every number. Only COMPLETED assessments can be scored. The
 * draft is kept on any failure; nothing is retried automatically.
 *
 * System-verified (server): categories assessed, references present and not
 * placeholders, applicable weight, finding categories. Attested by the
 * actor: that each reference truly records the work.
 */
export function CalculateScorePanel({
  audience,
  assessment,
}: {
  audience: OperationalAudience;
  assessment: Assessment;
}) {
  const ids = useId();
  const mutation = useCalculateScore(audience, assessment.id);
  const latest = useAssessmentScores(audience, assessment.id, { limit: 1 });
  const latestId = flattenCursorPages(latest.data)[0]?.id;
  const findingsQuery = useFindings(audience, assessment.id, { limit: 100 });
  const findings = flattenCursorPages(findingsQuery.data);
  const [draft, setDraft] = useState<CoverageDraft>(emptyCoverageDraft);
  const [attempted, setAttempted] = useState(false);
  const [serverIssues, setServerIssues] = useState<string[]>([]);
  const [failure, setFailure] = useState<SecurityWorkFailure | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  const completed = assessment.status === "COMPLETED";
  const check = checkCoverage(draft, findings);
  const show = attempted;
  const titleOf = (id: string) => findings.find((f) => f.id === id)?.title;

  const update = (id: ScoreCategoryId, patch: Partial<CoverageDraft[ScoreCategoryId]>) =>
    setDraft((current) => ({ ...current, [id]: { ...current[id], ...patch } }));

  const submit = async () => {
    setAttempted(true);
    setFailure(null);
    setServerIssues([]);
    if (!check.ready) return;
    try {
      const score = await mutation.mutateAsync({
        methodologyVersion: BMSS_VERSION,
        coverage: coveragePayload(draft),
      });
      const band = score.classification ? CLASSIFICATION_INFO[score.classification].label : null;
      showNotification({
        type: "success",
        message:
          score.id === latestId
            ? "Nothing changed since the latest snapshot, so it was kept as the current score."
            : `Score calculated: ${score.overallScore} / 100${band ? ` (${band})` : ""}.`,
      });
    } catch (error) {
      if (isApiError(error) && error.code === "SCORE_INPUTS_INSUFFICIENT") {
        const issues = scoreIssuesFrom(error.data).map((issue) =>
          describeScoreIssue(issue, titleOf),
        );
        setServerIssues(
          issues.length ? issues : ["The assessment inputs aren't sufficient for a score."],
        );
        return;
      }
      const next = describeSecurityWorkError(error, {
        subject: "score",
        action: "calculate the score",
        preserved: "Your coverage declarations are still in the form.",
      });
      if (next.kind === "methodology-unavailable") setUnavailable(true);
      else setFailure(next);
    }
  };

  if (!completed) {
    return (
      <p
        className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2.5 text-sm"
        role="status"
      >
        <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>
          A score can be calculated once the assessment is completed. Until then, make sure every
          finding has a score category.
        </span>
      </p>
    );
  }

  return (
    <form
      className="space-y-5"
      aria-label="Calculate security score"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="space-y-1 text-sm">
        <p>
          Methodology <span className="font-mono font-medium">{BMSS_VERSION}</span>
        </p>
        <p className="text-muted-foreground">
          The platform calculates every number from the recorded findings. Declare how each category
          was covered; applicable categories must all be assessed.
        </p>
      </div>

      {unavailable && (
        <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-3.5" role="status">
          <Gauge className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm">
            This methodology version isn&apos;t available, so no score was calculated.
          </p>
        </div>
      )}

      <fieldset className="space-y-4">
        <legend className="text-sm font-medium">Category coverage</legend>
        {SCORE_CATEGORY_IDS.map((id) => {
          const entry = draft[id];
          const error = show ? check.categoryErrors[id] : undefined;
          const base = `${ids}-${id}`;
          return (
            <div key={id} className="space-y-2 rounded-lg border p-3">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor={`${base}-status`}>{SCORE_CATEGORY_INFO[id].label}</Label>
                <span className="text-xs text-muted-foreground">
                  Weight {SCORE_CATEGORY_INFO[id].weight}%
                </span>
              </div>
              <select
                id={`${base}-status`}
                className={selectClassName}
                value={entry.status}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${base}-error` : undefined}
                onChange={(event) => update(id, { status: event.target.value as CoverageStatus })}
                disabled={mutation.isPending}
              >
                <option value="">Choose coverage…</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {entry.status === "ASSESSED" && (
                <div className="space-y-1">
                  <Label htmlFor={`${base}-evidence`} className="text-xs">
                    Evidence or verification reference
                  </Label>
                  <Input
                    id={`${base}-evidence`}
                    value={entry.evidenceReference}
                    maxLength={500}
                    placeholder="e.g. Pentest report PR-114, section 3"
                    onChange={(event) => update(id, { evidenceReference: event.target.value })}
                    disabled={mutation.isPending}
                  />
                </div>
              )}
              {entry.status === "NOT_APPLICABLE" && (
                <div className="space-y-1">
                  <Label htmlFor={`${base}-justification`} className="text-xs">
                    Why this category doesn&apos;t apply
                  </Label>
                  <Textarea
                    id={`${base}-justification`}
                    value={entry.justification}
                    maxLength={1000}
                    className="min-h-16"
                    onChange={(event) => update(id, { justification: event.target.value })}
                    disabled={mutation.isPending}
                  />
                </div>
              )}
              {error && (
                <p id={`${base}-error`} className="text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>
          );
        })}
      </fieldset>

      <p className="text-xs text-muted-foreground">
        Applicable weight: {check.applicableWeight}% (at least {MINIMUM_APPLICABLE_WEIGHT}%
        required).
        {findingsQuery.hasNextPage &&
          " Only the first 100 findings are pre-checked here; the server checks all of them."}
      </p>

      {show && (check.generalErrors.length > 0 || check.findingErrors.length > 0) && (
        <Alert variant="destructive" className="rounded-xl">
          <AlertTitle>Not ready to calculate</AlertTitle>
          <AlertDescription>
            <ul className="list-disc space-y-1 pl-4">
              {[...check.generalErrors, ...check.findingErrors].map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {serverIssues.length > 0 && (
        <Alert variant="destructive" className="rounded-xl" role="alert">
          <AlertTitle>The score couldn&apos;t be calculated</AlertTitle>
          <AlertDescription>
            <ul className="list-disc space-y-1 pl-4">
              {serverIssues.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
            <p className="mt-2">Your coverage declarations are still in the form.</p>
          </AlertDescription>
        </Alert>
      )}
      {failure && <FailureAlert failure={failure} />}

      <Button type="submit" className="w-full" disabled={unavailable || mutation.isPending}>
        <Calculator aria-hidden="true" />
        {mutation.isPending ? "Calculating…" : latestId ? "Recalculate score" : "Calculate score"}
      </Button>
      <p className={cn("flex items-start gap-2 text-xs text-muted-foreground")}>
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Requires a current authorised scope. Recalculating adds a new snapshot; earlier snapshots
        never change. References stay internal and are never shown to the client.
      </p>
    </form>
  );
}
