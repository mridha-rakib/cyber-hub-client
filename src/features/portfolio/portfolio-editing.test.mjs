// Wave 7X unit tests for the pure Portfolio editing helpers.
// Run with Node's built-in runner (no extra dependency):
//   node --test src/features/portfolio/portfolio-editing.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildPatch,
  findInvalidField,
  nextSortOrder,
  parseList,
  planMove,
  sortForDisplay,
  toDraft,
} from "./portfolio-editing.ts";

const id = (item) => item.id;
const ids = (items) => items.map(id);

/** Applies planned updates the way a reload would: persisted sortOrder, then display sort. */
function applyAndReload(items, updates, tieBreak) {
  const byId = new Map(updates.map((u) => [u.id, u.sortOrder]));
  const persisted = items.map((item) => ({
    ...item,
    sortOrder: byId.get(item.id) ?? item.sortOrder,
  }));
  return sortForDisplay(persisted, id, tieBreak);
}

const PROJECT_FIELDS = [
  { key: "title", kind: "required-text" },
  { key: "description", kind: "optional-text" },
  { key: "links", kind: "list" },
  { key: "skills", kind: "list" },
];

const project = {
  id: "p1",
  portfolioId: "pf",
  title: "Recon toolkit",
  description: null,
  links: ["https://example.test/a", "https://example.test/b"],
  skills: ["nmap", "python"],
  isPublic: true,
  sortOrder: 4,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("toDraft (existing values initialise the editor)", () => {
  it("loads persisted strings and lists, with null shown as empty", () => {
    assert.deepEqual(toDraft(project, PROJECT_FIELDS), {
      title: "Recon toolkit",
      description: "",
      links: "https://example.test/a\nhttps://example.test/b",
      skills: "nmap\npython",
    });
  });

  it("never includes isPublic, sortOrder or ids", () => {
    const draft = toDraft(project, PROJECT_FIELDS);
    for (const key of ["isPublic", "sortOrder", "id", "portfolioId"]) {
      assert.equal(key in draft, false);
    }
  });
});

describe("buildPatch (only intended changes are sent)", () => {
  it("returns an empty patch when nothing changed", () => {
    assert.deepEqual(buildPatch(project, toDraft(project, PROJECT_FIELDS), PROJECT_FIELDS), {});
  });

  it("sends only the edited field and keeps links and skills out of an unrelated edit", () => {
    const draft = { ...toDraft(project, PROJECT_FIELDS), title: "  Recon toolkit v2 " };
    assert.deepEqual(buildPatch(project, draft, PROJECT_FIELDS), { title: "Recon toolkit v2" });
  });

  it("never includes isPublic or sortOrder, so consent and order are preserved", () => {
    const draft = { ...toDraft(project, PROJECT_FIELDS), title: "New", description: "Text" };
    const patch = buildPatch(project, draft, PROJECT_FIELDS);
    assert.equal("isPublic" in patch, false);
    assert.equal("sortOrder" in patch, false);
    assert.deepEqual(patch, { title: "New", description: "Text" });
  });

  it("treats a null optional field and an empty input as unchanged", () => {
    const draft = { ...toDraft(project, PROJECT_FIELDS), description: "   " };
    assert.deepEqual(buildPatch(project, draft, PROJECT_FIELDS), {});
  });

  it("sends an explicitly cleared optional field as an empty string", () => {
    const withDescription = { ...project, description: "Old" };
    const draft = { ...toDraft(withDescription, PROJECT_FIELDS), description: "" };
    assert.deepEqual(buildPatch(withDescription, draft, PROJECT_FIELDS), { description: "" });
  });

  it("sends a changed list, trimmed and without blank lines", () => {
    const draft = { ...toDraft(project, PROJECT_FIELDS), skills: " nmap \n\n burp \r\n" };
    assert.deepEqual(buildPatch(project, draft, PROJECT_FIELDS), { skills: ["nmap", "burp"] });
  });

  it("sends [] when every list entry is removed", () => {
    const draft = { ...toDraft(project, PROJECT_FIELDS), links: "\n" };
    assert.deepEqual(buildPatch(project, draft, PROJECT_FIELDS), { links: [] });
  });

  it("detects a reordered list as a change", () => {
    const draft = { ...toDraft(project, PROJECT_FIELDS), skills: "python\nnmap" };
    assert.deepEqual(buildPatch(project, draft, PROJECT_FIELDS), { skills: ["python", "nmap"] });
  });
});

describe("findInvalidField (invalid input is rejected)", () => {
  it("rejects a blank required field", () => {
    const draft = { ...toDraft(project, PROJECT_FIELDS), title: "   " };
    assert.equal(findInvalidField(draft, PROJECT_FIELDS), "title");
  });

  it("accepts blank optional and list fields", () => {
    const draft = { title: "x", description: "", links: "", skills: "" };
    assert.equal(findInvalidField(draft, PROJECT_FIELDS), null);
  });
});

describe("parseList", () => {
  it("splits on newlines and drops blanks", () => {
    assert.deepEqual(parseList("a\n  b  \r\n\n"), ["a", "b"]);
    assert.deepEqual(parseList(""), []);
  });
});

describe("sortForDisplay (stable order with equal sortOrder)", () => {
  it("orders by sortOrder, then tie-break key, then id", () => {
    const items = [
      { id: "c", sortOrder: 0, createdAt: "2026-01-03" },
      { id: "b", sortOrder: 0, createdAt: "2026-01-01" },
      { id: "a", sortOrder: 0, createdAt: "2026-01-01" },
      { id: "z", sortOrder: -1, createdAt: "2026-01-09" },
    ];
    const once = sortForDisplay(items, id, (i) => i.createdAt);
    assert.deepEqual(ids(once), ["z", "a", "b", "c"]);
    // Same result regardless of the order the server returned ties in.
    assert.deepEqual(ids(sortForDisplay([...items].reverse(), id, (i) => i.createdAt)), ids(once));
  });

  it("falls back to id when there is no tie-break key", () => {
    const items = [
      { id: "b", sortOrder: 1 },
      { id: "a", sortOrder: 1 },
    ];
    assert.deepEqual(ids(sortForDisplay(items, id)), ["a", "b"]);
  });

  it("does not mutate the input", () => {
    const items = [
      { id: "b", sortOrder: 2 },
      { id: "a", sortOrder: 1 },
    ];
    sortForDisplay(items, id);
    assert.deepEqual(ids(items), ["b", "a"]);
  });
});

describe("planMove (reordering)", () => {
  const ordered = [
    { id: "a", sortOrder: 0, isPublic: true },
    { id: "b", sortOrder: 1, isPublic: false },
    { id: "c", sortOrder: 2, isPublic: true },
  ];

  it("moves an item up by updating only the two swapped items", () => {
    assert.deepEqual(planMove(ordered, 2, -1, id), [
      { id: "c", sortOrder: 1 },
      { id: "b", sortOrder: 2 },
    ]);
  });

  it("moves an item down", () => {
    assert.deepEqual(planMove(ordered, 0, 1, id), [
      { id: "b", sortOrder: 0 },
      { id: "a", sortOrder: 1 },
    ]);
  });

  it("respects the boundaries", () => {
    assert.equal(planMove(ordered, 0, -1, id), null);
    assert.equal(planMove(ordered, 2, 1, id), null);
    assert.equal(planMove(ordered, 5, -1, id), null);
    assert.equal(planMove(ordered, -1, 1, id), null);
    assert.equal(planMove([], 0, 1, id), null);
  });

  it("only ever plans sortOrder, never consent or content", () => {
    for (const update of planMove(ordered, 1, 1, id)) {
      assert.deepEqual(Object.keys(update).sort(), ["id", "sortOrder"]);
    }
  });

  it("normalises tied sortOrders so the new order survives a reload", () => {
    const tied = sortForDisplay(
      [
        { id: "x", sortOrder: 0, createdAt: "2026-01-01" },
        { id: "y", sortOrder: 0, createdAt: "2026-01-02" },
        { id: "z", sortOrder: 0, createdAt: "2026-01-03" },
      ],
      id,
      (i) => i.createdAt,
    );
    const updates = planMove(tied, 2, -1, id);
    const reloaded = applyAndReload(tied, updates, (i) => i.createdAt);
    assert.deepEqual(ids(reloaded), ["x", "z", "y"]);
    assert.deepEqual(
      reloaded.map((i) => i.sortOrder),
      [0, 1, 2],
    );
    // Without the tie-break the reloaded order is still unambiguous.
    assert.deepEqual(ids(sortForDisplay(reloaded.toReversed(), id)), ["x", "z", "y"]);
  });

  it("normalises negative and gapped sortOrders", () => {
    const ordered2 = [
      { id: "a", sortOrder: -5 },
      { id: "b", sortOrder: 10 },
      { id: "c", sortOrder: 40 },
    ];
    const updates = planMove(ordered2, 1, 1, id);
    assert.deepEqual(ids(applyAndReload(ordered2, updates)), ["a", "c", "b"]);
  });

  it("keeps item identity: every item is still present exactly once", () => {
    const updates = planMove(ordered, 1, -1, id);
    const reloaded = applyAndReload(ordered, updates);
    assert.deepEqual([...ids(reloaded)].sort(), ["a", "b", "c"]);
    assert.deepEqual(
      reloaded.map((i) => i.isPublic),
      [false, true, true],
    );
  });
});

describe("certificate display ordering (API-PORT-023 compatibility)", () => {
  const certificateId = (c) => c.certificateId;
  const linked = [
    { certificateId: "cert-2", sortOrder: 0, isPublic: true, addedAt: "2026-02-02" },
    { certificateId: "cert-1", sortOrder: 0, isPublic: false, addedAt: "2026-02-01" },
  ];

  it("orders tied certificates by when they were added", () => {
    assert.deepEqual(sortForDisplay(linked, certificateId, (c) => c.addedAt).map(certificateId), [
      "cert-1",
      "cert-2",
    ]);
  });

  it("plans updates keyed by certificateId carrying only sortOrder", () => {
    const ordered = sortForDisplay(linked, certificateId, (c) => c.addedAt);
    const updates = planMove(ordered, 1, -1, certificateId);
    // cert-2 already holds sortOrder 0, so only cert-1 needs saving.
    assert.deepEqual(updates, [{ id: "cert-1", sortOrder: 1 }]);
    const reloaded = sortForDisplay(
      ordered.map((c) => ({ ...c, sortOrder: c.certificateId === "cert-1" ? 1 : c.sortOrder })),
      certificateId,
    );
    assert.deepEqual(reloaded.map(certificateId), ["cert-2", "cert-1"]);
    assert.deepEqual(
      reloaded.map((c) => c.isPublic),
      [true, false],
    );
  });
});

describe("nextSortOrder (new items go to the end)", () => {
  it("is 0 for an empty list and max+1 otherwise", () => {
    assert.equal(nextSortOrder([]), 0);
    assert.equal(nextSortOrder([{ sortOrder: 3 }, { sortOrder: -1 }, { sortOrder: 7 }]), 8);
  });
});

describe("Wave 8H URL validation and safe rendering", async () => {
  const { fieldError, findInvalidField, isSafeHttpUrl, safeHref, URL_FIELD_MESSAGE } = await import(
    "./portfolio-editing.ts"
  );

  it("accepts http(s) URLs with a host and rejects executable or credentialed ones", () => {
    for (const ok of ["https://github.com/a/b", "http://example.org/x?y=1"]) {
      assert.equal(isSafeHttpUrl(ok), true, ok);
    }
    for (const bad of [
      "javascript:alert(1)",
      "data:text/html,x",
      "vbscript:x",
      "file:///etc/passwd",
      "example.org",
      "https://u:p@example.org",
      `https://example.org/${"a".repeat(2048)}`,
    ]) {
      assert.equal(isSafeHttpUrl(bad), false, bad);
    }
  });

  it("renders unsafe stored values as text, never as an href", () => {
    assert.equal(safeHref(" https://example.org/a "), "https://example.org/a");
    assert.equal(safeHref("javascript:alert(1)"), null);
    assert.equal(safeHref(""), null);
    assert.equal(safeHref(null), null);
  });

  it("reports URL errors for single and list fields; empty optional URL is allowed", () => {
    const fields = [
      { key: "url", kind: "required-text", label: "URL", format: "url" },
      { key: "links", kind: "list", label: "Project links", format: "url" },
      { key: "credentialUrl", kind: "optional-text", label: "Credential URL", format: "url" },
    ];
    assert.equal(fieldError({ url: "" }, fields[0]), "URL is required.");
    assert.equal(fieldError({ url: "javascript:x" }, fields[0]), URL_FIELD_MESSAGE);
    assert.equal(
      fieldError({ links: "https://a.example\nnot a url" }, fields[1]),
      URL_FIELD_MESSAGE,
    );
    assert.equal(fieldError({ links: "https://a.example\n\n" }, fields[1]), null);
    assert.equal(fieldError({ credentialUrl: "" }, fields[2]), null);
    assert.equal(
      findInvalidField({ url: "https://ok.example", links: "", credentialUrl: "ftp://x" }, fields),
      "credentialUrl",
    );
  });
});
