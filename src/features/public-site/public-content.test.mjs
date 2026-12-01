// Wave 8G public content helpers: FAQ search, Career Tools CTAs, STAR worksheet, Contact routes.
//   node --test src/features/public-site/public-content.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  CAREER_GUIDANCE,
  careerToolsActions,
  countWords,
  INTERVIEW_QUESTION_BANK,
  starAsText,
  starChecklist,
} from "./career-guidance.ts";
import { contactPurposes, DIRECT_CONTACT_CHANNEL } from "./contact-content.ts";
import { countFaqItems, FAQ_SECTIONS, filterFaq } from "./faq-content.ts";

const ROLES = ["ROLE_LEARNER", "ROLE_BUSINESS", "ROLE_MENTOR", "ROLE_CONSULTANT", "ROLE_ADMIN"];
const allFaqText = FAQ_SECTIONS.flatMap((s) =>
  s.items.flatMap((i) => [i.question, ...i.answer]),
).join(" ");

describe("FAQ", () => {
  it("covers the agreed journeys with unique ids", () => {
    assert.deepEqual(
      FAQ_SECTIONS.map((s) => s.id),
      [
        "accounts",
        "learning",
        "internships",
        "submissions",
        "certificates",
        "portfolios",
        "employers",
        "consulting",
        "security-score",
        "reports",
        "donations",
        "privacy",
      ],
    );
    const ids = FAQ_SECTIONS.flatMap((s) => s.items.map((i) => i.id));
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(FAQ_SECTIONS.every((s) => s.items.length > 0));
  });

  it("returns everything for an empty query", () => {
    assert.equal(filterFaq(FAQ_SECTIONS, "   "), FAQ_SECTIONS);
    assert.equal(countFaqItems(filterFaq(FAQ_SECTIONS, "")), countFaqItems(FAQ_SECTIONS));
  });

  it("matches every word, case-insensitively, across question and answer", () => {
    const result = filterFaq(FAQ_SECTIONS, "  CERTIFICATE   revoked ");
    const ids = result.flatMap((s) => s.items.map((i) => i.id));
    assert.ok(ids.includes("certificate-verify"));
    for (const section of result) assert.ok(section.items.length > 0);
    assert.deepEqual(filterFaq(FAQ_SECTIONS, "zzzz-no-match"), []);
  });

  it("keeps a deletion request distinct from deletion and promises no outcomes", () => {
    const deletion = FAQ_SECTIONS.find((s) => s.id === "privacy").items.find(
      (i) => i.id === "deletion",
    );
    assert.match(deletion.answer.join(" "), /does not delete the account straight away/);
    assert.match(allFaqText, /do not guarantee employment/);
    assert.doesNotMatch(
      allFaqText,
      /refund(s)? (are|is) available|within \d+ (hours|days)|guaranteed/i,
    );
    assert.match(allFaqText, /Live payments are not enabled/);
  });
});

describe("CV & Interview Centre", () => {
  it("provides the five guidance areas and a question bank", () => {
    assert.deepEqual(
      CAREER_GUIDANCE.map((t) => t.id),
      ["cv", "cover-letter", "technical-interview", "star", "linkedin"],
    );
    assert.ok(INTERVIEW_QUESTION_BANK.length >= 5);
    assert.ok(INTERVIEW_QUESTION_BANK.every((g) => g.questions.length >= 3));
  });

  it("does not advertise CV review, AI writing or guaranteed placement", () => {
    const text = JSON.stringify(CAREER_GUIDANCE);
    assert.doesNotMatch(text, /cv review|ai-generated|guaranteed/i);
  });

  it("sends visitors through registration/sign-in and learners to their own records", () => {
    assert.deepEqual(
      careerToolsActions(null).primary.map((a) => a.href),
      ["/register/learner", "/login"],
    );
    assert.deepEqual(
      careerToolsActions("ROLE_LEARNER").primary.map((a) => a.href),
      ["/dashboard/portfolio", "/dashboard/internships/applications", "/dashboard/certificates"],
    );
    assert.equal(careerToolsActions("ROLE_LEARNER").note, null);
    for (const role of ROLES.filter((r) => r !== "ROLE_LEARNER")) {
      const actions = careerToolsActions(role);
      assert.ok(
        actions.primary.every((a) => !a.href.startsWith("/dashboard")),
        role,
      );
      assert.match(actions.note, /Learner accounts/);
    }
  });

  it("checks STAR structure without scoring content", () => {
    assert.equal(countWords("  one two\nthree  "), 3);
    assert.equal(countWords("   "), 0);
    const empty = starChecklist({ situation: "", task: "", action: "", result: "" });
    assert.deepEqual(empty, {
      missing: ["situation", "task", "action", "result"],
      totalWords: 0,
      actionIsLongest: false,
    });
    const draft = {
      situation: "At my internship",
      task: "Fix alerts",
      action: "I triaged and tuned rules carefully",
      result: "",
    };
    assert.deepEqual(starChecklist(draft), {
      missing: ["result"],
      totalWords: 11,
      actionIsLongest: true,
    });
    assert.equal(starAsText(draft).split("\n\n")[2], "Action: I triaged and tuned rules carefully");
  });
});

describe("Contact", () => {
  it("publishes no direct channel and no form until one is approved", () => {
    assert.deepEqual(DIRECT_CONTACT_CHANNEL, { email: null, form: false });
    for (const role of [null, ...ROLES]) {
      for (const purpose of contactPurposes(role)) {
        for (const link of purpose.links) assert.doesNotMatch(link.href, /^(mailto|tel|https?):/);
      }
    }
  });

  it("covers the five purposes for every session state", () => {
    for (const role of [null, ...ROLES]) {
      assert.deepEqual(
        contactPurposes(role).map((p) => p.id),
        ["general", "learner", "business", "account", "privacy"],
      );
    }
  });

  it("routes by session without exposing private routes to visitors", () => {
    const visitorHrefs = contactPurposes(null).flatMap((p) => p.links.map((l) => l.href));
    assert.ok(visitorHrefs.includes("/forgot-password"));
    assert.ok(visitorHrefs.every((h) => !/^\/(dashboard|business|account|admin)/.test(h)));
    const business = contactPurposes("ROLE_BUSINESS").find((p) => p.id === "business");
    assert.deepEqual(
      business.links.map((l) => l.href),
      ["/business/consulting/new", "/business/consulting"],
    );
    const learnerPrivacy = contactPurposes("ROLE_LEARNER").find((p) => p.id === "privacy");
    assert.ok(learnerPrivacy.links.some((l) => l.href === "/account/delete"));
    assert.match(learnerPrivacy.description, /does not delete your account immediately/);
    const mentorPrivacy = contactPurposes("ROLE_MENTOR").find((p) => p.id === "privacy");
    assert.ok(!mentorPrivacy.links.some((l) => l.href === "/account/delete"));
  });
});
