// Wave 8G public page registry, metadata, sitemap, robots and link tests.
//   node --test src/config/public-pages.test.mjs
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { careerToolsActions } from "../features/public-site/career-guidance.ts";
import { contactPurposes } from "../features/public-site/contact-content.ts";
import { FAQ_SECTIONS } from "../features/public-site/faq-content.ts";
import {
  findPublicPage,
  isPrivateRoute,
  LEGAL_POLICY_STATUS,
  normaliseSiteUrl,
  PUBLIC_PAGES,
  publicPageMetadata,
  robotsConfig,
  sitemapEntries,
} from "./public-pages.ts";

const APP_DIR = new URL("../app/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Static routes with a page.tsx (route groups removed). */
function appRoutes(dir = APP_DIR, segments = []) {
  const routes = new Set();
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      // Optional catch-all ([[...x]]) also matches its parent path; other dynamic segments are skipped.
      if (name.startsWith("[") && !name.startsWith("[[")) continue;
      const next = name.startsWith("(") || name.startsWith("[[") ? segments : [...segments, name];
      for (const route of appRoutes(full, next)) routes.add(route);
    } else if (name === "page.tsx") {
      routes.add(`/${segments.join("/")}`);
    }
  }
  return routes;
}

const ROUTES = appRoutes();
const exists = (href) => ROUTES.has(href.split("#")[0]);
const ROLES = ["ROLE_LEARNER", "ROLE_BUSINESS", "ROLE_MENTOR", "ROLE_CONSULTANT", "ROLE_ADMIN"];
const WAVE_8G = [
  "/career-tools",
  "/about",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/trust",
];

describe("public page registry", () => {
  it("registers the eight Wave 8G pages on their canonical UI-PUB routes", () => {
    const ids = Object.fromEntries(WAVE_8G.map((path) => [path, findPublicPage(path).screenId]));
    assert.deepEqual(ids, {
      "/career-tools": "UI-PUB-018",
      "/about": "UI-PUB-023",
      "/faq": "UI-PUB-023",
      "/contact": "UI-PUB-023",
      "/privacy": "UI-PUB-024",
      "/terms": "UI-PUB-024",
      "/cookies": "UI-PUB-024",
      "/trust": "UI-PUB-024",
    });
  });

  it("has unique paths, every one an existing page, none private", () => {
    const paths = PUBLIC_PAGES.map((page) => page.path);
    assert.equal(new Set(paths).size, paths.length);
    for (const path of paths) {
      assert.ok(exists(path), `${path} has no page.tsx`);
      assert.equal(isPrivateRoute(path), false, path);
    }
  });

  it("keeps legal policies awaiting approval unindexed", () => {
    for (const [key, status] of Object.entries(LEGAL_POLICY_STATUS)) {
      assert.equal(status, "PENDING_APPROVAL");
      assert.equal(findPublicPage(`/${key}`).indexable, false);
    }
  });

  it("throws for an unknown page rather than inventing metadata", () => {
    assert.throws(() => findPublicPage("/careers-hub"), /Unknown public page/);
  });

  it("classifies private routes", () => {
    for (const path of [
      "/dashboard",
      "/admin/analytics",
      "/business/talent",
      "/account/delete",
      "/donations/x/confirmation",
    ]) {
      assert.equal(isPrivateRoute(path), true, path);
    }
    for (const path of ["/", "/about", "/donate", "/businesses"]) {
      assert.equal(isPrivateRoute(path), false, path);
    }
  });
});

describe("metadata, sitemap and robots", () => {
  it("normalises only http(s) site URLs", () => {
    assert.equal(normaliseSiteUrl("https://example.org/"), "https://example.org");
    assert.equal(normaliseSiteUrl("https://example.org/site//"), "https://example.org/site");
    assert.equal(normaliseSiteUrl(undefined), null);
    assert.equal(normaliseSiteUrl("not a url"), null);
    assert.equal(normaliseSiteUrl("ftp://example.org"), null);
  });

  it("emits canonical and Open Graph only with a site URL", () => {
    assert.deepEqual(publicPageMetadata("/about", null), {
      title: "About",
      description: findPublicPage("/about").description,
    });
    const withUrl = publicPageMetadata("/about", "https://example.org");
    assert.deepEqual(withUrl.alternates, { canonical: "/about" });
    assert.equal(withUrl.openGraph?.url, "/about");
    assert.equal(withUrl.robots, undefined);
  });

  it("marks unpublished legal pages noindex without a canonical", () => {
    for (const path of ["/privacy", "/terms", "/cookies"]) {
      const meta = publicPageMetadata(path, "https://example.org");
      assert.deepEqual(meta.robots, { index: false, follow: true });
      assert.equal(meta.alternates, undefined);
      assert.match(meta.description, /not been published/);
    }
  });

  it("lists only indexable public pages in the sitemap, and nothing without a site URL", () => {
    assert.deepEqual(sitemapEntries(null), []);
    const urls = sitemapEntries("https://example.org").map((entry) => entry.url);
    assert.ok(urls.includes("https://example.org"));
    for (const path of ["/career-tools", "/about", "/faq", "/contact", "/trust"]) {
      assert.ok(urls.includes(`https://example.org${path}`), path);
    }
    for (const path of ["/privacy", "/terms", "/cookies", "/dashboard", "/admin", "/donate"]) {
      assert.ok(!urls.includes(`https://example.org${path}`), path);
    }
  });

  it("disallows private prefixes and unpublished pages in robots", () => {
    const robots = robotsConfig(null);
    assert.equal(robots.sitemap, undefined);
    assert.ok(robots.rules.disallow.includes("/admin/"));
    assert.ok(robots.rules.disallow.includes("/account/"));
    assert.ok(robots.rules.disallow.includes("/privacy"));
    assert.ok(!robots.rules.disallow.includes("/about"));
    assert.equal(robotsConfig("https://example.org").sitemap, "https://example.org/sitemap.xml");
  });
});

describe("public links resolve to existing routes", () => {
  it("header and footer navigation", () => {
    const source = readFileSync(new URL("./public-navigation.ts", import.meta.url), "utf8");
    const hrefs = [...source.matchAll(/href: "([^"]+)"/g)].map((match) => match[1]);
    assert.ok(hrefs.length > 20);
    for (const path of WAVE_8G) assert.ok(hrefs.includes(path), `${path} not in navigation`);
    for (const href of hrefs) assert.ok(exists(href), `navigation link ${href} has no page`);
  });

  it("FAQ answer links", () => {
    for (const section of FAQ_SECTIONS) {
      for (const item of section.items) {
        for (const link of item.links ?? []) assert.ok(exists(link.href), link.href);
      }
    }
  });

  it("Career Tools and Contact links for every session state", () => {
    for (const role of [null, ...ROLES]) {
      for (const action of careerToolsActions(role).primary)
        assert.ok(exists(action.href), action.href);
      for (const purpose of contactPurposes(role)) {
        for (const link of purpose.links) assert.ok(exists(link.href), `${role} ${link.href}`);
      }
    }
  });
});
