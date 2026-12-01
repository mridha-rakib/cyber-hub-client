import {
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Info,
  Megaphone,
  Search,
  ShieldCheck,
} from "lucide-react";

import { PublicPage } from "@/components/shell/public-page";
import { CAREER_GUIDANCE, INTERVIEW_QUESTION_BANK } from "@/features/public-site/career-guidance";
import { CareerToolsActions } from "@/features/public-site/career-tools-actions";
import { CtaBand, FeatureGrid, Notice, PageHero, Section } from "@/features/public-site/sections";
import { StarPractice } from "@/features/public-site/star-practice";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/career-tools");

const PLATFORM_LINKS = [
  {
    title: "Internships",
    description:
      "Apply for practical internship programmes, complete reviewed tasks and work towards a certificate.",
    icon: GraduationCap,
    href: "/internships",
  },
  {
    title: "Career listings",
    description: "Browse cybersecurity roles listed on ByteMedic.",
    icon: Briefcase,
    href: "/careers",
  },
  {
    title: "Opportunities",
    description: "See opportunities published by employers using ByteMedic.",
    icon: Search,
    href: "/opportunities",
  },
  {
    title: "Learning resources",
    description: "Study material to strengthen the fundamentals interviews test.",
    icon: BookOpen,
    href: "/resources",
  },
  {
    title: "Course deals",
    description: "Course offers that can help you work towards a qualification.",
    icon: Megaphone,
    href: "/courses",
  },
  {
    title: "Verify a certificate",
    description: "Employers can check the current status of a ByteMedic certificate.",
    icon: Award,
    href: "/certificates/verify",
  },
];

/*
 * UI-PUB-018 CV & Interview Centre (UC-PUB-008; FR-PUB-017, FR-LRN-020,
 * -022, -023, -024, -025). Guidance content, a practice question bank and a
 * browser-only STAR worksheet. The CV-review workflow (FR-LRN-021,
 * UI-LRN-014) is gated by UI-GAP-001 and is not offered or linked here.
 */
export default function CareerToolsPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="CV & Interview Centre"
        eyebrowIcon={Briefcase}
        title="Prepare your cybersecurity job applications."
        description={
          <p>
            Practical guidance for UK cybersecurity applications: writing your CV and cover letter,
            preparing for technical interviews, structuring STAR answers and presenting yourself on
            LinkedIn. Then put it into practice with internships and a public portfolio.
          </p>
        }
        actions={<CareerToolsActions />}
      />

      <nav aria-label="Guidance topics" className="border-b">
        <ul className="mx-auto flex w-full max-w-6xl flex-wrap gap-2 px-4 py-4 sm:px-6">
          {CAREER_GUIDANCE.map((topic) => (
            <li key={topic.id}>
              <a
                href={`#${topic.id}`}
                className="inline-flex rounded-full border px-3 py-1 text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {topic.title}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#question-bank"
              className="inline-flex rounded-full border px-3 py-1 text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Question bank
            </a>
          </li>
        </ul>
      </nav>

      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20">
        {CAREER_GUIDANCE.map((topic) => (
          <section key={topic.id} id={topic.id} className="scroll-mt-6">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-semibold tracking-tight">{topic.title}</h2>
              <p className="mt-2 leading-7 text-muted-foreground">{topic.summary}</p>
              <ul className="mt-5 list-disc space-y-2.5 pl-5 leading-7">
                {topic.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {topic.id === "star" && (
                <div className="mt-8">
                  <h3 className="mb-3 font-medium">Practise a STAR answer</h3>
                  <StarPractice />
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      <Section
        title="Technical interview question bank"
        description="Practice prompts grouped by topic. Answer them aloud or in writing, then check your reasoning against reliable sources."
        muted
      >
        <div id="question-bank" className="grid scroll-mt-6 gap-3 md:grid-cols-2">
          {INTERVIEW_QUESTION_BANK.map((group) => (
            <details key={group.topic} className="group rounded-xl border bg-background p-4">
              <summary className="cursor-pointer rounded-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                {group.topic}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  ({group.questions.length} questions)
                </span>
              </summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
                {group.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ol>
            </details>
          ))}
        </div>
      </Section>

      <Section
        title="Put it into practice on ByteMedic"
        description="Evidence of practical work strengthens every application. These parts of ByteMedic help you build it."
      >
        <FeatureGrid items={PLATFORM_LINKS} />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Notice icon={ShieldCheck} title="Your public portfolio">
            <p>
              Learners can publish a portfolio of projects, skills, certifications, evidence and
              ByteMedic certificates. You choose which items are public. Businesses using ByteMedic
              can find published portfolios in the Talent Directory.
            </p>
          </Notice>
          <Notice icon={Info} title="What this centre does not do">
            <p>
              This is guidance only. ByteMedic does not currently review CVs, write CVs or cover
              letters for you, or score interview answers, and it cannot guarantee interviews or job
              offers.
            </p>
          </Notice>
        </div>
      </Section>

      <CtaBand
        title="Start building evidence of your skills."
        description="Internships, certificates and a public portfolio give employers something concrete to look at."
        actions={<CareerToolsActions centered />}
      />
    </PublicPage>
  );
}
