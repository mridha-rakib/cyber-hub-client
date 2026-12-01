"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";
import { careerToolsActions } from "./career-guidance";

/**
 * UI-PUB-018 session-aware calls to action. Only chooses links: every
 * destination is an existing route that the backend authorises itself.
 */
export function CareerToolsActions({ centered = false }: { centered?: boolean }) {
  const { session, status } = useSession();

  if (status === "loading") {
    return (
      <div className={cn("flex flex-wrap gap-3", centered && "justify-center")} aria-hidden="true">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-10 w-24" />
      </div>
    );
  }

  const { primary, note } = careerToolsActions(session?.user.role ?? null);
  return (
    <div className={cn("flex flex-col gap-3", centered ? "items-center" : "items-start")}>
      <div className={cn("flex flex-wrap gap-3", centered && "justify-center")}>
        {primary.map((action, index) => (
          <Button key={action.href} asChild size="lg" variant={index === 0 ? "default" : "outline"}>
            <Link href={action.href}>{action.label}</Link>
          </Button>
        ))}
      </div>
      {note && <p className="max-w-md text-sm leading-6 text-muted-foreground">{note}</p>}
    </div>
  );
}
