"use client";

import Link from "next/link";

import { LoadMore } from "@/components/common/load-more";
import { EmptyState, ErrorState, PageLoading } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { RoleGate } from "@/features/consulting/role-gate";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useOwnEnrollmentPages } from "@/hooks/use-internship";

/** UI-LRN-008. Learner-only: the API-ENR-001 hook mounts only inside the gate. */
export default function MyProgrammesPage() {
  return (
    <RoleGate requiredRole="ROLE_LEARNER">
      <MyProgrammes />
    </RoleGate>
  );
}

function MyProgrammes() {
  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useOwnEnrollmentPages({ limit: 20 });
  const enrollments = flattenCursorPages(data);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">My Programmes</h1>

      {isPending && <PageLoading />}
      {isError && !data && <ErrorState onRetry={() => refetch()} />}
      {!isPending && !isError && enrollments.length === 0 && (
        <EmptyState
          title="No active programmes"
          description="Once an application is accepted, it will appear here."
        />
      )}
      {enrollments.map((enrollment) => (
        <Link key={enrollment.id} href={`/dashboard/internships/programmes/${enrollment.id}`}>
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base">Programme</CardTitle>
              <StatusBadge status={enrollment.completionEligibility} />
            </CardHeader>
          </Card>
        </Link>
      ))}
      {enrollments.length > 0 && (
        <LoadMore
          hasMore={Boolean(hasNextPage)}
          isLoading={isFetchingNextPage}
          isError={isFetchNextPageError}
          onLoadMore={() => fetchNextPage()}
          onRetry={() => fetchNextPage()}
        />
      )}
      {(data?.pages.length ?? 0) > 1 && !hasNextPage && (
        <p className="text-sm text-muted-foreground">You&apos;ve reached the end of the list.</p>
      )}
    </div>
  );
}
