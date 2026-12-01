"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { contactPurposes } from "./contact-content";

/** UI-PUB-023 Contact purposes, each routed to the existing flow that handles it. */
export function ContactPurposes() {
  const { session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading contact options">
        {["a", "b", "c", "d"].map((key) => (
          <Skeleton key={key} className="h-40 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {contactPurposes(session?.user.role ?? null).map((purpose) => (
        <li key={purpose.id}>
          <Card className="h-full gap-3 py-5 [--card-spacing:--spacing(5)]">
            <CardContent className="space-y-3">
              <h3 className="font-medium">{purpose.title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{purpose.description}</p>
              <ul className="flex flex-wrap gap-x-4 gap-y-2">
                {purpose.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {link.label} <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
