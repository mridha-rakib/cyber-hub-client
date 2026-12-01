// Wave 8D Business Dashboard model tests.
//   node --test src/features/business-dashboard/dashboard-model.test.mjs
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  BUSINESS_DASHBOARD_LINKS,
  BUSINESS_DASHBOARD_ROUTE,
  isNewBusiness,
  NEW_CONSULTING_REQUEST_ROUTE,
  requestProgress,
} from "./dashboard-model.ts";

const APP = join(dirname(fileURLToPath(import.meta.url)), "../../app/(app)");
const routeExists = (href) => existsSync(join(APP, ...href.split("/").filter(Boolean), "page.tsx"));

describe("requestProgress (WF-REQ states, no percentages)", () => {
  it("places each delivery state on the five-step path", () => {
    assert.deepEqual(
      ["SUBMITTED", "UNDER_REVIEW", "ACCEPTED", "IN_PROGRESS"].map((s) => requestProgress(s).label),
      ["Step 1 of 5", "Step 2 of 5", "Step 3 of 5", "Step 4 of 5"],
    );
    assert.match(requestProgress("ACCEPTED").next, /scope you authorise/);
  });

  it("treats COMPLETED and DECLINED as terminal with no next step", () => {
    assert.deepEqual(requestProgress("COMPLETED"), {
      step: 5,
      total: 5,
      label: "Completed",
      next: null,
      terminal: true,
    });
    assert.deepEqual(requestProgress("DECLINED"), {
      step: null,
      total: 5,
      label: "Declined",
      next: null,
      terminal: true,
    });
  });
});

describe("dashboard navigation", () => {
  it("only links to routes that exist in the app", () => {
    for (const href of [
      BUSINESS_DASHBOARD_ROUTE,
      NEW_CONSULTING_REQUEST_ROUTE,
      ...BUSINESS_DASHBOARD_LINKS.map((l) => l.href),
    ])
      assert.equal(routeExists(href), true, href);
  });

  it("has unique, labelled shortcuts", () => {
    const hrefs = BUSINESS_DASHBOARD_LINKS.map((l) => l.href);
    assert.equal(new Set(hrefs).size, hrefs.length);
    for (const link of BUSINESS_DASHBOARD_LINKS) assert.ok(link.label && link.description);
  });
});

describe("isNewBusiness", () => {
  const loadedEmpty = {
    requests: { loaded: true, count: 0 },
    security: { loaded: true, hasScore: false, assessmentCount: 0 },
  };

  it("is true only when every source loaded and is genuinely empty", () => {
    assert.equal(isNewBusiness(loadedEmpty), true);
    assert.equal(isNewBusiness({ ...loadedEmpty, requests: { loaded: true, count: 1 } }), false);
    assert.equal(
      isNewBusiness({
        ...loadedEmpty,
        security: { loaded: true, hasScore: true, assessmentCount: 0 },
      }),
      false,
    );
  });

  it("never treats a loading or failed source as empty", () => {
    assert.equal(isNewBusiness({ ...loadedEmpty, requests: { loaded: false, count: 0 } }), false);
    assert.equal(
      isNewBusiness({
        ...loadedEmpty,
        security: { loaded: false, hasScore: false, assessmentCount: 0 },
      }),
      false,
    );
  });
});
