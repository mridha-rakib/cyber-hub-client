// Wave 8A unit tests for the certificate PDF download helpers.
// Run with Node's built-in runner (no extra dependency):
//   node --test src/features/certificates/certificate-pdf.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  certificatePdfAvailability,
  certificatePdfErrorView,
  certificatePdfFileName,
  looksLikePdf,
} from "./certificate-pdf.ts";

describe("certificatePdfAvailability", () => {
  it("offers the PDF only for an issued certificate", () => {
    assert.equal(certificatePdfAvailability("ISSUED"), "AVAILABLE");
    assert.equal(certificatePdfAvailability("REVOKED"), "REVOKED");
    assert.equal(certificatePdfAvailability("ANYTHING_ELSE"), "REVOKED");
  });
});

describe("certificatePdfErrorView", () => {
  it("distinguishes the unconfigured policy from revocation (both 409)", () => {
    const policy = certificatePdfErrorView({ status: 409, code: "FILE_POLICY_NOT_CONFIGURED" });
    assert.match(policy.message, /not available yet/);
    assert.equal(policy.retryable, false);
    const revoked = certificatePdfErrorView({ status: 409, code: "STATE_CONFLICT" });
    assert.match(revoked.message, /revoked/);
    assert.equal(revoked.retryable, false);
  });

  it("lets the learner retry transient failures only", () => {
    assert.equal(certificatePdfErrorView({ status: 503 }).retryable, true);
    assert.equal(certificatePdfErrorView({ status: 500 }).retryable, true);
    assert.equal(certificatePdfErrorView({ status: null }).retryable, true);
    assert.equal(certificatePdfErrorView({ status: 404 }).retryable, false);
    assert.equal(certificatePdfErrorView({ status: 401 }).retryable, false);
    assert.equal(certificatePdfErrorView({ status: 403 }).retryable, false);
  });

  it("never echoes server detail into the message", () => {
    const view = certificatePdfErrorView({ status: 503, message: "bucket certificate-pdf/abc" });
    assert.doesNotMatch(view.message, /bucket|certificate-pdf\//);
  });
});

describe("certificatePdfFileName", () => {
  it("uses a safe server-generated name", () => {
    assert.equal(
      certificatePdfFileName('attachment; filename="bytemedic-certificate-CERT-a_B-1.pdf"', "x"),
      "bytemedic-certificate-CERT-a_B-1.pdf",
    );
  });

  it("falls back for missing or unsafe names", () => {
    assert.equal(certificatePdfFileName(undefined, "CERT-9z"), "bytemedic-certificate-CERT-9z.pdf");
    assert.equal(
      certificatePdfFileName('attachment; filename="../../evil.exe"', "CERT-9z"),
      "bytemedic-certificate-CERT-9z.pdf",
    );
    assert.equal(
      certificatePdfFileName('attachment; filename="a b.pdf"', '"; <x>'),
      "bytemedic-certificate-x.pdf",
    );
    assert.equal(certificatePdfFileName(null, ""), "bytemedic-certificate-document.pdf");
  });
});

describe("looksLikePdf", () => {
  it("accepts the PDF signature and rejects JSON or HTML bodies", () => {
    assert.equal(looksLikePdf(new TextEncoder().encode("%PDF-1.7\n")), true);
    assert.equal(looksLikePdf(new TextEncoder().encode('{"error":{}}')), false);
    assert.equal(looksLikePdf(new TextEncoder().encode("<html>")), false);
    assert.equal(looksLikePdf(new Uint8Array([0x25, 0x50])), false);
  });
});
