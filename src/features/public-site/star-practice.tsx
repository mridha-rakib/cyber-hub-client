"use client";

import { Check, Copy, RotateCcw } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  countWords,
  STAR_FIELDS,
  type StarDraft,
  starAsText,
  starChecklist,
} from "./career-guidance";

const EMPTY: StarDraft = { situation: "", task: "", action: "", result: "" };

/**
 * FR-LRN-024 STAR practice worksheet. Entirely in the browser: nothing is
 * sent to ByteMedic or stored (not even in browser storage), and the answer
 * is not assessed or scored. The checklist only reports structure.
 */
export function StarPractice() {
  const ids = useId();
  const [draft, setDraft] = useState<StarDraft>(EMPTY);
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const check = starChecklist(draft);
  const started = check.totalWords > 0;

  async function copy() {
    try {
      await navigator.clipboard.writeText(starAsText(draft));
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <form
      className="grid gap-5 rounded-xl border p-5"
      aria-label="STAR practice worksheet"
      onSubmit={(event) => event.preventDefault()}
    >
      <p className="text-sm leading-6 text-muted-foreground">
        Pick a question, for example &ldquo;Tell me about a time you found a security
        problem&rdquo;, and draft your answer below. What you type stays in this browser tab and is
        cleared when you leave the page.
      </p>
      {STAR_FIELDS.map((field) => (
        <div key={field.key} className="grid gap-1.5">
          <Label htmlFor={`${ids}-${field.key}`}>{field.label}</Label>
          <p id={`${ids}-${field.key}-hint`} className="text-xs text-muted-foreground">
            {field.hint} · {countWords(draft[field.key])} words
          </p>
          <Textarea
            id={`${ids}-${field.key}`}
            aria-describedby={`${ids}-${field.key}-hint`}
            rows={field.key === "action" ? 5 : 3}
            value={draft[field.key]}
            onChange={(event) => {
              setCopied("idle");
              setDraft((current) => ({ ...current, [field.key]: event.target.value }));
            }}
          />
        </div>
      ))}

      <div aria-live="polite" className="rounded-lg bg-muted/50 p-4 text-sm leading-6">
        {started ? (
          <ul className="list-disc space-y-1 pl-5">
            <li>
              {check.missing.length === 0
                ? "All four parts have content."
                : `Still empty: ${check.missing
                    .map((key) => STAR_FIELDS.find((field) => field.key === key)?.label)
                    .join(", ")}.`}
            </li>
            <li>
              {check.actionIsLongest
                ? "Action is the longest part, which keeps the focus on what you did."
                : "Consider making Action the longest part: it is where you show what you did."}
            </li>
            <li>{check.totalWords} words in total.</li>
          </ul>
        ) : (
          <p className="text-muted-foreground">
            A structure checklist appears once you start typing.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" onClick={copy} disabled={!started}>
          {copied === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied === "copied" ? "Copied" : "Copy answer"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setDraft(EMPTY);
            setCopied("idle");
          }}
          disabled={!started}
        >
          <RotateCcw aria-hidden="true" /> Clear
        </Button>
        {copied === "failed" && (
          <p role="alert" className="text-sm text-destructive">
            Copying is not available in this browser. Select the text and copy it instead.
          </p>
        )}
      </div>
    </form>
  );
}
