"use client";

import { useParams } from "next/navigation";
import { useId, useState } from "react";

import {
  ConflictState,
  EmptyState,
  ErrorState,
  NotFoundState,
  PageLoading,
} from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RoleGate } from "@/features/consulting/role-gate";
import {
  type DeleteTaskFeedback,
  deleteTaskFeedback,
  nextOrderNo,
} from "@/features/internship-admin/task-management";
import {
  useAdminInternship,
  useArchiveInternship,
  useCloseInternship,
  useCreateTask,
  useDeleteTask,
  useInternshipTasks,
  usePublishInternship,
  useReturnInternshipToDraft,
  useUpdateInternship,
  useUpdateTask,
} from "@/hooks/use-internship";
import { isApiError } from "@/lib/errors/api-error";
import type { Internship, Task } from "@/types/internship";

/** UI-ADM-012 / UI-ADM-013 — programme detail, lifecycle, details edit and tasks. */
export default function AdminInternshipDetailPage() {
  return (
    <RoleGate requiredRole="ROLE_ADMIN">
      <AdminInternshipDetail />
    </RoleGate>
  );
}

function AdminInternshipDetail() {
  const { internshipId } = useParams<{ internshipId: string }>();
  const { data: internship, isPending, isError, error, refetch } = useAdminInternship(internshipId);
  const tasksQuery = useInternshipTasks(internshipId);
  const publish = usePublishInternship(internshipId);
  const close = useCloseInternship(internshipId);
  const archive = useArchiveInternship(internshipId);
  const returnToDraft = useReturnInternshipToDraft(internshipId);
  const createTask = useCreateTask(internshipId);
  const deleteTask = useDeleteTask(internshipId);
  const [conflict, setConflict] = useState(false);
  const [editingDetails, setEditingDetails] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [savedTaskId, setSavedTaskId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [addTaskError, setAddTaskError] = useState<AddTaskError | null>(null);
  // Wave 8H UI-ADM-013 safe-delete: one task at a time is confirmed, and a
  // rejected delete (e.g. 409 history) is explained next to that task.
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<({ taskId: string } & DeleteTaskFeedback) | null>(
    null,
  );

  if (isPending) return <PageLoading />;
  if (isError) {
    return isApiError(error) && error.status === 404 ? (
      <NotFoundState />
    ) : (
      <ErrorState onRetry={() => refetch()} />
    );
  }

  const runTransition = async (fn: () => Promise<unknown>) => {
    setConflict(false);
    setDetailsSaved(false);
    try {
      await fn();
    } catch (err) {
      if (isApiError(err) && err.status === 409) setConflict(true);
    }
  };

  const handleAddTask = async () => {
    // API-TSK-002 returns the programme's complete task list, so the next order
    // is one past the highest existing one (gaps left by deletions are kept).
    const tasks = tasksQuery.data;
    if (!tasks) return;
    setAddTaskError(null);
    try {
      await createTask.mutateAsync({
        title: taskTitle,
        description: taskDescription,
        orderNo: nextOrderNo(tasks),
        requirements: {},
      });
      setTaskTitle("");
      setTaskDescription("");
    } catch (err) {
      // The typed title and description are kept so the task can be re-added.
      setAddTaskError(addTaskErrorFrom(err));
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setDeleteError(null);
    try {
      await deleteTask.mutateAsync(taskId);
      setConfirmDeleteId(null);
    } catch (err) {
      setConfirmDeleteId(null);
      setDeleteError({
        taskId,
        ...deleteTaskFeedback(isApiError(err) ? { status: err.status, message: err.message } : {}),
      });
    }
  };

  const isDraft = internship.status === "DRAFT";

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>{internship.title}</CardTitle>
            <CardDescription>{internship.description}</CardDescription>
          </div>
          <StatusBadge status={internship.status} />
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {conflict && <ConflictState onRefresh={() => refetch()} />}
          <div className="flex flex-wrap gap-2">
            {internship.status === "DRAFT" && (
              <Button
                onClick={() => runTransition(() => publish.mutateAsync(internship.stateVersion))}
                disabled={publish.isPending || editingDetails}
              >
                Publish
              </Button>
            )}
            {internship.status === "PUBLISHED" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => runTransition(() => close.mutateAsync(internship.stateVersion))}
                  disabled={close.isPending}
                >
                  Close
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    runTransition(() => returnToDraft.mutateAsync(internship.stateVersion))
                  }
                  disabled={returnToDraft.isPending}
                >
                  Return to draft
                </Button>
              </>
            )}
            {internship.status === "CLOSED" && (
              <Button
                variant="outline"
                onClick={() => runTransition(() => archive.mutateAsync(internship.stateVersion))}
                disabled={archive.isPending}
              >
                Archive
              </Button>
            )}
            {isDraft && !editingDetails && (
              <Button
                variant="outline"
                onClick={() => {
                  setDetailsSaved(false);
                  setEditingDetails(true);
                }}
              >
                Edit details
              </Button>
            )}
          </div>
          {!isDraft && (
            <p className="text-sm text-muted-foreground">
              Programme details can only be edited while the programme is a draft.
            </p>
          )}
          {detailsSaved && !editingDetails && (
            <p className="text-sm text-muted-foreground" role="status">
              Programme details saved.
            </p>
          )}
          {isDraft && editingDetails && (
            <ProgrammeDetailsForm
              internship={internship}
              onCancel={() => setEditingDetails(false)}
              onSaved={() => {
                setEditingDetails(false);
                setDetailsSaved(true);
              }}
              onRefresh={() => refetch()}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tasks</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {tasksQuery.isPending && <PageLoading />}
          {tasksQuery.isError && <ErrorState onRetry={() => tasksQuery.refetch()} />}
          {!tasksQuery.isPending && !tasksQuery.isError && tasksQuery.data?.length === 0 && (
            <EmptyState title="No tasks yet" />
          )}
          {tasksQuery.data?.map((task) =>
            editingTaskId === task.id ? (
              <TaskEditForm
                key={task.id}
                internshipId={internshipId}
                task={task}
                onCancel={() => setEditingTaskId(null)}
                onSaved={() => {
                  setEditingTaskId(null);
                  setSavedTaskId(task.id);
                }}
                onRefresh={() => tasksQuery.refetch()}
              />
            ) : (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium break-words">{task.title}</p>
                  <p className="text-muted-foreground break-words">{task.description}</p>
                  {savedTaskId === task.id && (
                    <p className="text-muted-foreground" role="status">
                      Task saved.
                    </p>
                  )}
                  {deleteError?.taskId === task.id && (
                    <div className="mt-1 flex flex-wrap items-center gap-2" role="alert">
                      <p className="text-destructive">{deleteError.message}</p>
                      {deleteError.refresh && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteError(null);
                            void tasksQuery.refetch();
                          }}
                        >
                          Refresh tasks
                        </Button>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit task ${task.title}`}
                    onClick={() => {
                      setSavedTaskId(null);
                      setEditingTaskId(task.id);
                    }}
                    disabled={editingTaskId !== null}
                  >
                    Edit
                  </Button>
                  {confirmDeleteId === task.id ? (
                    <>
                      <Button
                        variant="destructive"
                        size="sm"
                        aria-label={`Confirm delete of task ${task.title}`}
                        onClick={() => handleDeleteTask(task.id)}
                        disabled={deleteTask.isPending}
                      >
                        {deleteTask.isPending ? "Deleting…" : "Confirm delete"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deleteTask.isPending}
                      >
                        Keep
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete task ${task.title}`}
                      onClick={() => {
                        setDeleteError(null);
                        setConfirmDeleteId(task.id);
                      }}
                      disabled={deleteTask.isPending || editingTaskId !== null}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            ),
          )}

          <div className="flex flex-col gap-2 border-t pt-3">
            <Input
              placeholder="Task title"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />
            <Textarea
              placeholder="Task description"
              rows={2}
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
            />
            <Button
              onClick={handleAddTask}
              disabled={
                createTask.isPending ||
                !tasksQuery.data ||
                tasksQuery.isFetching ||
                !taskTitle.trim() ||
                !taskDescription.trim()
              }
            >
              {createTask.isPending ? "Adding…" : "Add task"}
            </Button>
            {addTaskError && (
              <div className="flex flex-wrap items-center gap-2 text-sm" role="alert">
                <p className="text-destructive">{addTaskError.message}</p>
                {addTaskError.refresh && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAddTaskError(null);
                      void tasksQuery.refetch();
                    }}
                  >
                    Refresh tasks
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

type AddTaskError = { message: string; refresh: boolean };

/**
 * A 409 means the task list changed (another admin or tab added a task), so
 * the server's message is shown with a deliberate refresh; nothing is retried.
 */
function addTaskErrorFrom(err: unknown): AddTaskError {
  if (isApiError(err) && err.status === 409) {
    return {
      message: `${err.message} Refresh the task list, then add the task again.`,
      refresh: true,
    };
  }
  if (isApiError(err) && err.status === 422) return { message: err.message, refresh: false };
  return { message: "Couldn't add the task. Try again.", refresh: false };
}

type FieldErrors = { title?: string; description?: string; form?: string };

/** Client checks mirror the server's (trimmed, non-empty); the server stays authoritative. */
function validateTitleAndDescription(title: string, description: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!title.trim()) errors.title = "Title is required";
  if (!description.trim()) errors.description = "Description is required";
  return errors;
}

/** Only the fields that changed are sent, so untouched fields are never rewritten. */
function changedFields(
  original: { title: string; description: string },
  title: string,
  description: string,
) {
  const changes: { title?: string; description?: string } = {};
  if (title.trim() !== original.title) changes.title = title.trim();
  if (description.trim() !== original.description) changes.description = description.trim();
  return changes;
}

function serverFieldErrors(err: unknown, fallback: string): FieldErrors {
  if (isApiError(err) && err.status === 422) {
    const errors: FieldErrors = {
      title: err.fieldError("title"),
      description: err.fieldError("description"),
    };
    if (!errors.title && !errors.description) errors.form = err.message;
    return errors;
  }
  return { form: fallback };
}

/**
 * UI-ADM-012 edit (API-INT-004). Title and description are the programme
 * fields this screen manages; requirements, duration and completion criteria
 * have no defined field structure in the contract and are left untouched.
 * The server accepts edits only while DRAFT and at the version last read.
 */
function ProgrammeDetailsForm({
  internship,
  onCancel,
  onSaved,
  onRefresh,
}: {
  internship: Internship;
  onCancel: () => void;
  onSaved: () => void;
  onRefresh: () => void;
}) {
  const update = useUpdateInternship(internship.id);
  const [title, setTitle] = useState(internship.title);
  const [description, setDescription] = useState(internship.description);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [outcome, setOutcome] = useState<"conflict" | "gone" | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  const changes = changedFields(internship, title, description);
  const hasChanges = Object.keys(changes).length > 0;

  const save = async () => {
    setOutcome(null);
    const clientErrors = validateTitleAndDescription(title, description);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0 || !hasChanges) return;
    try {
      await update.mutateAsync({ expectedStateVersion: internship.stateVersion, ...changes });
      onSaved();
    } catch (err) {
      if (isApiError(err) && err.status === 409) setOutcome("conflict");
      else if (isApiError(err) && err.status === 404) setOutcome("gone");
      else setErrors(serverFieldErrors(err, "Couldn't save the programme details. Try again."));
    }
  };

  return (
    <form
      className="flex flex-col gap-3 border-t pt-3"
      aria-label="Edit programme details"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      {outcome === "conflict" && (
        <ConflictState
          onRefresh={() => {
            setOutcome(null);
            onRefresh();
            onCancel();
          }}
        />
      )}
      {outcome === "gone" && (
        <p className="text-sm text-destructive" role="alert">
          This programme is no longer available.
        </p>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor={titleId}>Title</Label>
        <Input
          id={titleId}
          value={title}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${titleId}-error` : undefined}
          onChange={(e) => setTitle(e.target.value)}
        />
        {errors.title && (
          <p id={`${titleId}-error`} className="text-sm text-destructive">
            {errors.title}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={descriptionId}>Description</Label>
        <Textarea
          id={descriptionId}
          rows={4}
          value={description}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
          onChange={(e) => setDescription(e.target.value)}
        />
        {errors.description && (
          <p id={`${descriptionId}-error`} className="text-sm text-destructive">
            {errors.description}
          </p>
        )}
      </div>
      {errors.form && (
        <p className="text-sm text-destructive" role="alert">
          {errors.form}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={update.isPending || !hasChanges || outcome !== null}>
          {update.isPending ? "Saving…" : "Save details"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={update.isPending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

/**
 * UI-ADM-013 edit (API-TSK-003). Title and description only, matching the
 * create form: the order number is assigned on create, and requirements
 * have no defined field structure in the contract.
 */
function TaskEditForm({
  internshipId,
  task,
  onCancel,
  onSaved,
  onRefresh,
}: {
  internshipId: string;
  task: Task;
  onCancel: () => void;
  onSaved: () => void;
  onRefresh: () => void;
}) {
  const update = useUpdateTask(internshipId);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [gone, setGone] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  const changes = changedFields(task, title, description);
  const hasChanges = Object.keys(changes).length > 0;

  const save = async () => {
    const clientErrors = validateTitleAndDescription(title, description);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0 || !hasChanges) return;
    try {
      await update.mutateAsync({ taskId: task.id, input: changes });
      onSaved();
    } catch (err) {
      if (isApiError(err) && err.status === 404) setGone(true);
      // 409: the task now has assignments or submissions, so its definition is
      // frozen (Wave 7U). Show the server's reason; the typed values are kept.
      else if (isApiError(err) && err.status === 409) setErrors({ form: err.message });
      else setErrors(serverFieldErrors(err, "Couldn't save the task. Try again."));
    }
  };

  return (
    <form
      className="flex flex-col gap-3 rounded-lg border p-3 text-sm"
      aria-label={`Edit task ${task.title}`}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      {gone && (
        <div className="flex flex-wrap items-center gap-2" role="alert">
          <p className="text-destructive">This task no longer exists.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onRefresh();
              onCancel();
            }}
          >
            Refresh tasks
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor={titleId}>Task title</Label>
        <Input
          id={titleId}
          value={title}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${titleId}-error` : undefined}
          onChange={(e) => setTitle(e.target.value)}
        />
        {errors.title && (
          <p id={`${titleId}-error`} className="text-destructive">
            {errors.title}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={descriptionId}>Task description</Label>
        <Textarea
          id={descriptionId}
          rows={3}
          value={description}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
          onChange={(e) => setDescription(e.target.value)}
        />
        {errors.description && (
          <p id={`${descriptionId}-error`} className="text-destructive">
            {errors.description}
          </p>
        )}
      </div>
      {errors.form && (
        <p className="text-destructive" role="alert">
          {errors.form}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={update.isPending || !hasChanges || gone}>
          {update.isPending ? "Saving…" : "Save task"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={update.isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
