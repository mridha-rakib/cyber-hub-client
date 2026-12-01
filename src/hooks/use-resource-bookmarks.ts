"use client";

import {
  type InfiniteData,
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useCursorPagination } from "@/hooks/use-cursor-pagination";
import { type ResourceBookmarkListParams, resourceService } from "@/services/resource.service";
import type { CursorPage } from "@/types/api";
import type { ResourceBookmark } from "@/types/resource";

/**
 * Wave 7G learner bookmark queries (API-RES-003/004/005). Kept apart from
 * the public `resourceKeys` namespace: this is per-learner data, and sign-out
 * already removes it with every other cached query (`queryClient.clear()`).
 */
export const resourceBookmarkKeys = {
  all: ["me", "resource-bookmarks"] as const,
  lists: () => [...resourceBookmarkKeys.all, "list"] as const,
  saved: (resourceId: string) => [...resourceBookmarkKeys.all, "saved", resourceId] as const,
};

/** The definitive saved state of one resource, known only after a completed lookup. */
export interface SavedState {
  saved: boolean;
  bookmarkedAt: string | null;
}

/** API-DEC-006 maximum page size; the detail-page lookup uses it (owner decision D3). */
const LOOKUP_PAGE_SIZE = 100;
/** Hard stop so a misbehaving continuation can never page forever (10,000 bookmarks). */
const LOOKUP_MAX_PAGES = 100;

// --- Saved Resources list (UI-LRN-002) -----------------------------------

export function useOwnBookmarks(options: { enabled?: boolean } = {}) {
  return useCursorPagination<ResourceBookmark, ResourceBookmarkListParams>(
    resourceBookmarkKeys.lists(),
    { limit: 24 },
    (params) => resourceService.listBookmarks(params),
    options,
  );
}

// --- Saved state on Resource Detail (UI-PUB-003, D3) ----------------------

/**
 * Pages through API-RES-003 (limit 100) until the resource is found or the
 * list ends. Cached list pages are checked first. A repeated or missing
 * continuation cursor, or too many pages, is an error — never "not saved".
 * The abort signal stops the lookup when the query is cancelled (resource
 * change or unmount).
 */
async function lookUpSavedState(
  queryClient: QueryClient,
  resourceId: string,
  signal: AbortSignal,
): Promise<SavedState> {
  const cached = queryClient.getQueriesData<InfiniteData<CursorPage<ResourceBookmark>>>({
    queryKey: resourceBookmarkKeys.lists(),
  });
  for (const [, data] of cached) {
    const match = data?.pages
      .flatMap((page) => page.data)
      .find((item) => item.resource.id === resourceId);
    if (match) return { saved: true, bookmarkedAt: match.bookmarkedAt };
  }

  const seenCursors = new Set<string>();
  let cursor: string | undefined;
  for (let pageCount = 0; pageCount < LOOKUP_MAX_PAGES; pageCount++) {
    const page = await resourceService.listBookmarks(
      { limit: LOOKUP_PAGE_SIZE, ...(cursor === undefined ? {} : { cursor }) },
      { signal },
    );
    const match = page.data.find((item) => item.resource.id === resourceId);
    if (match) return { saved: true, bookmarkedAt: match.bookmarkedAt };
    if (!page.meta.page.hasMore) return { saved: false, bookmarkedAt: null };

    const nextCursor = page.meta.page.nextCursor;
    if (!nextCursor || seenCursors.has(nextCursor)) {
      throw new Error("Unable to check whether this resource is saved.");
    }
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }
  throw new Error("Unable to check whether this resource is saved.");
}

export function useResourceSavedState(resourceId: string, options: { enabled: boolean }) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: resourceBookmarkKeys.saved(resourceId),
    queryFn: ({ signal }) => lookUpSavedState(queryClient, resourceId, signal),
    enabled: options.enabled && Boolean(resourceId),
    // The state is adopted from each confirmed mutation, so the lookup does
    // not need to repeat on every remount within the stale window.
    staleTime: 60 * 1000,
  });
}

// --- Mutations ---------------------------------------------------------------

/**
 * Adopts the server-confirmed state for this resource, then refreshes every
 * saved list. Nothing is changed before the server confirms (no optimistic
 * update).
 */
async function adoptSavedState(queryClient: QueryClient, resourceId: string, state: SavedState) {
  queryClient.setQueryData<SavedState>(resourceBookmarkKeys.saved(resourceId), state);
  await queryClient.invalidateQueries({ queryKey: resourceBookmarkKeys.lists() });
}

export function useSaveBookmark(resourceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { inlineErrors: true },
    mutationFn: () => resourceService.saveBookmark(resourceId),
    onSuccess: (saved) =>
      adoptSavedState(queryClient, resourceId, { saved: true, bookmarkedAt: saved.bookmarkedAt }),
  });
}

export function useRemoveBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { inlineErrors: true },
    mutationFn: (resourceId: string) => resourceService.removeBookmark(resourceId),
    onSuccess: (_data, resourceId) =>
      adoptSavedState(queryClient, resourceId, { saved: false, bookmarkedAt: null }),
  });
}
