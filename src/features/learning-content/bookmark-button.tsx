"use client";

import { BookmarkCheckIcon, BookmarkIcon, RefreshCwIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants";
import {
  useRemoveBookmark,
  useResourceSavedState,
  useSaveBookmark,
} from "@/hooks/use-resource-bookmarks";
import { useSession } from "@/hooks/use-session";
import { isApiError } from "@/lib/errors/api-error";

export const SAVED_RESOURCES_ROUTE = "/dashboard/resources/bookmarks";

/**
 * Wave 7G bookmark control for Resource Detail (UI-PUB-003).
 * - Learner: Save resource / Saved toggle (owner decision D3 lookup).
 * - Visitor: "Sign in to save" link to /login (D5).
 * - Any other role, or an unknown session: nothing, and no bookmark request.
 */
export function ResourceBookmarkControl({ resourceId }: { resourceId: string }) {
  const { status, session } = useSession();

  if (status === "loading") return <Skeleton className="h-9 w-36" />;
  if (status === "anonymous") {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href={ROUTES.login}>
          <BookmarkIcon aria-hidden="true" />
          Sign in to save
        </Link>
      </Button>
    );
  }
  if (status !== "authenticated" || session?.user.role !== "ROLE_LEARNER") return null;
  return <LearnerBookmarkToggle resourceId={resourceId} />;
}

type Feedback = { kind: "success" | "error"; text: string } | null;

function LearnerBookmarkToggle({ resourceId }: { resourceId: string }) {
  const savedState = useResourceSavedState(resourceId, { enabled: true });
  const save = useSaveBookmark(resourceId);
  const remove = useRemoveBookmark();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [unavailable, setUnavailable] = useState(false);
  const pending = save.isPending || remove.isPending;

  const onMutationError = (error: unknown) => {
    if (isApiError(error) && error.status === 404) {
      setUnavailable(true);
      setFeedback({ kind: "error", text: "This resource is no longer available." });
      return;
    }
    setFeedback({ kind: "error", text: "Couldn't update your saved resources. Please try again." });
  };

  const toggle = () => {
    if (!savedState.data || pending) return;
    setFeedback(null);
    if (savedState.data.saved) {
      remove.mutate(resourceId, {
        onSuccess: () => setFeedback({ kind: "success", text: "Removed from saved resources." }),
        onError: onMutationError,
      });
    } else {
      save.mutate(undefined, {
        onSuccess: () => setFeedback({ kind: "success", text: "Saved to your resources." }),
        onError: onMutationError,
      });
    }
  };

  let control: React.ReactNode;
  if (savedState.isPending) {
    // Never claim "not saved" before the lookup has completed.
    control = (
      <Button type="button" variant="outline" size="sm" disabled aria-busy="true">
        <BookmarkIcon aria-hidden="true" />
        Checking saved status…
      </Button>
    );
  } else if (savedState.isError || !savedState.data) {
    // A failed lookup is not proof that the resource is unsaved.
    control = (
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted-foreground">Saved status is unavailable right now.</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => savedState.refetch()}
          disabled={savedState.isFetching}
        >
          <RefreshCwIcon aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  } else {
    const saved = savedState.data.saved;
    control = (
      <Button
        type="button"
        variant={saved ? "secondary" : "outline"}
        size="sm"
        aria-pressed={saved}
        disabled={pending || unavailable}
        onClick={toggle}
      >
        {saved ? <BookmarkCheckIcon aria-hidden="true" /> : <BookmarkIcon aria-hidden="true" />}
        {pending ? (saved ? "Removing…" : "Saving…") : saved ? "Saved" : "Save resource"}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {control}
        <Link
          href={SAVED_RESOURCES_ROUTE}
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          View saved resources
        </Link>
      </div>
      <p
        aria-live="polite"
        className={
          feedback?.kind === "error" ? "text-sm text-destructive" : "text-sm text-muted-foreground"
        }
      >
        {feedback?.text ?? ""}
      </p>
    </div>
  );
}
