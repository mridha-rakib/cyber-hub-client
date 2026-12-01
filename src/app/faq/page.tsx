import { CircleHelp } from "lucide-react";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { FaqList } from "@/features/public-site/faq-list";
import { CtaBand, PageHero } from "@/features/public-site/sections";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/faq");

/* UI-PUB-023 FAQ (UC-PUB-001, FR-PUB-011). Static content; no API. */
export default function FaqPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="FAQ"
        eyebrowIcon={CircleHelp}
        title="Frequently asked questions."
        description={
          <p>
            How ByteMedic works for learners, employers and businesses, from registering an account
            to certificates, security reports and donations.
          </p>
        }
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <FaqList />
      </div>
      <CtaBand
        title="Didn't find what you were looking for?"
        description="The Contact page lists where to go for account, learning, consulting and privacy questions."
        actions={
          <Button asChild size="lg">
            <Link href="/contact">Go to Contact</Link>
          </Button>
        }
      />
    </PublicPage>
  );
}
