"use client";

import { BookmarkIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { LoadMore } from "@/components/common/load-more";
import { EmptyState, ErrorState, PageLoading } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RoleGate } from "@/features/consulting/role-gate";
import { formatDate } from "@/features/learning-content/content-ui";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useOwnBookmarks, useRemoveBookmark } from "@/hooks/use-resource-bookmarks";
import { type ResourceBookmark, readResourceContent } from "@/types/resource";

/**
 * UI-LRN-002 Saved Resources (Wave 7G; API-RES-003, API-RES-005).
 * Learner-only: other roles get the established forbidden state and the
 * list is never requested. Only currently PUBLISHED resources are listed
 * (owner decision D1). No filters or sorting: the API supports neither.
 */
export default function SavedResourcesPage() {
  return (
    <RoleGate requiredRole="ROLE_LEARNER">
      <SavedResources />
    </RoleGate>
  );
}

function SavedResources() {
  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useOwnBookmarks();
  const remove = useRemoveBookmark();
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const bookmarks = flattenCursorPages(data);

  const onRemove = (bookmark: ResourceBookmark) => {
    setMessage(null);
    remove.mutate(bookmark.resource.id, {
      onSuccess: () =>
        setMessage({
          kind: "success",
          text: `Removed “${bookmark.resource.title}” from your saved resources.`,
        }),
      onError: () =>
        setMessage({
          kind: "error",
          text: "Couldn't remove that resource. Please try again.",
        }),
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Saved Resources</h1>
        <p className="text-sm text-muted-foreground">
          Learning resources you have saved, most recently saved first.
        </p>
      </div>

      <p
        aria-live="polite"
        className={message?.kind === "error" ? "text-sm text-destructive" : "text-sm"}
      >
        {message?.text ?? ""}
      </p>

      {isPending && <PageLoading />}
      {isError && !data && <ErrorState onRetry={() => refetch()} />}
      {!isPending && !isError && bookmarks.length === 0 && (
        <EmptyState
          title="You haven't saved any resources yet"
          description="Save a learning resource from its page to find it here later."
          action={
            <Button asChild variant="outline">
              <Link href="/resources">Browse learning resources</Link>
            </Button>
          }
        />
      )}

      {bookmarks.length > 0 && (
        <>
          <ul className="grid gap-4 sm:grid-cols-2" aria-label="Saved resources">
            {bookmarks.map((bookmark) => (
              <SavedResourceCard
                key={bookmark.resource.id}
                bookmark={bookmark}
                removing={remove.isPending && remove.variables === bookmark.resource.id}
                disabled={remove.isPending}
                onRemove={() => onRemove(bookmark)}
              />
            ))}
          </ul>
          <LoadMore
            hasMore={Boolean(hasNextPage)}
            isLoading={isFetchingNextPage}
            isError={isFetchNextPageError}
            onLoadMore={() => fetchNextPage()}
            onRetry={() => fetchNextPage()}
          />
        </>
      )}
    </div>
  );
}

function SavedResourceCard({
  bookmark,
  removing,
  disabled,
  onRemove,
}: {
  bookmark: ResourceBookmark;
  removing: boolean;
  disabled: boolean;
  onRemove: () => void;
}) {
  const { resource } = bookmark;
  const content = readResourceContent(resource.content);
  const href = `/resources/${resource.id}`;

  return (
    <li>
      <Card className="h-full">
        <CardHeader className="gap-2">
          <p className="text-sm text-muted-foreground">{resource.category}</p>
          <CardTitle className="text-base">
            <h2 className="break-words">
              <Link
                href={href}
                className="hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {resource.title}
              </Link>
            </h2>
          </CardTitle>
          {resource.tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
              {resource.tags.map((tag) => (
                <li key={tag}>
                  <Badge variant="outline">{tag}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-2">
          {content.summary && (
            <p className="line-clamp-3 break-words text-sm text-muted-foreground">
              {content.summary}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            <BookmarkIcon className="mr-1 inline size-3" aria-hidden="true" />
            Saved {formatDate(bookmark.bookmarkedAt)}
          </p>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href={href}>
              Open resource<span className="sr-only">: {resource.title}</span>
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={onRemove}
            aria-label={`Remove ${resource.title} from saved resources`}
          >
            {removing ? "Removing…" : "Remove"}
          </Button>
        </CardFooter>
      </Card>
    </li>
  );
}
