/**
 * Pure Portfolio editing helpers (Wave 7X). No imports, so the unit tests can
 * run them directly with Node's built-in test runner.
 *
 * Ordering: the backend orders items by `sortOrder` only, and every create
 * defaults to 0, so ties are common. Display order breaks ties by creation
 * time (when the item type has one) and then by id, so the list never jumps
 * between reloads. A move renumbers the displayed list to 0..n-1 and returns
 * only the items whose `sortOrder` actually changes; persisting those gives a
 * tie-free order that survives a reload.
 */

export interface Orderable {
  sortOrder: number;
}

export interface SortOrderUpdate {
  id: string;
  sortOrder: number;
}

function compareText(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** Stable display order: sortOrder, then the tie-break key, then id. */
export function sortForDisplay<T extends Orderable>(
  items: readonly T[],
  getId: (item: T) => string,
  getTieBreak?: (item: T) => string | undefined,
): T[] {
  return [...items].sort(
    (a, b) =>
      a.sortOrder - b.sortOrder ||
      compareText(getTieBreak?.(a) ?? "", getTieBreak?.(b) ?? "") ||
      compareText(getId(a), getId(b)),
  );
}

/**
 * Plans moving the item at `index` of an already display-ordered list one
 * place up (-1) or down (+1). Returns null at a boundary or for a bad index.
 */
export function planMove<T extends Orderable>(
  ordered: readonly T[],
  index: number,
  direction: -1 | 1,
  getId: (item: T) => string,
): SortOrderUpdate[] | null {
  const target = index + direction;
  if (!Number.isInteger(index) || index < 0 || index >= ordered.length) return null;
  if (target < 0 || target >= ordered.length) return null;
  const next = [...ordered];
  [next[index], next[target]] = [next[target], next[index]];
  const updates: SortOrderUpdate[] = [];
  next.forEach((item, position) => {
    if (item.sortOrder !== position) updates.push({ id: getId(item), sortOrder: position });
  });
  return updates;
}

/** The sortOrder for a newly created item so it lands at the end of the list. */
export function nextSortOrder(items: readonly Orderable[]): number {
  if (items.length === 0) return 0;
  return Math.max(...items.map((item) => item.sortOrder)) + 1;
}

// --- Field editing ------------------------------------------------------------

export type EditableFieldKind = "required-text" | "optional-text" | "list";

export interface EditableField {
  key: string;
  kind: EditableFieldKind;
  /** Wave 8H: the value (or each list entry) must be a safe http(s) URL. */
  format?: "url";
}

/** Mirrors the API rule (Wave 8H P2): absolute http(s), host, no user-info, at most 2048. */
export const PORTFOLIO_URL_MAX_LENGTH = 2048;
export function isSafeHttpUrl(value: string): boolean {
  if (value.length > PORTFOLIO_URL_MAX_LENGTH) return false;
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.hostname.length > 0 &&
      url.username === "" &&
      url.password === ""
    );
  } catch {
    return false;
  }
}

/** href for a stored link, or null when it must be shown as plain text (never an executable URL). */
export function safeHref(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return isSafeHttpUrl(trimmed) ? trimmed : null;
}

export const URL_FIELD_MESSAGE = "Enter a full web address starting with https:// or http://.";

export type Draft = Record<string, string>;

/** Splits a one-per-line list, trimming entries and dropping blank lines. */
export function parseList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

/** Builds the editor's initial text values from the persisted item. */
export function toDraft(item: Record<string, unknown>, fields: readonly EditableField[]): Draft {
  const draft: Draft = {};
  for (const field of fields) {
    const value = item[field.key];
    if (field.kind === "list") {
      draft[field.key] = Array.isArray(value) ? value.join("\n") : "";
    } else {
      draft[field.key] = typeof value === "string" ? value : "";
    }
  }
  return draft;
}

/** The validation message for one field, or null when it is valid. */
export function fieldError(draft: Draft, field: EditableField & { label?: string }): string | null {
  const raw = draft[field.key] ?? "";
  if (field.kind === "required-text" && raw.trim().length === 0) {
    return `${field.label ?? "This field"} is required.`;
  }
  if (field.format === "url") {
    const values = field.kind === "list" ? parseList(raw) : [raw.trim()].filter(Boolean);
    if (values.some((value) => !isSafeHttpUrl(value))) return URL_FIELD_MESSAGE;
  }
  return null;
}

/** Returns the key of the first invalid field, or null when the draft is valid. */
export function findInvalidField(draft: Draft, fields: readonly EditableField[]): string | null {
  for (const field of fields) {
    if (fieldError(draft, field) !== null) return field.key;
  }
  return null;
}

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((entry, i) => entry === b[i]);
}

/**
 * The partial-update body for an edit: only fields whose value changed.
 * Never includes isPublic or sortOrder, so content edits can't change
 * consent or order. An optional field cleared by the user is sent as ""
 * (the update schemas accept a string, not null).
 */
export function buildPatch(
  item: Record<string, unknown>,
  draft: Draft,
  fields: readonly EditableField[],
): Record<string, string | string[]> {
  const patch: Record<string, string | string[]> = {};
  for (const field of fields) {
    const original = item[field.key];
    const raw = draft[field.key] ?? "";
    if (field.kind === "list") {
      const next = parseList(raw);
      const previous = Array.isArray(original) ? (original as string[]) : [];
      if (!sameList(next, previous)) patch[field.key] = next;
      continue;
    }
    const next = raw.trim();
    const previous = typeof original === "string" ? original : "";
    if (next !== previous) patch[field.key] = next;
  }
  return patch;
}
