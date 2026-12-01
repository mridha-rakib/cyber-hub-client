import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PublicPage } from "@/components/shell/public-page";
import { Button } from "@/components/ui/button";
import { CtaBand, Notice, PageHero } from "@/features/public-site/sections";
import { AUTHORISATION_NOTICE, ServiceCatalogue } from "@/features/public-site/service-catalogue";

export const metadata: Metadata = {
  title: "Cybersecurity Services",
  description:
    "The cybersecurity services a small business can request, delivered only within the scope it authorises.",
};

/*
 * UI-PUB-012 Cybersecurity Services (UC-PUB-006, FR-PUB-013). Explanatory
 * content only: the catalogue is the approved one shared with /consulting,
 * and there is no live assessment or scanning action here.
 */
export default function ServicesPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Cybersecurity services"
        eyebrowIcon={ShieldCheck}
        title="Cybersecurity services for small businesses."
        description={
          <p>
            Choose the service closest to your need when you submit a request. Each request is
            reviewed before any work is agreed, and no technical work begins until you explicitly
            authorise its scope.
          </p>
        }
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/consulting">
                Request a consultation <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/how-it-works">How it works</Link>
            </Button>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight">Services</h2>
          <p className="mt-2 leading-7 text-muted-foreground">
            The services you can request from a Business account.
          </p>
        </div>
        <ServiceCatalogue />
      </section>

      <section className="border-y bg-muted/30">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
          <Notice icon={LockKeyhole} title={AUTHORISATION_NOTICE.title} headingLevel={2}>
            <p>{AUTHORISATION_NOTICE.body}</p>
          </Notice>
        </div>
      </section>

      <CtaBand
        title="Ready to describe what your organisation needs?"
        description="Start with a request. You decide what may be tested, and when."
        actions={
          <Button asChild size="lg">
            <Link href="/consulting">
              Go to consulting <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />
    </PublicPage>
  );
}
