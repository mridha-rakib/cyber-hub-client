"use client";

import Link from "next/link";

import { ForbiddenState, PageLoading } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { ROLE_LANDING_ROUTE } from "@/config/navigation";
import { useSession } from "@/hooks/use-session";
import type { Role } from "@/types/auth";

const REVIEWER_ROLES: readonly Role[] = ["ROLE_MENTOR", "ROLE_ADMIN"];

/**
 * UX-only gate for the Mentor review routes (UI-MEN-001/002): admits Mentor
 * and Admin, the two roles the backend lets use the review API. It is not a
 * security boundary; the backend still decides which submissions a caller
 * may read. Children mount only after the role check, so other roles never
 * fire review requests. Same states as `RoleGate`, which allows one role.
 */
export function ReviewerGate({ children }: { children: React.ReactNode }) {
  const { session, status } = useSession();
  if (status === "loading") return <PageLoading />;
  if (!session) return null;
  if (!REVIEWER_ROLES.includes(session.user.role)) {
    return (
      <div className="flex flex-col items-center">
        <ForbiddenState className="min-h-[30vh]" />
        <Button asChild variant="outline">
          <Link href={ROLE_LANDING_ROUTE[session.user.role]}>Go to your workspace</Link>
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}
