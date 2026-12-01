// Wave 8C BMSS-1.0 client helper tests.
//   node --test src/features/security-score/bmss.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  CLASSIFICATION_INFO,
  categoryValueLabel,
  checkCoverage,
  coveragePayload,
  describeScoreIssue,
  emptyCoverageDraft,
  isMeaningfulText,
  SCORE_CATEGORY_IDS,
  SCORE_CATEGORY_INFO,
} from "./bmss.ts";

const assessedAll = () => {
  const draft = emptyCoverageDraft();
  for (const id of SCORE_CATEGORY_IDS)
    draft[id] = { status: "ASSESSED", evidenceReference: `Workbook tab ${id}`, justification: "" };
  return draft;
};

describe("BMSS-1.0 constants", () => {
  it("has seven categories whose weights total 100 and five ordered bands", () => {
    assert.equal(SCORE_CATEGORY_IDS.length, 7);
    assert.equal(
      SCORE_CATEGORY_IDS.reduce((sum, id) => sum + SCORE_CATEGORY_INFO[id].weight, 0),
      100,
    );
    assert.deepEqual(Object.keys(CLASSIFICATION_INFO), ["STRONG", "GOOD", "FAIR", "WEAK", "POOR"]);
  });
});

describe("checkCoverage", () => {
  it("is ready only when every applicable category is assessed with evidence", () => {
    assert.equal(checkCoverage(assessedAll(), []).ready, true);
    const blank = checkCoverage(emptyCoverageDraft(), []);
    assert.equal(blank.ready, false);
    assert.equal(Object.keys(blank.categoryErrors).length, 7);
  });

  it("rejects Not Assessed, placeholder evidence and missing N/A justification", () => {
    const draft = assessedAll();
    draft.CLOUD_SECURITY = { status: "NOT_ASSESSED", evidenceReference: "", justification: "" };
    draft.EMAIL_SECURITY.evidenceReference = "n/a";
    draft.BACKUP_RECOVERY = {
      status: "NOT_APPLICABLE",
      evidenceReference: "",
      justification: "none",
    };
    const check = checkCoverage(draft, []);
    assert.deepEqual(Object.keys(check.categoryErrors).sort(), [
      "BACKUP_RECOVERY",
      "CLOUD_SECURITY",
      "EMAIL_SECURITY",
    ]);
  });

  it("requires at least 50 applicable weight", () => {
    const draft = assessedAll();
    for (const id of [
      "AUTHENTICATION_SECURITY",
      "WEBSITE_SECURITY",
      "NETWORK_SECURITY",
      "CLOUD_SECURITY",
    ])
      draft[id] = {
        status: "NOT_APPLICABLE",
        evidenceReference: "",
        justification: "Outside the estate",
      };
    const check = checkCoverage(draft, []);
    assert.equal(check.applicableWeight, 40);
    assert.equal(check.generalErrors.length, 1);
    assert.equal(check.ready, false);
  });

  it("flags uncategorised findings and findings in excluded categories", () => {
    const draft = assessedAll();
    draft.CLOUD_SECURITY = {
      status: "NOT_APPLICABLE",
      evidenceReference: "",
      justification: "No cloud at all",
    };
    const check = checkCoverage(draft, [
      { id: "a", title: "Legacy", scoreCategory: null },
      { id: "b", title: "Bucket", scoreCategory: "CLOUD_SECURITY" },
      { id: "c", title: "Fine", scoreCategory: "EMAIL_SECURITY" },
    ]);
    assert.equal(check.findingErrors.length, 2);
    assert.match(check.findingErrors[0], /Legacy/);
    assert.match(check.findingErrors[1], /Cloud security/);
  });
});

describe("coveragePayload", () => {
  it("sends only the field that belongs to each status, trimmed, and never numbers", () => {
    const draft = emptyCoverageDraft();
    draft.WEBSITE_SECURITY = {
      status: "ASSESSED",
      evidenceReference: "  Pentest PT-1  ",
      justification: "x",
    };
    draft.CLOUD_SECURITY = {
      status: "NOT_APPLICABLE",
      evidenceReference: "y",
      justification: " No cloud use ",
    };
    draft.EMAIL_SECURITY = { status: "NOT_ASSESSED", evidenceReference: "z", justification: "z" };
    assert.deepEqual(coveragePayload(draft), {
      WEBSITE_SECURITY: { status: "ASSESSED", evidenceReference: "Pentest PT-1" },
      CLOUD_SECURITY: { status: "NOT_APPLICABLE", justification: "No cloud use" },
      EMAIL_SECURITY: { status: "NOT_ASSESSED" },
    });
  });
});

describe("describeScoreIssue and display", () => {
  it("explains server issues with category labels and finding titles", () => {
    assert.match(
      describeScoreIssue({ reason: "CATEGORY_NOT_ASSESSED", subject: "CLOUD_SECURITY" }),
      /^Cloud security must be assessed/,
    );
    assert.match(
      describeScoreIssue({ reason: "UNCATEGORISED_FINDING", subject: "f1" }, () => "Open port"),
      /"Open port" has no score category/,
    );
    assert.match(
      describeScoreIssue({ reason: "APPLICABLE_WEIGHT_TOO_LOW", subject: "45" }),
      /only 45%/,
    );
  });

  it("distinguishes Not applicable, Not scored and a real zero", () => {
    const fmt = (v) => String(v);
    assert.equal(categoryValueLabel(null, "NOT_APPLICABLE", fmt), "Not applicable");
    assert.equal(categoryValueLabel(null, undefined, fmt), "Not scored");
    assert.equal(categoryValueLabel(0, "ASSESSED", fmt), "0");
  });

  it("uses the same meaningful-text rule as the server", () => {
    for (const bad of ["", "n/a", "TBD", "12345678", "aaaaaaaa", "Not applicable"])
      assert.equal(isMeaningfulText(bad), false, bad);
    assert.equal(isMeaningfulText("Pentest report PR-2026-114"), true);
  });
});

describe("scoreIssuesFrom", () => {
  it("reads well-formed issues and ignores anything else", async () => {
    const { scoreIssuesFrom } = await import("./bmss.ts");
    const issue = { reason: "CATEGORY_NOT_ASSESSED", subject: "CLOUD_SECURITY" };
    assert.deepEqual(
      scoreIssuesFrom({ error: { details: { issues: [issue, 3, { reason: 1 }] } } }),
      [issue],
    );
    assert.deepEqual(scoreIssuesFrom(null), []);
    assert.deepEqual(scoreIssuesFrom({ error: { details: {} } }), []);
  });
});
