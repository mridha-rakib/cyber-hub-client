// Wave 8C unit tests for the score presentation helpers.
//   node --test src/features/business-security/score-display.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  classificationLabel,
  coverageSummary,
  formatScore,
  NOT_APPLICABLE_LABEL,
  NOT_SCORED_LABEL,
  SCORE_LIMITATION_TEXT,
  scoreBarWidth,
  scoreCategoryRows,
} from "./score-display.ts";

const CATEGORIES = [
  { key: "websiteSecurityScore", label: "Website security" },
  { key: "networkSecurityScore", label: "Network security" },
  { key: "emailSecurityScore", label: "Email security" },
];

describe("formatScore (D6C-3)", () => {
  it("shows values as received, including a genuine zero", () => {
    assert.equal(formatScore(87.5), "87.5");
    assert.equal(formatScore(94.25), "94.25");
    assert.equal(formatScore(100), "100");
    assert.equal(formatScore(0), "0");
  });
});

describe("scoreCategoryRows", () => {
  it("keeps order, shows Not scored for null and never turns null into 0", () => {
    const rows = scoreCategoryRows(
      { websiteSecurityScore: 80, networkSecurityScore: null, emailSecurityScore: 0 },
      CATEGORIES,
    );
    assert.deepEqual(
      rows.map((r) => [r.label, r.value, r.display]),
      [
        ["Website security", 80, "80"],
        ["Network security", null, NOT_SCORED_LABEL],
        ["Email security", 0, "0"],
      ],
    );
  });
});

describe("scoreBarWidth", () => {
  it("clamps to 0..100 and has no bar for null", () => {
    assert.equal(scoreBarWidth(null), null);
    assert.equal(scoreBarWidth(0), "0%");
    assert.equal(scoreBarWidth(72.5), "72.5%");
    assert.equal(scoreBarWidth(140), "100%");
  });
});

describe("limitation text", () => {
  it("makes no security guarantee or band claim", () => {
    assert.match(SCORE_LIMITATION_TEXT, /not a certification, accreditation or guarantee/);
    assert.doesNotMatch(SCORE_LIMITATION_TEXT, /strong|weak|excellent|compliant/i);
  });
});

describe("Wave 8C band and coverage display", () => {
  it("shows Not applicable from coverage, distinct from Not scored and zero", () => {
    const rows = scoreCategoryRows(
      {
        websiteSecurityScore: 0,
        networkSecurityScore: null,
        emailSecurityScore: null,
        categoryCoverage: { WEBSITE_SECURITY: "ASSESSED", EMAIL_SECURITY: "NOT_APPLICABLE" },
      },
      CATEGORIES,
    );
    assert.deepEqual(
      rows.map((r) => r.display),
      ["0", NOT_SCORED_LABEL, NOT_APPLICABLE_LABEL],
    );
  });

  it("labels stored bands only and never invents one", () => {
    assert.equal(classificationLabel("FAIR"), "Fair");
    assert.equal(classificationLabel(null), null);
    assert.equal(classificationLabel("EXCELLENT"), null);
  });

  it("summarises coverage, or nothing for older snapshots", () => {
    assert.equal(
      coverageSummary({ A: "ASSESSED", B: "ASSESSED", C: "NOT_APPLICABLE" }),
      "2 of 3 categories assessed · 1 not applicable",
    );
    assert.equal(coverageSummary(null), null);
  });
});
