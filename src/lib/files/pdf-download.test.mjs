// Wave 8B unit tests for the authenticated PDF download helpers.
// Run with Node's built-in runner (no extra dependency):
//   node --test src/lib/files/pdf-download.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { looksLikePdf, reportDownloadErrorView, safePdfFileName } from "./pdf-download.ts";

describe("looksLikePdf", () => {
  it("accepts the PDF signature only", () => {
    assert.equal(looksLikePdf(new TextEncoder().encode("%PDF-1.7\n")), true);
    assert.equal(looksLikePdf(new TextEncoder().encode('{"success":true}')), false);
    assert.equal(looksLikePdf(new TextEncoder().encode("<!doctype html>")), false);
    assert.equal(looksLikePdf(new Uint8Array([])), false);
  });
});

describe("safePdfFileName", () => {
  const fallback = "bytemedic-security-report-v1.pdf";
  it("keeps a safe server-generated name", () => {
    assert.equal(
      safePdfFileName('attachment; filename="bytemedic-security-report-v2-6f1c2b8e.pdf"', fallback),
      "bytemedic-security-report-v2-6f1c2b8e.pdf",
    );
  });
  it("falls back for missing, path-like or non-PDF names", () => {
    for (const header of [
      undefined,
      null,
      "attachment",
      'attachment; filename="../../report.pdf"',
      'attachment; filename="report.exe"',
      'attachment; filename="a b.pdf"',
    ]) {
      assert.equal(safePdfFileName(header, fallback), fallback);
    }
  });
});

describe("reportDownloadErrorView", () => {
  it("does not offer a retry when it cannot help", () => {
    for (const failure of [
      { status: 409, code: "FILE_POLICY_NOT_CONFIGURED" },
      { status: 404 },
      { status: 403 },
      { status: 401 },
    ]) {
      assert.equal(reportDownloadErrorView(failure).retryable, false, JSON.stringify(failure));
    }
  });
  it("offers a retry for transient failures", () => {
    assert.equal(reportDownloadErrorView({ status: 503 }).retryable, true);
    assert.equal(reportDownloadErrorView({ status: 500 }).retryable, true);
    assert.equal(reportDownloadErrorView({ status: null }).retryable, true);
  });
  it("conceals the reason for a hidden report and never shows storage detail", () => {
    assert.match(reportDownloadErrorView({ status: 404 }).message, /no longer available/);
    for (const status of [404, 409, 503, null]) {
      assert.doesNotMatch(reportDownloadErrorView({ status }).message, /bucket|key|s3|storage/i);
    }
  });
});
