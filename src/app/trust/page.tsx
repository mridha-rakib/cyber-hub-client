import {
  Award,
  Building2,
  CreditCard,
  FileLock2,
  FileText,
  Gauge,
  KeyRound,
  ListChecks,
  LockKeyhole,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { CtaBand, Notice, PageHero, Section } from "@/features/public-site/sections";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/trust");

interface Control {
  title: string;
  icon: typeof ShieldCheck;
  body: string[];
}

const ACCOUNT_CONTROLS: Control[] = [
  {
    title: "Account protection",
    icon: KeyRound,
    body: [
      "Passwords are stored only as Argon2id hashes, never in readable form.",
      "Your signed-in session is held in an HttpOnly cookie that scripts on the page cannot read. Requests that change data must also carry a separate anti-forgery token.",
      "Password reset and email verification links are single-use and expire. Resetting your password signs out your existing sessions.",
    ],
  },
  {
    title: "Role-based access",
    icon: UsersRound,
    body: [
      "Every account has one role: Learner, Business, Mentor, Consultant or Admin. The server checks each request against the permissions of that role. Hiding a button in the interface is never the only protection.",
    ],
  },
  {
    title: "Organisation isolation",
    icon: Building2,
    body: [
      "A Business account sees only its own organisation's consulting requests, findings, scores and released reports. Consultants see the engagements they are assigned to.",
    ],
  },
];

const DATA_CONTROLS: Control[] = [
  {
    title: "Private evidence",
    icon: FileLock2,
    body: [
      "Internship evidence files are private. They can be opened only by the learner who submitted them and the people reviewing that work, through authorised downloads rather than public links.",
    ],
  },
  {
    title: "Controlled document downloads",
    icon: FileText,
    body: [
      "Certificate and security report PDFs are served only to users who are allowed to see them. A revoked certificate cannot be downloaded as a valid credential.",
    ],
  },
  {
    title: "Certificate verification",
    icon: Award,
    body: [
      "The public verification page reads the certificate's current status from ByteMedic's records, including whether it has been revoked. A PDF copy alone does not prove a certificate is still valid.",
    ],
  },
  {
    title: "Security report release",
    icon: ListChecks,
    body: [
      "Reports move from draft through review to release. A business sees a report only once it is released to that organisation, and replacing a report marks the earlier version as superseded rather than silently changing it.",
    ],
  },
  {
    title: "Consent before publication",
    icon: UserRound,
    body: [
      "Portfolios are private until their owner publishes them, and each item is public only when its owner marks it so. Employers see only that published content.",
    ],
  },
  {
    title: "Payments",
    icon: CreditCard,
    body: [
      "Donations are designed to be processed by Stripe on its own checkout page, so card details are never entered on or stored by ByteMedic. Live payments are not enabled yet.",
    ],
  },
];

function ControlList({ controls }: { controls: Control[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {controls.map((control) => (
        <li key={control.title}>
          <Notice icon={control.icon} title={control.title}>
            {control.body.map((paragraph) => (
              <p key={paragraph} className="not-first:mt-2">
                {paragraph}
              </p>
            ))}
          </Notice>
        </li>
      ))}
    </ul>
  );
}

/*
 * UI-PUB-024 Trust and Security (UC-PUB-001, FR-PUB-012). Owner-authorised
 * factual content: describes implemented controls only, separates them from
 * production requirements that are not yet complete, and makes no absolute
 * security guarantee. No internal infrastructure, storage names, endpoints
 * or bypass mechanisms are disclosed.
 */
export default function TrustPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Trust and Security"
        eyebrowIcon={ShieldCheck}
        title="How ByteMedic protects accounts and data."
        description={
          <p>
            The controls built into the platform today, the limits of what our security scores and
            reports mean, and the production safeguards that are still being completed. No system is
            perfectly secure, so we describe what is in place rather than make guarantees.
          </p>
        }
      />

      <Section title="Accounts and access">
        <ControlList controls={ACCOUNT_CONTROLS} />
      </Section>

      <Section title="Data, documents and publication" muted>
        <ControlList controls={DATA_CONTROLS} />
      </Section>

      <Section title="Security assessments">
        <div className="grid gap-4 md:grid-cols-2">
          <Notice icon={LockKeyhole} title="Authorised and scoped">
            <p>
              Assessment work begins only after the business authorises its scope on ByteMedic, and
              it stays within that scope. Assessment information, including findings, is visible
              only to the business concerned, its assigned consultant and ByteMedic administrators.
              Key actions are recorded in an audit log.
            </p>
          </Notice>
          <Notice icon={Gauge} title="What the Security Score means">
            <p>
              The ByteMedic Security Score uses the published BMSS-1.0 methodology. It reflects the
              findings of one completed assessment within its authorised scope at a point in time.
              It is not a certification, an official NIST or CIS rating, or proof that an
              organisation is secure.
            </p>
            <p className="mt-2">
              <Link
                href="/security-score"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Read the methodology
              </Link>
            </p>
          </Notice>
        </div>
      </Section>

      <Section
        title="Still being completed for production"
        description="These safeguards are required before the related features are enabled for real users. Until then, the features stay switched off rather than running without them."
        muted
      >
        <ul className="grid max-w-3xl list-disc gap-2.5 pl-5 leading-7">
          <li>Production file storage and malware scanning for uploaded evidence files.</li>
          <li>Production storage for certificate and security report PDF downloads.</li>
          <li>Live payment processing for donations.</li>
          <li>
            An approved data retention schedule, which also governs when account deletion requests
            are carried out.
          </li>
          <li>Published Privacy Policy, Terms and Conditions and Cookie Policy.</li>
        </ul>
        <p className="mt-6 max-w-3xl text-sm leading-6 text-muted-foreground">
          ByteMedic does not currently hold an external security certification and does not claim
          one.
        </p>
      </Section>

      <Section title="Reporting a security concern">
        <div className="max-w-3xl">
          <Notice icon={TriangleAlert} title="No disclosure channel published yet">
            <p>
              ByteMedic has not yet published a vulnerability disclosure process or a security
              contact address. Please do not test the platform without authorisation. This page will
              name the channel once it is approved.
            </p>
          </Notice>
        </div>
      </Section>

      <CtaBand
        title="Questions about how something works?"
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/faq">Read the FAQ</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">Contact</Link>
            </Button>
          </>
        }
      />
    </PublicPage>
  );
}
