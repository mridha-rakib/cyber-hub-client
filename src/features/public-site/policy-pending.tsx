import { FileClock } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/features/public-site/sections";

/**
 * UI-PUB-024 unavailable state for a legal policy awaiting Owner/legal
 * approval. It deliberately shows no draft text: an unapproved draft must not
 * appear effective. The route is `noindex` and excluded from the sitemap
 * (config/public-pages LEGAL_POLICY_STATUS).
 */
export function PolicyPending({ title, summary }: { title: string; summary: string }) {
  return (
    <>
      <PageHero
        eyebrow="Not yet published"
        eyebrowIcon={FileClock}
        title={title}
        description={
          <>
            <p>{summary}</p>
            <p className="mt-3">
              This policy is being prepared and has not been approved for publication, so no version
              of it is in effect yet. This page will show the approved policy, with its effective
              date, once it is published.
            </p>
          </>
        }
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/trust">Trust and Security</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/faq#faq-privacy">Privacy questions</Link>
            </Button>
          </div>
        }
      />
      <section className="mx-auto w-full max-w-3xl px-4 py-14 text-sm leading-6 text-muted-foreground sm:px-6">
        <h2 className="text-base font-medium text-foreground">In the meantime</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            The{" "}
            <Link href="/trust" className="underline underline-offset-4">
              Trust and Security
            </Link>{" "}
            page describes how ByteMedic protects accounts and data today.
          </li>
          <li>
            The{" "}
            <Link href="/faq" className="underline underline-offset-4">
              FAQ
            </Link>{" "}
            explains portfolio visibility, account deletion requests and how donations work.
          </li>
          <li>
            The{" "}
            <Link href="/contact" className="underline underline-offset-4">
              Contact
            </Link>{" "}
            page lists where to go for account and privacy help.
          </li>
        </ul>
      </section>
    </>
  );
}
