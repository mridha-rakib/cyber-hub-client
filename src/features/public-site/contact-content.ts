/**
 * Wave 8G UI-PUB-023 Contact routes (pure; runs under `node --test`).
 *
 * No contact-submission API, CRM or approved contact address exists
 * (UI-PUB-023 note: "A contact-submission form or CRM integration is not
 * specified and is not invented"). The Contact page therefore sends each
 * purpose to the existing flow that actually handles it, and states plainly
 * that no direct channel has been published. Links depend on the session
 * only to pick the right existing route; the backend authorises each one.
 */

export type ContactRole =
  | "ROLE_LEARNER"
  | "ROLE_BUSINESS"
  | "ROLE_MENTOR"
  | "ROLE_CONSULTANT"
  | "ROLE_ADMIN";

export interface ContactLink {
  label: string;
  href: string;
}

export interface ContactPurpose {
  id: "general" | "learner" | "business" | "account" | "privacy";
  title: string;
  description: string;
  links: ContactLink[];
}

/**
 * Communication channel status. Set to a value only once the Owner approves
 * a real, monitored channel; there is deliberately no placeholder address.
 */
export const DIRECT_CONTACT_CHANNEL: { email: string | null; form: false } = {
  email: null,
  form: false,
};

export function contactPurposes(role: ContactRole | null): ContactPurpose[] {
  const signedIn = role !== null;
  return [
    {
      id: "general",
      title: "General questions",
      description:
        "Most questions about how ByteMedic works are answered in the FAQ and on the About page.",
      links: [
        { label: "Read the FAQ", href: "/faq" },
        { label: "About ByteMedic", href: "/about" },
      ],
    },
    {
      id: "learner",
      title: "Learner support",
      description:
        role === "ROLE_LEARNER"
          ? "Your applications, programmes, submissions and certificates are all in your dashboard. Feedback on a task comes from its reviewer on the submission itself."
          : "Learners follow their applications, programmes, task reviews and certificates from their dashboard after signing in.",
      links:
        role === "ROLE_LEARNER"
          ? [
              { label: "My applications", href: "/dashboard/internships/applications" },
              { label: "My programmes", href: "/dashboard/internships/programmes" },
              { label: "My certificates", href: "/dashboard/certificates" },
            ]
          : [
              { label: "Browse internships", href: "/internships" },
              ...(signedIn
                ? []
                : [{ label: "Create a learner account", href: "/register/learner" }]),
            ],
    },
    {
      id: "business",
      title: "Business consulting",
      description:
        role === "ROLE_BUSINESS"
          ? "Submit a consulting request from your Business workspace. You can follow its progress, and the assigned consultant's updates, there."
          : "Businesses ask for cybersecurity help by submitting a consulting request from a Business account. This is the supported way to start a conversation about services.",
      links:
        role === "ROLE_BUSINESS"
          ? [
              { label: "New consulting request", href: "/business/consulting/new" },
              { label: "My consulting requests", href: "/business/consulting" },
            ]
          : [
              { label: "Consulting", href: "/consulting" },
              { label: "Services", href: "/services" },
            ],
    },
    {
      id: "account",
      title: "Account assistance",
      description: signedIn
        ? "Update your profile from your account settings. If you have forgotten your password, you can reset it from the sign-in page."
        : "Reset a forgotten password or request a new email verification link yourself. Neither page reveals whether an email address is registered.",
      links: signedIn
        ? [{ label: "Account settings", href: "/account/profile" }]
        : [
            { label: "Reset your password", href: "/forgot-password" },
            { label: "Verify your email", href: "/verify-email" },
            { label: "Sign in", href: "/login" },
          ],
    },
    {
      id: "privacy",
      title: "Security and privacy",
      description:
        role === "ROLE_LEARNER"
          ? "You can send an account deletion request from your account settings. It is recorded and handled under the data retention policy; it does not delete your account immediately."
          : "The Trust and Security page explains how accounts and data are protected. Learners can send an account deletion request from their account settings.",
      links:
        role === "ROLE_LEARNER"
          ? [
              { label: "Account deletion request", href: "/account/delete" },
              { label: "Trust and Security", href: "/trust" },
            ]
          : [{ label: "Trust and Security", href: "/trust" }],
    },
  ];
}
