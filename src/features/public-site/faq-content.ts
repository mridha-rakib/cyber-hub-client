/**
 * Wave 8G UI-PUB-023 FAQ content and search (pure; runs under `node --test`).
 *
 * Owner-authorised editorial answers, written against the implemented
 * workflows. They avoid promising response times, refunds, employment
 * outcomes or functionality that is disabled in production, and keep an
 * account deletion *request* distinct from deletion itself.
 * Answer links use only existing public routes (checked by the tests).
 */

export interface FaqLink {
  label: string;
  href: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string[];
  links?: FaqLink[];
}

export interface FaqSection {
  id: string;
  title: string;
  items: FaqItem[];
}

export const FAQ_SECTIONS: FaqSection[] = [
  {
    id: "accounts",
    title: "Accounts and registration",
    items: [
      {
        id: "account-types",
        question: "What kinds of account are there?",
        answer: [
          "Learners register to study, apply for internships, earn certificates and build a portfolio. Businesses register to publish opportunities and career listings, find talent and request cybersecurity services.",
          "Mentor, Consultant and Admin accounts are set up by the ByteMedic team. They cannot be chosen at registration.",
        ],
        links: [
          { label: "Register as a learner", href: "/register/learner" },
          { label: "Register a business", href: "/register/business" },
        ],
      },
      {
        id: "verify-email",
        question: "Why do I need to verify my email address?",
        answer: [
          "After registering, you receive a verification link by email. Verifying confirms that the address belongs to you, so account messages such as password resets reach the right person.",
        ],
      },
      {
        id: "forgot-password",
        question: "I have forgotten my password. What should I do?",
        answer: [
          "Use the password reset page. If an account exists for your email address, a reset link is sent to it. The page does not reveal whether an address is registered.",
        ],
        links: [{ label: "Reset your password", href: "/forgot-password" }],
      },
    ],
  },
  {
    id: "learning",
    title: "Learning resources",
    items: [
      {
        id: "resources",
        question: "Do I need an account to use the learning resources?",
        answer: [
          "No. Published resources and course deals can be browsed without signing in. Signed-in learners can also bookmark resources to find them again later.",
        ],
        links: [
          { label: "Browse resources", href: "/resources" },
          { label: "Course deals", href: "/courses" },
        ],
      },
    ],
  },
  {
    id: "internships",
    title: "Internships and applications",
    items: [
      {
        id: "apply",
        question: "How do I apply for an internship?",
        answer: [
          "Open an internship programme from the internships page and apply while signed in with a learner account. You can follow the status of each application from your dashboard.",
          "Applications are reviewed by the ByteMedic team and are either accepted or rejected. An accepted application enrols you in the programme.",
        ],
        links: [{ label: "Browse internships", href: "/internships" }],
      },
      {
        id: "internship-employment",
        question: "Does completing an internship lead to a job?",
        answer: [
          "ByteMedic internships give you practical, reviewed experience and, on completion, a verifiable certificate. They do not guarantee employment or an interview with any employer.",
        ],
      },
    ],
  },
  {
    id: "submissions",
    title: "Task submissions and reviews",
    items: [
      {
        id: "submit-task",
        question: "How are internship tasks reviewed?",
        answer: [
          "Tasks are assigned to you within your programme. You submit your work with a written description of your evidence, and a reviewer (a mentor or the ByteMedic team) checks it.",
          "The reviewer either approves the submission or asks for a revision. If a revision is requested, you resubmit and the new version is reviewed. Earlier versions are kept in the submission's history.",
        ],
      },
      {
        id: "evidence-files",
        question: "Can I attach files to a submission?",
        answer: [
          "Evidence files are stored privately and can only be opened by you and the people reviewing your work. Uploading evidence files is not yet enabled in production, so for now describe your evidence in the submission text.",
        ],
      },
    ],
  },
  {
    id: "certificates",
    title: "Certificates and verification",
    items: [
      {
        id: "certificate-issue",
        question: "How do I get a certificate?",
        answer: [
          "When you meet a programme's completion requirements, the ByteMedic team can issue a certificate for it. Issued certificates appear in your dashboard. PDF copies can be downloaded where certificate downloads are enabled; they are not yet enabled in production.",
        ],
      },
      {
        id: "certificate-verify",
        question: "How can an employer check that a certificate is genuine?",
        answer: [
          "Every certificate has a verification reference. Anyone can enter it on the verification page to see whether the certificate is currently valid or has been revoked.",
          "The verification page is the authoritative check. A PDF copy on its own does not prove that a certificate is still valid.",
        ],
        links: [{ label: "Verify a certificate", href: "/certificates/verify" }],
      },
    ],
  },
  {
    id: "portfolios",
    title: "Professional portfolios",
    items: [
      {
        id: "portfolio-public",
        question: "Who can see my portfolio?",
        answer: [
          "Your portfolio is private until you publish it. Each item, such as a project, skill link, certification, piece of evidence, achievement or ByteMedic certificate, is only shown publicly if you mark it as public.",
          "Once published, your portfolio has its own public web address that you can share. Businesses using ByteMedic can also find published portfolios in the Talent Directory.",
        ],
        links: [{ label: "CV & Interview Centre", href: "/career-tools" }],
      },
    ],
  },
  {
    id: "employers",
    title: "Employers and talent discovery",
    items: [
      {
        id: "employer-tools",
        question: "What can employers do on ByteMedic?",
        answer: [
          "With a Business account, employers can publish opportunities and career listings, browse the Talent Directory of published learner portfolios and request cybersecurity services.",
          "The Talent Directory only shows portfolios that learners have chosen to publish, and only the items they have made public.",
        ],
        links: [{ label: "Employer Portal", href: "/employer-portal" }],
      },
    ],
  },
  {
    id: "consulting",
    title: "Business consulting",
    items: [
      {
        id: "consulting-request",
        question: "How do I request cybersecurity help for my business?",
        answer: [
          "Register or sign in with a Business account and submit a consulting request describing what you need. The request is reviewed and, if accepted, a consultant is assigned to it.",
          "Prices on the pricing page have not been published yet, so the scope and terms of any work are agreed with you before it starts.",
        ],
        links: [
          { label: "Request a consultation", href: "/consulting" },
          { label: "How it works", href: "/how-it-works" },
        ],
      },
      {
        id: "authorisation",
        question: "Will anyone test my systems without my permission?",
        answer: [
          "No technical work begins until your organisation explicitly authorises its scope on ByteMedic. Work is limited to the scope you authorise.",
        ],
      },
    ],
  },
  {
    id: "security-score",
    title: "Security assessments and BMSS-1.0",
    items: [
      {
        id: "bmss",
        question: "What is the ByteMedic Security Score?",
        answer: [
          "The ByteMedic Security Score (methodology BMSS-1.0) is a 0–100 indicator calculated from the findings of a completed, authorised assessment across seven weighted categories. Every score records the methodology version and the date it was calculated.",
          "It describes what the assessment found within its scope at that time. It is not a certification, an official NIST or CIS rating, or a guarantee that an organisation is secure.",
        ],
        links: [{ label: "How the score works", href: "/security-score" }],
      },
    ],
  },
  {
    id: "reports",
    title: "Security reports",
    items: [
      {
        id: "report-access",
        question: "Who can see a security report?",
        answer: [
          "Reports are prepared and reviewed before release. A Business account only sees reports that have been released to its own organisation. Draft reports are never shown to the business. PDF downloads of released reports are not yet enabled in production.",
          "If a report is replaced by a newer version, the earlier one is marked as superseded.",
        ],
      },
    ],
  },
  {
    id: "donations",
    title: "Donations and payments",
    items: [
      {
        id: "donations-live",
        question: "Can I make a donation?",
        answer: [
          "The donation flow currently runs only in a test configuration. Live payments are not enabled, so no real card payments are taken through ByteMedic at present.",
          "When enabled, donations are one-time payments in US dollars, processed by Stripe on its own checkout page. ByteMedic does not see or store card details. Recurring donations are not offered.",
        ],
        links: [{ label: "Donate page", href: "/donate" }],
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy and account settings",
    items: [
      {
        id: "profile",
        question: "How do I update my details?",
        answer: [
          "Signed-in users can update their profile from the account area of their workspace. Business accounts can also update their organisation's details.",
        ],
      },
      {
        id: "deletion",
        question: "Can I delete my account?",
        answer: [
          "Learners can send an account deletion request from their account settings. Sending a request does not delete the account straight away: the request is recorded and your account keeps working until it is handled under ByteMedic's data retention policy, which has not been finalised yet.",
          "Deletion requests for other account types are not available yet.",
        ],
      },
      {
        id: "privacy-policy",
        question: "Where is the Privacy Policy?",
        answer: [
          "The Privacy Policy, Terms and Conditions and Cookie Policy are being prepared and have not been published yet. The Trust and Security page explains how the platform protects accounts and data today.",
        ],
        links: [{ label: "Trust and Security", href: "/trust" }],
      },
    ],
  },
];

function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Filters the FAQ by a free-text query: every word must appear in the
 * question or the answer (case-insensitive). Empty sections are dropped; an
 * empty query returns everything.
 */
export function filterFaq(sections: FaqSection[], query: string): FaqSection[] {
  const words = normalise(query).split(" ").filter(Boolean);
  if (words.length === 0) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        const haystack = normalise(`${item.question} ${item.answer.join(" ")}`);
        return words.every((word) => haystack.includes(word));
      }),
    }))
    .filter((section) => section.items.length > 0);
}

export function countFaqItems(sections: FaqSection[]): number {
  return sections.reduce((sum, section) => sum + section.items.length, 0);
}
