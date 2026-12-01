/**
 * Wave 8G UI-PUB-018 CV & Interview Centre content and helpers (pure; runs
 * under `node --test`).
 *
 * Owner-authorised editorial guidance (FR-LRN-020, -022, -023, -024, -025).
 * It is general advice for UK cybersecurity applications: it promises no
 * outcome, and there is no automated CV review, AI writing or interview
 * scoring behind it. The learner CV-review workflow (FR-LRN-021, UI-LRN-014)
 * stays gated by UI-GAP-001 and is deliberately not linked from here.
 */

export interface GuidanceTopic {
  /** Stable anchor id, also used for the in-page navigation. */
  id: string;
  title: string;
  summary: string;
  points: string[];
}

export const CAREER_GUIDANCE: GuidanceTopic[] = [
  {
    id: "cv",
    title: "UK-style CV",
    summary:
      "UK employers expect a concise, factual CV that is easy to scan. Two pages is the usual length.",
    points: [
      "Start with your name, a professional email address, a phone number, your town or region and a link to your portfolio or LinkedIn profile. A full postal address is not needed.",
      "Leave out a photo, date of birth, marital status and nationality. UK CVs normally omit them, and they are not relevant to your ability to do the job.",
      "Open with a short profile of three or four lines: the role you are aiming for, your strongest relevant skills and what you can offer.",
      "List experience in reverse chronological order. For each role or project, describe what you did and what changed because of it, rather than listing duties.",
      "Name the tools, platforms and techniques you have actually used, such as SIEM queries, vulnerability scanning, scripting or cloud security controls, and say in what context you used them.",
      "Include practical work: internship tasks, home labs, capture-the-flag events and personal projects. Link to evidence in your portfolio where you can.",
      "List certifications with their full name and the year obtained. Only list ones you hold or are actively studying for, and label the latter clearly.",
      "Adapt the CV for each application so the most relevant experience comes first, and check spelling and dates carefully.",
    ],
  },
  {
    id: "cover-letter",
    title: "Cover letters",
    summary:
      "A cover letter explains why you want this particular role and why you are a credible candidate for it.",
    points: [
      "Address it to a named person when the advert gives one, and keep it to one page.",
      "In the first paragraph, name the role and say briefly why it interests you.",
      "In the middle, connect two or three of the role's main requirements to specific evidence from your experience, projects or studies.",
      "Show that you understand the organisation: its sector, the kind of threats it is likely to face, or the team you would join.",
      "Close by confirming your interest and availability. Avoid repeating your whole CV.",
    ],
  },
  {
    id: "technical-interview",
    title: "Technical interviews",
    summary:
      "Technical interviews test how you reason as well as what you know. Explain your thinking out loud and be honest about the limits of your knowledge.",
    points: [
      "Revise the fundamentals the role depends on: networking, operating systems, authentication, common attack techniques and the controls that mitigate them.",
      "Be ready to walk through something you have built or investigated, including what went wrong and what you would do differently.",
      "When you do not know an answer, say so, then describe how you would find out. That is a normal part of security work.",
      "Practise with the question bank below, answering aloud or in writing, then check your answers against reliable sources.",
    ],
  },
  {
    id: "star",
    title: "STAR answers",
    summary:
      'Competency questions such as "tell me about a time when…" are easiest to answer with the STAR structure: Situation, Task, Action, Result.',
    points: [
      "Situation: set the scene in one or two sentences.",
      "Task: explain what you were responsible for.",
      "Action: describe what you personally did, step by step. This should be the longest part.",
      "Result: say what happened, with a measurable or observable outcome where you have one, and what you learned.",
      "Prepare five or six examples that can be adapted to different questions, for example teamwork, a deadline, a mistake, a technical problem or explaining risk to a non-technical person.",
    ],
  },
  {
    id: "linkedin",
    title: "LinkedIn profile",
    summary:
      "Recruiters often look at LinkedIn after reading a CV, so make sure the two tell the same story.",
    points: [
      "Use a clear headline that names the role you are working towards and your main skill areas.",
      "Write an About section in the first person that summarises your focus, experience and what you are looking for.",
      "Keep your experience, education and certifications consistent with your CV, including dates.",
      "Add your skills and link to your ByteMedic public portfolio so people can see evidence of your work.",
      "Post or comment occasionally about what you are learning. Do not share confidential client information or details of unpatched vulnerabilities.",
    ],
  },
];

export interface QuestionGroup {
  topic: string;
  questions: string[];
}

/** FR-LRN-023 technical interview question bank: practice prompts, no model answers. */
export const INTERVIEW_QUESTION_BANK: QuestionGroup[] = [
  {
    topic: "Networking",
    questions: [
      "What happens, step by step, when you type a web address into a browser?",
      "What is the difference between TCP and UDP, and when would each be used?",
      "How does DNS resolution work, and how can it be abused by an attacker?",
      "What is network segmentation and why does it reduce risk?",
    ],
  },
  {
    topic: "Security fundamentals",
    questions: [
      "Explain the CIA triad with an example of a threat to each property.",
      "What is the difference between authentication and authorisation?",
      "How do symmetric and asymmetric encryption differ, and where is each used in TLS?",
      "Why should passwords be hashed with a slow, salted algorithm rather than encrypted?",
    ],
  },
  {
    topic: "Web application security",
    questions: [
      "How does SQL injection work, and how do parameterised queries prevent it?",
      "What is cross-site scripting, and what is the difference between stored and reflected XSS?",
      "What is cross-site request forgery, and how do SameSite cookies and CSRF tokens help?",
      "How would you test an application for broken access control?",
    ],
  },
  {
    topic: "Detection and response",
    questions: [
      "An alert shows repeated failed logins followed by a success from a new country. What do you do?",
      "What log sources would you want when investigating a suspected phishing compromise?",
      "What is the difference between an indicator of compromise and an indicator of attack?",
      "Describe the main phases of an incident response process.",
    ],
  },
  {
    topic: "Governance and risk",
    questions: [
      "How would you explain a high-risk vulnerability to a non-technical business owner?",
      "What is the difference between a vulnerability, a threat and a risk?",
      "Why does testing need written authorisation and an agreed scope before it starts?",
      "What would you check first when reviewing a small organisation's security basics?",
    ],
  },
];

export type CareerRole =
  | "ROLE_LEARNER"
  | "ROLE_BUSINESS"
  | "ROLE_MENTOR"
  | "ROLE_CONSULTANT"
  | "ROLE_ADMIN";

export interface CareerAction {
  label: string;
  href: string;
}

/**
 * Session-aware calls to action. Visitors go through the established
 * registration/sign-in flow; Learners go to their own portfolio and
 * applications; other roles are told these tools belong to Learner accounts.
 * Choosing links never grants access: the backend authorises each route.
 */
export function careerToolsActions(role: CareerRole | null): {
  primary: CareerAction[];
  note: string | null;
} {
  if (role === null) {
    return {
      primary: [
        { label: "Create a learner account", href: "/register/learner" },
        { label: "Sign in", href: "/login" },
      ],
      note: "A free learner account lets you apply for internships, earn certificates and build a public portfolio.",
    };
  }
  if (role === "ROLE_LEARNER") {
    return {
      primary: [
        { label: "Open my portfolio", href: "/dashboard/portfolio" },
        { label: "My applications", href: "/dashboard/internships/applications" },
        { label: "My certificates", href: "/dashboard/certificates" },
      ],
      note: null,
    };
  }
  return {
    primary: [{ label: "Browse internships", href: "/internships" }],
    note: "Portfolios, internship applications and certificates belong to Learner accounts. You are signed in with a different account type.",
  };
}

export interface StarDraft {
  situation: string;
  task: string;
  action: string;
  result: string;
}

export const STAR_FIELDS: { key: keyof StarDraft; label: string; hint: string }[] = [
  {
    key: "situation",
    label: "Situation",
    hint: "Where and when? Keep it to one or two sentences.",
  },
  { key: "task", label: "Task", hint: "What were you responsible for?" },
  { key: "action", label: "Action", hint: "What did you personally do, step by step?" },
  { key: "result", label: "Result", hint: "What was the outcome, and what did you learn?" },
];

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

/**
 * Structural self-check for a STAR practice answer. It only reports which
 * parts are empty and how the length is balanced. It does not assess or
 * score the content (no automated interview assessment is offered).
 */
export function starChecklist(draft: StarDraft): {
  missing: (keyof StarDraft)[];
  totalWords: number;
  actionIsLongest: boolean;
} {
  const words = Object.fromEntries(
    STAR_FIELDS.map((field) => [field.key, countWords(draft[field.key])]),
  ) as Record<keyof StarDraft, number>;
  const missing = STAR_FIELDS.map((field) => field.key).filter((key) => words[key] === 0);
  const totalWords = Object.values(words).reduce((sum, value) => sum + value, 0);
  const actionIsLongest =
    words.action > 0 &&
    words.action >= words.situation &&
    words.action >= words.task &&
    words.action >= words.result;
  return { missing, totalWords, actionIsLongest };
}

/** Plain-text version of a STAR answer for the learner to copy into their own notes. */
export function starAsText(draft: StarDraft): string {
  return STAR_FIELDS.map((field) => `${field.label}: ${draft[field.key].trim()}`).join("\n\n");
}
