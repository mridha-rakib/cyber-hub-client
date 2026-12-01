import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Page intro. Renders the page's only <h1>. */
export function PageHero({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  actions,
  aside,
}: {
  eyebrow?: string;
  eyebrowIcon?: LucideIcon;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="border-b">
      <div
        className={cn(
          "mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20",
          aside && "lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center lg:gap-14",
        )}
      >
        <div>
          {eyebrow && (
            <p className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
              {EyebrowIcon && <EyebrowIcon className="size-3.5" aria-hidden="true" />}
              {eyebrow}
            </p>
          )}
          <h1 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
            {title}
          </h1>
          {description && (
            <div className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
              {description}
            </div>
          )}
          {actions && <div className="mt-8">{actions}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}

/** A titled page section. Renders an <h2>. */
export function Section({
  title,
  description,
  muted = false,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  muted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(muted && "border-y bg-muted/30")}>
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-2 leading-7 text-muted-foreground">{description}</p>}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export interface FeatureItem {
  title: string;
  description: string;
  icon: LucideIcon;
  /** When set, the whole card is a link to this route. */
  href?: string;
}

/** Card grid. Titles render as <h3>. */
export function FeatureGrid({ items }: { items: FeatureItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.title}>
          {item.href ? (
            <Link
              href={item.href}
              className="group block h-full rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <FeatureCard item={item} linked />
            </Link>
          ) : (
            <FeatureCard item={item} />
          )}
        </li>
      ))}
    </ul>
  );
}

function FeatureCard({ item, linked = false }: { item: FeatureItem; linked?: boolean }) {
  const Icon = item.icon;
  return (
    <Card
      className={cn(
        "h-full gap-3 py-5 [--card-spacing:--spacing(5)]",
        linked && "transition-colors group-hover:bg-muted/50",
      )}
    >
      <CardContent className="space-y-3">
        <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="flex items-center gap-1.5 font-medium">
            {item.title}
            {linked && (
              <ArrowRight
                className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            )}
          </h3>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/** Numbered steps. Step titles render as <h3>. */
export function StepList({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {steps.map((step, index) => (
        <li key={step.title}>
          <Card className="h-full gap-3 py-5 [--card-spacing:--spacing(5)]">
            <CardContent className="flex gap-3.5">
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-medium">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.body}</p>
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ol>
  );
}

/** Highlighted notice box. The title renders as <h2> or <h3>. */
export function Notice({
  icon: Icon,
  title,
  headingLevel = 3,
  children,
}: {
  icon: LucideIcon;
  title: string;
  headingLevel?: 2 | 3;
  children: React.ReactNode;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Card className="h-fit gap-3 py-6 [--card-spacing:--spacing(6)]">
      <CardContent>
        <Heading className="flex items-center gap-2 font-medium">
          <Icon className="size-4 shrink-0" aria-hidden="true" /> {title}
        </Heading>
        <div className="mt-3 text-sm leading-6 text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}

/** Closing call-to-action band. Renders an <h2>. */
export function CtaBand({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions: React.ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-14 text-center sm:px-6 sm:py-20">
      <h2 className="text-2xl font-semibold tracking-tight text-balance">{title}</h2>
      {description && (
        <p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">{description}</p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
    </section>
  );
}
