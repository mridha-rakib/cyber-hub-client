"use client";

import Link from "next/link";

import { LoadMore } from "@/components/common/load-more";
import { EmptyState, ErrorState, PageLoading } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useAdminApplicationPages } from "@/hooks/use-internship";

export default function AdminApplicationsQueuePage() {
  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useAdminApplicationPages({ limit: 50 });
  const applications = flattenCursorPages(data);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Internship Applications</h1>

      {isPending && <PageLoading />}
      {isError && !data && <ErrorState onRetry={() => refetch()} />}
      {!isPending && !isError && applications.length === 0 && (
        <EmptyState title="No applications" />
      )}
      {applications.map((application) => (
        <Link key={application.id} href={`/admin/internship-applications/${application.id}`}>
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center justify-between">
              <CardDescription>
                Submitted {new Date(application.submittedAt).toLocaleDateString()}
              </CardDescription>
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
