/**
 * Wave 8D UI-BIZ-001 Business Dashboard model (UX only; pure, so it runs
 * under `node --test`). Every value shown on the dashboard comes from an
 * approved API (API-CON-002, API-SCR-003, API-SCR-005, API-RPT-010); this
 * module only maps workflow states to plain language and lists the real
 * Business routes. It computes no totals, risk scores or other derived
 * dashboard values (UI-BIZ-001 / D6C-1).
 */

export const BUSINESS_DASHBOARD_ROUTE = "/business/dashboard";

/** WF-REQ states on the delivery path, in order. DECLINED is a separate terminal state. */
export const REQUEST_PATH = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ACCEPTED",
  "IN_PROGRESS",
  "COMPLETED",
] as const;
export type RequestStatus = (typeof REQUEST_PATH)[number] | "DECLINED";

export interface RequestProgress {
  /** 1-based position on the WF-REQ path; null when declined. */
  step: number | null;
  total: number;
  /** "Step 3 of 5" style label, or the terminal outcome. */
  label: string;
  /** What happens next, or null at a terminal state. */
  next: string | null;
  terminal: boolean;
}

const NEXT_STEP: Record<RequestStatus, string | null> = {
  SUBMITTED: "Next: the consulting team reviews your request.",
  UNDER_REVIEW: "Next: the request is accepted or declined.",
  ACCEPTED: "Next: delivery starts within a scope you authorise.",
  IN_PROGRESS: "Next: delivery is completed and results are prepared.",
  COMPLETED: null,
  DECLINED: null,
};

/** Workflow-state progress (no percentages): the step on the WF-REQ path. */
export function requestProgress(status: RequestStatus): RequestProgress {
  const total = REQUEST_PATH.length;
  if (status === "DECLINED")
    return { step: null, total, label: "Declined", next: null, terminal: true };
  const step = REQUEST_PATH.indexOf(status) + 1;
  return {
    step,
    total,
    label: status === "COMPLETED" ? "Completed" : `Step ${step} of ${total}`,
    next: NEXT_STEP[status],
    terminal: status === "COMPLETED",
  };
}

export interface DashboardLink {
  label: string;
  href: string;
  description: string;
}

/** Shortcuts to existing Business modules (UI-BIZ-001 "Actions"). Every href is a real route. */
export const BUSINESS_DASHBOARD_LINKS: readonly DashboardLink[] = [
  {
    label: "Consulting requests",
    href: "/business/consulting",
    description: "Track and manage your requests.",
  },
  {
    label: "Security overview",
    href: "/business/security",
    description: "Current score, open risks and recommended actions.",
  },
  {
    label: "Assessments",
    href: "/business/security/assessments",
    description: "Assessments carried out for your organisation.",
  },
  {
    label: "Findings",
    href: "/business/security/findings",
    description: "Findings from reports released to you.",
  },
  {
    label: "Score history",
    href: "/business/security/scores",
    description: "Every released Security Score snapshot.",
  },
  {
    label: "Security reports",
    href: "/business/security/reports",
    description: "Released reports and their PDFs.",
  },
  {
    label: "Organisation profile",
    href: "/business/settings/profile",
    description: "Company details shown on your listings.",
  },
  {
    label: "Account settings",
    href: "/account/profile",
    description: "Your name, email and password.",
  },
];

export const NEW_CONSULTING_REQUEST_ROUTE = "/business/consulting/new";

/**
 * A "new business" welcome is shown only when both sources have loaded and
 * genuinely contain nothing yet; a loading or failed source never counts as
 * empty.
 */
export function isNewBusiness(input: {
  requests: { loaded: boolean; count: number };
  security: { loaded: boolean; hasScore: boolean; assessmentCount: number };
}): boolean {
  return (
    input.requests.loaded &&
    input.requests.count === 0 &&
    input.security.loaded &&
    !input.security.hasScore &&
    input.security.assessmentCount === 0
  );
}
