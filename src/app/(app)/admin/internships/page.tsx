"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { LoadMore } from "@/components/common/load-more";
import { EmptyState, ErrorState, PageLoading } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { flattenCursorPages } from "@/hooks/use-cursor-pagination";
import { useAdminInternshipPages, useCreateInternship } from "@/hooks/use-internship";

const STATUSES = ["DRAFT", "PUBLISHED", "CLOSED", "ARCHIVED"] as const;
const selectClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

/**
 * UI-ADM-012 Internship Programmes (API-INT-009/003). Wave 8H: every
 * programme is reachable through status/title filters and "Load more"
 * (newest first), instead of only the first page.
 */
export default function AdminInternshipsPage() {
  const ids = useId();
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const pages = useAdminInternshipPages({
    limit: 25,
    ...(status ? { status } : {}),
    ...(appliedQuery ? { q: appliedQuery } : {}),
  });
  const internships = flattenCursorPages(pages.data);
  const filtered = status !== "" || appliedQuery !== "";

  const createInternship = useCreateInternship();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  const handleCreate = async () => {
    setCreateError(null);
    try {
      await createInternship.mutateAsync({
        title,
        description,
        requirements: {},
        duration: {},
        completionCriteria: [],
      });
      setTitle("");
      setDescription("");
      setShowForm(false);
    } catch {
      // The typed title and description are kept; the toast carries the detail.
      setCreateError("The programme was not created. Check the details and try again.");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Internship Programmes</h1>
        <Button onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "New programme"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">New programme</CardTitle>
            <CardDescription>Created as DRAFT — publish it separately when ready.</CardDescription>
          </CardHeader>
          <div className="flex flex-col gap-3 px-4 pb-4">
            <Input
              placeholder="Title"
              aria-label="Programme title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              placeholder="Description"
              aria-label="Programme description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button
              onClick={handleCreate}
              disabled={createInternship.isPending || !title.trim() || !description.trim()}
            >
              {createInternship.isPending ? "Creating…" : "Create draft"}
            </Button>
            {createError && (
              <p className="text-sm text-destructive" role="alert">
                {createError}
              </p>
            )}
          </div>
        </Card>
      )}

      <form
        className="grid gap-3 rounded-xl border p-3 sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-end"
        aria-label="Filter programmes"
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedQuery(query.trim());
        }}
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${ids}-status`}>Status</Label>
          <select
            id={`${ids}-status`}
            className={selectClassName}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {value.charAt(0) + value.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${ids}-q`}>Title contains</Label>
          <Input
            id={`${ids}-q`}
            type="search"
            maxLength={100}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="outline">
            Search
          </Button>
          {filtered && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setStatus("");
                setQuery("");
                setAppliedQuery("");
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </form>

      {pages.isPending && <PageLoading />}
      {pages.isError && !pages.data && <ErrorState onRetry={() => pages.refetch()} />}
      {pages.data && internships.length === 0 && (
        <EmptyState
          title={filtered ? "No programmes match these filters" : "No programmes yet"}
          description={filtered ? "Change or clear the filters." : "Create one to get started."}
        />
      )}
      {internships.map((internship) => (
        <Link key={internship.id} href={`/admin/internships/${internship.id}`}>
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">{internship.title}</CardTitle>
                <CardDescription className="line-clamp-1">{internship.description}</CardDescription>
              </div>
              <StatusBadge status={internship.status} />
            </CardHeader>
          </Card>
        </Link>
      ))}
      {pages.data && (
        <LoadMore
          hasMore={Boolean(pages.hasNextPage)}
          isLoading={pages.isFetchingNextPage}
          isError={pages.isFetchNextPageError}
          onLoadMore={() => pages.fetchNextPage()}
          onRetry={() => pages.fetchNextPage()}
        />
      )}
    </div>
  );
}
