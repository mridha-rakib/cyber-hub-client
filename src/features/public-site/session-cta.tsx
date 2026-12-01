"use client";

import { Building2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_LANDING_ROUTE } from "@/config/navigation";
import { ROUTES } from "@/constants";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";

/** Existing Business workspace routes (same targets as the Business sidebar). */
const BUSINESS_TOOLS = [
  { label: "Opportunities", href: "/business/opportunities" },
  { label: "Career listings", href: "/business/career-listings" },
  { label: "Talent Directory", href: "/business/talent" },
  { label: "Consulting", href: "/business/consulting" },
] as const;

/**
 * Employer Portal actions (UI-PUB-016, owner decision F5). Visitors get
 * Business registration and sign-in; Business users get links to their
 * existing tools; other roles get the Business-account requirement message.
 * This only chooses links: it never changes a role, and the backend still
 * authorises every Business route.
 */
export function EmployerPortalActions({ centered = false }: { centered?: boolean }) {
  const { session, status } = useSession();
  const justify = centered ? "justify-center" : "";

  if (status === "loading") {
    return (
      <div className={cn("flex flex-wrap gap-3", justify)} aria-hidden="true">
        <Skeleton className="h-10 w-52" />
        <Skeleton className="h-10 w-28" />
      </div>
    );
  }

  if (session?.user.role === "ROLE_BUSINESS") {
    return (
      <nav aria-label="Your Business tools" className={cn("flex flex-wrap gap-3", justify)}>
        {BUSINESS_TOOLS.map((tool, index) => (
          <Button key={tool.href} asChild size="lg" variant={index === 0 ? "default" : "outline"}>
            <Link href={tool.href}>{tool.label}</Link>
          </Button>
        ))}
      </nav>
    );
  }

  if (session) {
    return (
      <div className={cn("flex flex-col gap-3", centered ? "items-center" : "items-start")}>
        <p className="max-w-md text-sm leading-6 text-muted-foreground">
          Employer tools are used from a Business account. You are signed in with a different
          account type.
        </p>
        <Button asChild size="lg" variant="outline">
          <Link href={ROLE_LANDING_ROUTE[session.user.role]}>Go to your workspace</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-3", justify)}>
      <Button asChild size="lg">
        <Link href={ROUTES.registerBusiness}>
          <Building2 aria-hidden="true" /> Register your business
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href={ROUTES.login}>Sign in</Link>
      </Button>
    </div>
  );
}
