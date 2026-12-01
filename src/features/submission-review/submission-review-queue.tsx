"use client";

import Link from "next/link";

import { LoadMore } from "@/components/common/load-more";
import { EmptyState, ErrorState, PageLoading } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useReviewQueuePages } from "@/hooks/use-internship";

/**
 * API-REV-001 review queue shared by UI-MEN-001 (/mentor) and UI-ADM-017
 * (/admin/reviews/submissions). The backend decides which submissions the
 * caller sees: a Mentor gets their claimed plus unclaimed submissions, an
 * Admin gets all of them. Nothing is filtered here.
 *
 * Mount only after the page has confirmed the caller's role.
 */
export function SubmissionReviewQueue({
  title,
  detailHref,
}: {
  title: string;
  detailHref: (submissionId: string) => string;
}) {
  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useReviewQueuePages({ limit: 20 });
  const submissions = flattenCursorPages(data);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">{title}</h1>

      {isPending && <PageLoading />}
      {isError && !data && <ErrorState onRetry={() => refetch()} />}
      {!isPending && !isError && submissions.length === 0 && (
        <EmptyState
          title="Nothing to review"
          description="Claimed and unclaimed submissions will appear here."
        />
      )}
      {submissions.map((submission) => (
        <Link key={submission.id} href={detailHref(submission.id)}>
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Submission</CardTitle>
                <CardDescription>
                  Submitted {new Date(submission.submittedAt).toLocaleDateString()}
                  {!submission.reviewerId && " · unclaimed"}
                </CardDescription>
              </div>
              <StatusBadge status={submission.status} />
            </CardHeader>
          </Card>
        </Link>
      ))}
      {submissions.length > 0 && (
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
