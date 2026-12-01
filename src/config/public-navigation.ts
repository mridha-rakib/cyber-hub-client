import { ROUTES } from "@/constants";

/** Public brand for the marketing/public site (owner decision F8, Wave 7F-A). */
export const PUBLIC_BRAND = "ByteMedic";

/** One-line description derived from the approved SRS product vision. */
export const PUBLIC_BRAND_DESCRIPTION =
  "A UK-focused cybersecurity learning, career, talent and business-security platform.";

export interface PublicNavLink {
  label: string;
  href: string;
}

export interface PublicNavGroup {
  label: string;
  links: PublicNavLink[];
}

export type PublicNavEntry = PublicNavLink | PublicNavGroup;

export function isNavGroup(entry: PublicNavEntry): entry is PublicNavGroup {
  return "links" in entry;
}

/**
 * Public header navigation. Only implemented routes belong here; there are
 * no placeholder or "coming soon" entries.
 */
export const PUBLIC_HEADER_NAV: PublicNavEntry[] = [
  { label: "Home", href: ROUTES.home },
  {
    label: "Learn",
    links: [
      { label: "Resources", href: "/resources" },
      { label: "Course Deals", href: "/courses" },
    ],
  },
  {
    label: "Careers",
    links: [
      { label: "Career listings", href: "/careers" },
      { label: "Internships", href: "/internships" },
      { label: "Opportunities", href: "/opportunities" },
      { label: "CV & Interview Centre", href: "/career-tools" },
    ],
  },
  { label: "Services", href: "/services" },
  { label: "Employer Portal", href: "/employer-portal" },
  { label: "Donate", href: "/donate" },
];

/**
 * Public footer columns (owner decision F1: implemented routes only). Wave 8G
 * adds the ByteMedic and Legal columns. The three legal policy routes exist
 * and show an honest "not yet published" state until their text is approved;
 * they are never presented as effective policies.
 */
export const PUBLIC_FOOTER_NAV: PublicNavGroup[] = [
  {
    label: "Learners",
    links: [
      { label: "Resources", href: "/resources" },
      { label: "Course Deals", href: "/courses" },
      { label: "Career listings", href: "/careers" },
      { label: "Internships", href: "/internships" },
      { label: "Opportunities", href: "/opportunities" },
      { label: "CV & Interview Centre", href: "/career-tools" },
    ],
  },
  {
    label: "Businesses",
    links: [
      { label: "Services", href: "/services" },
      { label: "How It Works", href: "/how-it-works" },
      { label: "Security Score", href: "/security-score" },
      { label: "Pricing", href: "/pricing" },
      { label: "Consulting", href: "/consulting" },
    ],
  },
  {
    label: "Employers",
    links: [
      { label: "Employer Portal", href: "/employer-portal" },
      { label: "Register your business", href: ROUTES.registerBusiness },
      { label: "Sign in", href: ROUTES.login },
    ],
  },
  {
    label: "Certificates",
    links: [{ label: "Verify a certificate", href: "/certificates/verify" }],
  },
  {
    label: "ByteMedic",
    links: [
      { label: "About", href: "/about" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Trust and Security", href: "/trust" },
    ],
  },
  {
    label: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms and Conditions", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
];
