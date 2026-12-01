// Wave 8F Admin analytics client model tests.
//   node --test src/features/admin-analytics/analytics-model.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  barScale,
  bucketLabel,
  bucketOptions,
  customPeriod,
  describePeriod,
  distribution,
  formatCount,
  humanize,
  presetPeriod,
} from "./analytics-model.ts";

const NOW = new Date("2026-11-28T15:00:00.000Z");

describe("analytics periods", () => {
  it("presets end today inclusive (exclusive to = tomorrow UTC)", () => {
    assert.deepEqual(presetPeriod("30d", NOW), { from: "2026-10-30", to: "2026-11-29" });
    assert.deepEqual(presetPeriod("7d", NOW), { from: "2026-11-22", to: "2026-11-29" });
  });

  it("converts a custom first/last included day to an exclusive end", () => {
    assert.deepEqual(customPeriod("2026-10-01", "2026-10-31", NOW), {
      query: { from: "2026-10-01", to: "2026-11-01" },
      error: null,
    });
    assert.deepEqual(customPeriod("2026-11-05", "2026-11-05", NOW).query, {
      from: "2026-11-05",
      to: "2026-11-06",
    });
  });

  it("rejects incomplete, reversed, future, too early and too long ranges", () => {
    assert.match(customPeriod("", "2026-11-01", NOW).error, /Choose/);
    assert.match(customPeriod("2026-02-30", "2026-03-01", NOW).error, /Choose/);
    assert.match(customPeriod("2026-11-10", "2026-11-01", NOW).error, /on or after/);
    assert.match(customPeriod("2026-11-01", "2026-11-29", NOW).error, /after today/);
    assert.match(customPeriod("1999-12-31", "2000-01-05", NOW).error, /2000/);
    assert.match(customPeriod("2025-01-01", "2026-01-02", NOW).error, /366/);
    assert.equal(customPeriod("2025-11-28", "2026-11-28", NOW).error, null);
  });

  it("offers daily buckets only up to 92 days", () => {
    assert.deepEqual(bucketOptions({ from: "2026-08-28", to: "2026-11-28" }), [
      "day",
      "week",
      "month",
    ]);
    assert.deepEqual(bucketOptions({ from: "2026-08-27", to: "2026-11-28" }), ["week", "month"]);
  });
});

describe("analytics formatting", () => {
  it("describes the period by its last included day", () => {
    assert.equal(describePeriod("2026-11-01", "2026-12-01"), "1 Nov 2026 – 30 Nov 2026 (UTC)");
  });

  it("labels day, week (clipped) and month buckets in UTC", () => {
    assert.equal(
      bucketLabel("2003-03-04T00:00:00.000Z", "2003-03-05T00:00:00.000Z", "day"),
      "4 Mar",
    );
    assert.equal(
      bucketLabel("2003-03-01T00:00:00.000Z", "2003-03-08T00:00:00.000Z", "week"),
      "1 Mar – 7 Mar",
    );
    assert.equal(
      bucketLabel("2003-03-08T00:00:00.000Z", "2003-03-09T00:00:00.000Z", "week"),
      "8 Mar",
    );
    assert.equal(
      bucketLabel("2003-02-15T00:00:00.000Z", "2003-03-01T00:00:00.000Z", "month"),
      "Feb 2003",
    );
  });

  it("keeps genuine zeros as 0 and scales bars to a rounded maximum", () => {
    assert.deepEqual(barScale([0, 0]), { max: 0, heights: [0, 0] });
    assert.deepEqual(barScale([3, 0, 6]), { max: 10, heights: [30, 0, 60] });
    assert.equal(barScale([120]).max, 200);
    assert.equal(formatCount(0), "0");
    assert.equal(formatCount(12345), "12,345");
  });

  it("humanizes enum keys and keeps the API's order", () => {
    assert.equal(humanize("ROLE_LEARNER"), "Learner");
    assert.equal(humanize("REMEDIATION_IN_PROGRESS"), "Remediation in progress");
    assert.deepEqual(distribution({ ISSUED: 2, REVOKED: 0 }), [
      { key: "ISSUED", label: "Issued", count: 2 },
      { key: "REVOKED", label: "Revoked", count: 0 },
    ]);
  });
});
