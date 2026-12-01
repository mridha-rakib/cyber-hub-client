/**
 * Wave 8H UI-ADM-013 task management helpers (pure; runs under `node --test`).
 * The API stays authoritative: these only shape user-facing feedback.
 */

export interface RequestFailure {
  status?: number | null;
  message?: string;
}

export interface DeleteTaskFeedback {
  message: string;
  /** True when re-reading the task list is the useful next step. */
  refresh: boolean;
}

/**
 * API-TSK-004 rejects a task that has assignments or submissions with 409
 * (its definition is history). That is an expected rule, so it is explained
 * in place, with the server's own sentence, instead of a generic error.
 */
export function deleteTaskFeedback(failure: RequestFailure): DeleteTaskFeedback {
  if (failure.status === 409) {
    return {
      message: `${failure.message ?? "This task can no longer be deleted."} Tasks that learners have been assigned or have submitted work for are kept to preserve their history.`,
      refresh: false,
    };
  }
  if (failure.status === 404) {
    return {
      message: "This task no longer exists. Refresh the task list.",
      refresh: true,
    };
  }
  return { message: "Couldn't delete the task. Try again.", refresh: false };
}

/** One past the highest existing order number; 0 for an empty programme. */
export function nextOrderNo(tasks: readonly { orderNo: number }[]): number {
  return tasks.length === 0 ? 0 : Math.max(...tasks.map((task) => task.orderNo)) + 1;
}

/**
 * API-ENR-004 ignores tasks already assigned to the enrollment (idempotent)
 * and returns only the newly created assignments, so the message reports what
 * actually happened rather than echoing the selection.
 */
export function assignmentResultMessage(selected: number, created: number): string {
  if (created === 0) return "No new tasks were assigned: the selected tasks were already assigned.";
  const noun = created === 1 ? "task" : "tasks";
  const skipped = selected - created;
  return skipped > 0
    ? `${created} ${noun} assigned. ${skipped} already assigned and left unchanged.`
    : `${created} ${noun} assigned.`;
}
