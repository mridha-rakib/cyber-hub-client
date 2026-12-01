"use client";

import Link from "next/link";

import { LoadMore } from "@/components/common/load-more";
import { EmptyState, ErrorState, PageLoading } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useOwnCertificatePages } from "@/hooks/use-certificate";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";

export default function MyCertificatesPage() {
  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useOwnCertificatePages();
  const certificates = flattenCursorPages(data);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">My Certificates</h1>

      {isPending && <PageLoading />}
      {isError && !data && <ErrorState onRetry={() => refetch()} />}
      {!isPending && !isError && certificates.length === 0 && (
        <EmptyState
          title="No certificates yet"
          description="Certificates appear here once issued for a completed internship."
        />
      )}
      {certificates.map((certificate) => (
        <Link key={certificate.id} href={`/dashboard/certificates/${certificate.id}`}>
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">{certificate.programmeTitleSnapshot}</CardTitle>
                <CardDescription>
                  Issued {new Date(certificate.issuedAt).toLocaleDateString()}
                </CardDescription>
              </div>
              <StatusBadge status={certificate.status} />
            </CardHeader>
          </Card>
        </Link>
      ))}
      {certificates.length > 0 && (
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
