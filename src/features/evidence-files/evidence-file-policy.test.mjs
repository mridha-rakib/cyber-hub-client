// Wave 7Z unit tests for the pure evidence file helpers.
// Run with Node's built-in runner (no extra dependency):
//   node --test src/features/evidence-files/evidence-file-policy.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  canAddAttachment,
  contentTypeLabel,
  evidenceFileProblem,
  formatBytes,
  MAX_EVIDENCE_FILE_BYTES,
  safeDownloadName,
} from "./evidence-file-policy.ts";

describe("evidenceFileProblem", () => {
  it("accepts the four allowed types with matching extensions", () => {
    for (const file of [
      { name: "report.pdf", type: "application/pdf", size: 10 },
      { name: "shot.PNG", type: "image/png", size: 10 },
      { name: "photo.jpg", type: "image/jpeg", size: 10 },
      { name: "photo.jpeg", type: "image/jpeg", size: 10 },
      { name: "notes.txt", type: "text/plain; charset=utf-8", size: 10 },
    ]) {
      assert.equal(evidenceFileProblem(file), null, file.name);
    }
  });

  it("rejects HTML, SVG, scripts, executables and mismatched extensions", () => {
    for (const file of [
      { name: "page.html", type: "text/html", size: 10 },
      { name: "icon.svg", type: "image/svg+xml", size: 10 },
      { name: "run.js", type: "text/javascript", size: 10 },
      { name: "setup.exe", type: "application/x-msdownload", size: 10 },
      { name: "report.pdf.exe", type: "application/pdf", size: 10 },
      { name: "notes.txt", type: "", size: 10 },
      { name: "noextension", type: "application/pdf", size: 10 },
      { name: "x.pdf", type: "constructor", size: 10 },
    ]) {
      assert.match(evidenceFileProblem(file) ?? "", /Only PDF/, file.name);
    }
  });

  it("rejects empty and oversized files", () => {
    assert.match(evidenceFileProblem({ name: "a.pdf", type: "application/pdf", size: 0 }), /empty/);
    assert.match(
      evidenceFileProblem({
        name: "a.pdf",
        type: "application/pdf",
        size: MAX_EVIDENCE_FILE_BYTES + 1,
      }),
      /10 MB/,
    );
    assert.equal(
      evidenceFileProblem({
        name: "a.pdf",
        type: "application/pdf",
        size: MAX_EVIDENCE_FILE_BYTES,
      }),
      null,
    );
  });
});

describe("display helpers", () => {
  it("formats sizes", () => {
    assert.equal(formatBytes(512), "512 B");
    assert.equal(formatBytes(2048), "2.0 KB");
    assert.equal(formatBytes(3 * 1024 * 1024), "3.0 MB");
    assert.equal(formatBytes(-1), "—");
  });

  it("labels content types", () => {
    assert.equal(contentTypeLabel("application/pdf"), "PDF");
    assert.equal(contentTypeLabel("application/x-unknown"), "File");
  });

  it("limits a submission to five attachments", () => {
    assert.equal(canAddAttachment(4), true);
    assert.equal(canAddAttachment(5), false);
  });

  it("keeps download names to a safe character set", () => {
    assert.equal(safeDownloadName("evidence-abc.pdf", "abc"), "evidence-abc.pdf");
    assert.equal(safeDownloadName("../../etc/passwd", "abc"), "evidence-abc");
    assert.equal(safeDownloadName('a"; rm -rf /.pdf', "abc"), "arm-rf.pdf");
    assert.equal(safeDownloadName("", "abc"), "evidence-abc");
  });
});
