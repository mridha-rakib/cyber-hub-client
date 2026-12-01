"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { countFaqItems, FAQ_SECTIONS, filterFaq } from "./faq-content";

/**
 * UI-PUB-023 FAQ. Native <details>/<summary> disclosure widgets: keyboard
 * operable (Enter/Space), announced as expandable by screen readers and
 * usable before JavaScript loads. The search box only filters the list.
 */
export function FaqList() {
  const ids = useId();
  const [query, setQuery] = useState("");
  const sections = filterFaq(FAQ_SECTIONS, query);
  const total = countFaqItems(sections);
  const searching = query.trim() !== "";

  return (
    <div className="grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
      <nav aria-label="FAQ topics" className="lg:sticky lg:top-6 lg:self-start">
        <h2 className="text-sm font-medium">Topics</h2>
        <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {FAQ_SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#faq-${section.id}`}
                className="inline-flex rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 max-lg:rounded-full max-lg:border max-lg:px-3 max-lg:py-1"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        <div className="grid max-w-md gap-1.5">
          <Label htmlFor={`${ids}-search`}>Search the FAQ</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={`${ids}-search`}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-8"
              aria-describedby={`${ids}-count`}
            />
          </div>
          <p id={`${ids}-count`} aria-live="polite" className="text-xs text-muted-foreground">
            {searching
              ? `${total} ${total === 1 ? "question matches" : "questions match"} your search.`
              : `${total} questions in ${sections.length} topics.`}
          </p>
        </div>

        {sections.length === 0 ? (
          <p className="mt-8 rounded-xl border p-6 text-sm text-muted-foreground">
            No questions match &ldquo;{query.trim()}&rdquo;. Try a different word, or see the{" "}
            <Link href="/contact" className="underline underline-offset-4">
              Contact page
            </Link>
            .
          </p>
        ) : (
          <div className="mt-8 grid gap-10">
            {sections.map((section) => (
              <section key={section.id} id={`faq-${section.id}`} className="scroll-mt-6">
                <h2 className="text-xl font-semibold tracking-tight">{section.title}</h2>
                <div className="mt-4 divide-y rounded-xl border">
                  {section.items.map((item) => (
                    <details
                      key={item.id}
                      id={`faq-q-${item.id}`}
                      open={searching}
                      className="group"
                    >
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-xl px-4 py-3.5 font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                        <span>{item.question}</span>
                        <span
                          aria-hidden="true"
                          className="mt-0.5 text-muted-foreground transition-transform group-open:rotate-45"
                        >
                          +
                        </span>
                      </summary>
                      <div className="space-y-3 px-4 pb-4 text-sm leading-6 text-muted-foreground">
                        {item.answer.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        {item.links && (
                          <ul className="flex flex-wrap gap-x-4 gap-y-1">
                            {item.links.map((link) => (
                              <li key={link.href}>
                                <Link
                                  href={link.href}
                                  className="font-medium text-foreground underline underline-offset-4"
                                >
                                  {link.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
