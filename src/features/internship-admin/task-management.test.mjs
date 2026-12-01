// Wave 8H task management helpers.
//   node --test src/features/internship-admin/task-management.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { deleteTaskFeedback, nextOrderNo } from "./task-management.ts";

describe("deleteTaskFeedback", () => {
  it("explains a history-blocked delete with the server's message", () => {
    const feedback = deleteTaskFeedback({
      status: 409,
      message: "This task has assignments or submissions and cannot be deleted.",
    });
    assert.match(
      feedback.message,
      /^This task has assignments or submissions and cannot be deleted\./,
    );
    assert.match(feedback.message, /preserve their history/);
    assert.equal(feedback.refresh, false);
  });

  it("offers a refresh for a task that is already gone", () => {
    assert.deepEqual(deleteTaskFeedback({ status: 404 }), {
      message: "This task no longer exists. Refresh the task list.",
      refresh: true,
    });
  });

  it("falls back to a retryable message for anything else", () => {
    for (const failure of [{ status: 500 }, {}, { status: 503, message: "x" }]) {
      assert.equal(deleteTaskFeedback(failure).message, "Couldn't delete the task. Try again.");
    }
  });
});

describe("nextOrderNo", () => {
  it("is 0 for an empty programme and one past the highest otherwise", () => {
    assert.equal(nextOrderNo([]), 0);
    assert.equal(nextOrderNo([{ orderNo: 0 }, { orderNo: 7 }, { orderNo: 3 }]), 8);
  });
});

describe("assignmentResultMessage", () => {
  it("reports created and already-assigned tasks truthfully", async () => {
    const { assignmentResultMessage } = await import("./task-management.ts");
    assert.equal(assignmentResultMessage(2, 2), "2 tasks assigned.");
    assert.equal(assignmentResultMessage(1, 1), "1 task assigned.");
    assert.equal(
      assignmentResultMessage(3, 1),
      "1 task assigned. 2 already assigned and left unchanged.",
    );
    assert.equal(
      assignmentResultMessage(2, 0),
      "No new tasks were assigned: the selected tasks were already assigned.",
    );
  });
});
