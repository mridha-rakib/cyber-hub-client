"use client";

import Link from "next/link";

import { LoadMore } from "@/components/common/load-more";
import { EmptyState, ErrorState, PageLoading } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useOwnApplicationPages } from "@/hooks/use-internship";

export default function MyApplicationsPage() {
  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useOwnApplicationPages({ limit: 20 });
  const applications = flattenCursorPages(data);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">My Internship Applications</h1>

      {isPending && <PageLoading />}
      {isError && !data && <ErrorState onRetry={() => refetch()} />}
      {!isPending && !isError && applications.length === 0 && (
        <EmptyState title="No applications yet" description="Browse open internships to apply." />
      )}
      {applications.map((application) => (
        <Link key={application.id} href={`/dashboard/internships/applications/${application.id}`}>
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Application</CardTitle>
                <CardDescription>
                  Submitted {new Date(application.submittedAt).toLocaleDateString()}
                </CardDescription>
              </div>
              <StatusBadge status={application.status} />
            </CardHeader>
          </Card>
        </Link>
      ))}
      {applications.length > 0 && (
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
