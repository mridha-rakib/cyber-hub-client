/**
 * Wave 8G public page registry (pure; runs under `node --test`).
 *
 * One source of truth for the public informational pages: canonical route,
 * screen ID (UI Screen Inventory v1.5), page title/description and whether
 * the page may be indexed. The sitemap, robots rules and page metadata are
 * all derived from it, so a page that is not approved for publication (the
 * legal policies awaiting Owner/legal approval) can never leak into the
 * sitemap or be marked indexable by accident.
 *
 * No `@/` imports here: the module must load under plain Node for tests.
 */

export interface PublicPageEntry {
  /** Canonical route (UI Screen Inventory v1.5). */
  path: string;
  screenId: string;
  title: string;
  description: string;
  /**
   * Published content that search engines may index and the sitemap lists.
   * False for pages that only show an honest "not yet published" state.
   */
  indexable: boolean;
}

/**
 * Legal policy publication state (UI-PUB-024). A policy becomes "published"
 * only when the Owner approves its legal text; until then the route renders
 * an unavailable state, is `noindex` and is excluded from the sitemap.
 */
export type LegalPolicyStatus = "PENDING_APPROVAL" | "PUBLISHED";

export const LEGAL_POLICY_STATUS: Record<"privacy" | "terms" | "cookies", LegalPolicyStatus> = {
  privacy: "PENDING_APPROVAL",
  terms: "PENDING_APPROVAL",
  cookies: "PENDING_APPROVAL",
};

export const PUBLIC_PAGES: PublicPageEntry[] = [
  {
    path: "/",
    screenId: "UI-PUB-001",
    title: "ByteMedic",
    description:
      "A UK-focused cybersecurity learning, career, talent and business-security platform.",
    indexable: true,
  },
  {
    path: "/resources",
    screenId: "UI-PUB-002",
    title: "Learning Resources",
    description: "Cybersecurity learning resources published on ByteMedic.",
    indexable: true,
  },
  {
    path: "/courses",
    screenId: "UI-PUB-004",
    title: "Course Deals",
    description: "Cybersecurity course offers listed on ByteMedic.",
    indexable: true,
  },
  {
    path: "/careers",
    screenId: "UI-PUB-006",
    title: "Career Listings",
    description: "Cybersecurity career listings published by employers on ByteMedic.",
    indexable: true,
  },
  {
    path: "/internships",
    screenId: "UI-PUB-010",
    title: "Internships",
    description: "Practical cybersecurity internship programmes open on ByteMedic.",
    indexable: true,
  },
  {
    path: "/opportunities",
    screenId: "UI-PUB-008",
    title: "Opportunities",
    description: "Cybersecurity opportunities published on ByteMedic.",
    indexable: true,
  },
  {
    path: "/services",
    screenId: "UI-PUB-012",
    title: "Cybersecurity Services",
    description:
      "The cybersecurity services a small business can request, delivered only within the scope it authorises.",
    indexable: true,
  },
  {
    path: "/security-score",
    screenId: "UI-PUB-013",
    title: "Business Security Score",
    description:
      "How the ByteMedic Security Score (BMSS-1.0) is calculated from a completed, authorised assessment.",
    indexable: true,
  },
  {
    path: "/how-it-works",
    screenId: "UI-PUB-015",
    title: "How It Works",
    description: "The business-security journey on ByteMedic, from request to released report.",
    indexable: true,
  },
  {
    path: "/employer-portal",
    screenId: "UI-PUB-016",
    title: "Employer Portal",
    description: "Tools for employers: opportunities, career listings and talent discovery.",
    indexable: true,
  },
  {
    path: "/consulting",
    screenId: "UI-PUB-017",
    title: "Consulting",
    description: "Request cybersecurity consulting for your organisation.",
    indexable: true,
  },
  {
    path: "/career-tools",
    screenId: "UI-PUB-018",
    title: "CV & Interview Centre",
    description:
      "Practical guidance for UK cybersecurity job applications: CVs, cover letters, technical interviews, STAR answers and LinkedIn.",
    indexable: true,
  },
  {
    path: "/certificates/verify",
    screenId: "UI-PUB-020",
    title: "Verify a Certificate",
    description: "Check the current status of a ByteMedic internship certificate.",
    indexable: true,
  },
  {
    path: "/about",
    screenId: "UI-PUB-023",
    title: "About",
    description:
      "What ByteMedic is for: cybersecurity learning, practical internships, portfolios, talent discovery and business security services.",
    indexable: true,
  },
  {
    path: "/faq",
    screenId: "UI-PUB-023",
    title: "Frequently Asked Questions",
    description:
      "Answers about accounts, learning, internships, certificates, portfolios, employers, consulting, security reports and donations on ByteMedic.",
    indexable: true,
  },
  {
    path: "/contact",
    screenId: "UI-PUB-023",
    title: "Contact",
    description: "Where to go on ByteMedic for account help, learning, consulting and privacy.",
    indexable: true,
  },
  {
    path: "/trust",
    screenId: "UI-PUB-024",
    title: "Trust and Security",
    description:
      "How ByteMedic protects accounts and data: sessions, role-based access, organisation isolation, private evidence and controlled report release.",
    indexable: true,
  },
  {
    path: "/privacy",
    screenId: "UI-PUB-024",
    title: "Privacy Policy",
    description: "The ByteMedic Privacy Policy has not been published yet.",
    indexable: LEGAL_POLICY_STATUS.privacy === "PUBLISHED",
  },
  {
    path: "/terms",
    screenId: "UI-PUB-024",
    title: "Terms and Conditions",
    description: "The ByteMedic Terms and Conditions have not been published yet.",
    indexable: LEGAL_POLICY_STATUS.terms === "PUBLISHED",
  },
  {
    path: "/cookies",
    screenId: "UI-PUB-024",
    title: "Cookie Policy",
    description: "The ByteMedic Cookie Policy has not been published yet.",
    indexable: LEGAL_POLICY_STATUS.cookies === "PUBLISHED",
  },
];

/**
 * Route prefixes that require a session (workspace, account, admin) or carry
 * per-donation state. Never listed in the sitemap and disallowed for crawlers.
 * robots.txt is a crawler hint only — the backend still authorises every call.
 */
export const PRIVATE_ROUTE_PREFIXES = [
  "/dashboard",
  "/account",
  "/admin",
  "/business",
  "/consultant",
  "/mentor",
  "/donations",
] as const;

export function isPrivateRoute(path: string): boolean {
  return PRIVATE_ROUTE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function findPublicPage(path: string): PublicPageEntry {
  const page = PUBLIC_PAGES.find((entry) => entry.path === path);
  if (!page) throw new Error(`Unknown public page: ${path}`);
  return page;
}

/** Normalises an optional configured site URL; null when absent or invalid. */
export function normaliseSiteUrl(value: string | undefined | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin + url.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export interface PublicPageMetadata {
  title: string;
  description: string;
  alternates?: { canonical: string };
  openGraph?: { title: string; description: string; url: string; type: "website" };
  robots?: { index: false; follow: true };
}

/**
 * Metadata for one public page. The canonical URL (and Open Graph URL) are
 * only emitted when a site URL is configured: Next.js rejects relative
 * canonicals without `metadataBase`, and inventing a production domain is
 * not allowed. Unpublished pages are always `noindex`.
 */
export function publicPageMetadata(path: string, siteUrl: string | null): PublicPageMetadata {
  const page = findPublicPage(path);
  const metadata: PublicPageMetadata = { title: page.title, description: page.description };
  if (siteUrl && page.indexable) {
    metadata.alternates = { canonical: page.path };
    metadata.openGraph = {
      title: page.title,
      description: page.description,
      url: page.path,
      type: "website",
    };
  }
  if (!page.indexable) metadata.robots = { index: false, follow: true };
  return metadata;
}

/** Sitemap entries: indexable public pages only, absolute URLs. Empty without a site URL. */
export function sitemapEntries(siteUrl: string | null): { url: string }[] {
  if (!siteUrl) return [];
  return PUBLIC_PAGES.filter((page) => page.indexable && !isPrivateRoute(page.path)).map(
    (page) => ({ url: page.path === "/" ? siteUrl : `${siteUrl}${page.path}` }),
  );
}

/** robots.txt rules: private prefixes and unpublished legal pages are disallowed. */
export function robotsConfig(siteUrl: string | null): {
  rules: { userAgent: string; allow: string; disallow: string[] };
  sitemap?: string;
} {
  const unpublished = PUBLIC_PAGES.filter((page) => !page.indexable).map((page) => page.path);
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...PRIVATE_ROUTE_PREFIXES.map((prefix) => `${prefix}/`), ...unpublished],
    },
    ...(siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
