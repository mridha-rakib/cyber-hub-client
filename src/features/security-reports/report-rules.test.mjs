// Wave 8B unit tests for the report release rules (UX only; the API re-checks).
// Run with Node's built-in runner (no extra dependency):
//   node --test src/features/security-reports/report-rules.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { releaseParentLockReason, reportActionsFor } from "./report-rules.ts";

describe("release action (API-RPT-008)", () => {
  it("is offered to Admin for READY_FOR_RELEASE only", () => {
    assert.equal(reportActionsFor("READY_FOR_RELEASE", "admin").release, true);
    assert.equal(reportActionsFor("READY_FOR_RELEASE", "consultant").release, false);
    for (const status of ["DRAFT", "IN_REVIEW", "RELEASED", "SUPERSEDED"]) {
      assert.equal(reportActionsFor(status, "admin").release, false, status);
    }
  });

  it("is blocked until the parent assessment is COMPLETED", () => {
    assert.equal(releaseParentLockReason("COMPLETED"), null);
    assert.equal(releaseParentLockReason(undefined), null);
    for (const parent of ["PLANNED", "IN_PROGRESS", "CANCELLED"]) {
      assert.match(releaseParentLockReason(parent) ?? "", /must be completed/, parent);
    }
  });
});
