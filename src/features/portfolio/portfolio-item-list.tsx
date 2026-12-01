"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  buildPatch,
  type Draft,
  type EditableField,
  fieldError,
  findInvalidField,
  planMove,
  type SortOrderUpdate,
  sortForDisplay,
  toDraft,
} from "@/features/portfolio/portfolio-editing";
import { handleError } from "@/lib/errors";

export interface EditorField extends EditableField {
  label: string;
  multiline?: boolean;
}

type Feedback = { kind: "success" | "error"; text: string } | null;

interface PortfolioItemListProps<T extends { id: string; isPublic: boolean; sortOrder: number }> {
  /** Accessible noun for the item type, e.g. "project". */
  noun: string;
  items: readonly T[];
  fields: readonly EditorField[];
  renderLabel: (item: T) => string;
  renderDetail?: (item: T) => string | null;
  getTieBreak?: (item: T) => string | undefined;
  /** True while the portfolio is being re-read; ordering waits for fresh data. */
  isRefreshing: boolean;
  onSaveFields: (id: string, patch: Record<string, string | string[]>) => Promise<unknown>;
  onTogglePublic: (item: T) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  onSaveOrder: (updates: SortOrderUpdate[]) => Promise<unknown>;
}

/**
 * Wave 7X Portfolio item list: edit approved fields, toggle consent, remove,
 * and move up/down. Edits send only changed content fields; moves send only
 * `sortOrder`. Success is reported only after the server confirms, and a
 * failed edit keeps the learner's typed values.
 */
export function PortfolioItemList<T extends { id: string; isPublic: boolean; sortOrder: number }>({
  noun,
  items,
  fields,
  renderLabel,
  renderDetail,
  getTieBreak,
  isRefreshing,
  onSaveFields,
  onTogglePublic,
  onDelete,
  onSaveOrder,
}: PortfolioItemListProps<T>) {
  const formId = useId();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const ordered = sortForDisplay(items, (item) => item.id, getTieBreak);
  const busy = pendingId !== null || reordering;

  const run = async (id: string | null, action: () => Promise<unknown>, success: string) => {
    setFeedback(null);
    setPendingId(id ?? "__list__");
    try {
      await action();
      setFeedback({ kind: "success", text: success });
      return true;
    } catch (error) {
      setFeedback({ kind: "error", text: handleError(error).message });
      return false;
    } finally {
      setPendingId(null);
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    const updates = planMove(ordered, index, direction, (item) => item.id);
    if (!updates || updates.length === 0) return;
    setFeedback(null);
    setReordering(true);
    try {
      await onSaveOrder(updates);
      setFeedback({ kind: "success", text: "Order saved." });
    } catch {
      setFeedback({
        kind: "error",
        text: "Couldn't save the new order. The list shows the order that is currently saved.",
      });
    } finally {
      setReordering(false);
    }
  };

  if (ordered.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing added yet.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {ordered.map((item, index) => {
          const label = renderLabel(item);
          const detail = renderDetail?.(item);
          const isEditing = editingId === item.id;
          const invalidField = isEditing ? findInvalidField(draft, fields) : null;
          return (
            <li key={item.id} className="flex flex-col gap-2 rounded-lg border p-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-words">{label}</p>
                  {detail && <p className="break-words text-muted-foreground">{detail}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Move ${noun} "${label}" up`}
                    disabled={busy || isRefreshing || index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Move ${noun} "${label}" down`}
                    disabled={busy || isRefreshing || index === ordered.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown />
                  </Button>
                  <label
                    htmlFor={`item-public-${item.id}`}
                    className="flex items-center gap-1.5 px-1 text-xs text-muted-foreground"
                  >
                    <Checkbox
                      id={`item-public-${item.id}`}
                      checked={item.isPublic}
                      disabled={busy}
                      onCheckedChange={() =>
                        run(
                          item.id,
                          () => onTogglePublic(item),
                          item.isPublic ? "Set to private." : "Set to public.",
                        )
                      }
                    />
                    Public
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    aria-expanded={isEditing}
                    onClick={() => {
                      setFeedback(null);
                      if (isEditing) {
                        setEditingId(null);
                      } else {
                        setEditingId(item.id);
                        setDraft(toDraft(item as Record<string, unknown>, fields));
                      }
                    }}
                  >
                    {isEditing ? "Cancel" : "Edit"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    onClick={async () => {
                      const removed = await run(item.id, () => onDelete(item.id), "Removed.");
                      if (removed && isEditing) setEditingId(null);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </div>

              {isEditing && (
                <form
                  className="flex flex-col gap-2 border-t pt-2"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    if (invalidField) return;
                    const patch = buildPatch(item as Record<string, unknown>, draft, fields);
                    if (Object.keys(patch).length === 0) {
                      setFeedback({ kind: "success", text: "No changes to save." });
                      return;
                    }
                    const saved = await run(item.id, () => onSaveFields(item.id, patch), "Saved.");
                    // On failure the editor stays open with the typed values.
                    if (saved) setEditingId(null);
                  }}
                >
                  {fields.map((field) => {
                    const inputId = `${formId}-${item.id}-${field.key}`;
                    const value = draft[field.key] ?? "";
                    const onChange = (next: string) =>
                      setDraft((current) => ({ ...current, [field.key]: next }));
                    return (
                      <div key={field.key} className="flex flex-col gap-1">
                        <Label htmlFor={inputId}>
                          {field.label}
                          {field.kind === "list" && (
                            <span className="font-normal text-muted-foreground">
                              {" "}
                              (one per line)
                            </span>
                          )}
                        </Label>
                        {field.multiline || field.kind === "list" ? (
                          <Textarea
                            id={inputId}
                            value={value}
                            rows={3}
                            aria-invalid={invalidField === field.key || undefined}
                            aria-describedby={
                              invalidField === field.key ? `${inputId}-error` : undefined
                            }
                            onChange={(e) => onChange(e.target.value)}
                          />
                        ) : (
                          <Input
                            id={inputId}
                            value={value}
                            aria-invalid={invalidField === field.key || undefined}
                            aria-describedby={
                              invalidField === field.key ? `${inputId}-error` : undefined
                            }
                            onChange={(e) => onChange(e.target.value)}
                          />
                        )}
                        {invalidField === field.key && (
                          <p id={`${inputId}-error`} className="text-xs text-destructive">
                            {fieldError(draft, field)}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={busy || invalidField !== null}>
                      {pendingId === item.id ? "Saving…" : "Save"}
                    </Button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ol>
      <p
        aria-live="polite"
        role={feedback?.kind === "error" ? "alert" : undefined}
        className={
          feedback?.kind === "error"
            ? "text-sm text-destructive"
            : "text-sm text-muted-foreground empty:hidden"
        }
      >
        {feedback?.text ?? ""}
      </p>
    </div>
  );
}
