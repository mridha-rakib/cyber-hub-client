"use client";

import { ArrowRight, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDonationCheckout } from "@/hooks/use-donations";
import { isApiError } from "@/lib/errors/api-error";
import { cn } from "@/lib/utils";
import {
  amountError,
  confirmationTokenKey,
  DONATION_CURRENCY,
  DONATION_PRESETS,
  isTrustedCheckoutUrl,
  minorToDecimal,
  parseAmountToMinor,
} from "./donation-model";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * UI-PUB-021 (Wave 8E). Starts a one-time, Stripe-hosted checkout in USD.
 * The same Idempotency-Key is reused while the form is unchanged, so a retry
 * after a network error can never create a second donation or session.
 */
export function DonateForm() {
  const ids = useId();
  const router = useRouter();
  const checkout = useDonationCheckout();
  const [amount, setAmount] = useState("25");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [touched, setTouched] = useState(false);
  const [failure, setFailure] = useState<{ title: string; description: string } | null>(null);
  const attempt = useRef<{ key: string; fingerprint: string } | null>(null);

  const amountProblem = amountError(amount);
  const emailProblem =
    donorEmail.trim() && !EMAIL.test(donorEmail.trim()) ? "Enter a valid email address." : null;
  const presetSelected = (preset: number) => parseAmountToMinor(amount) === preset * 100;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    setFailure(null);
    const minor = parseAmountToMinor(amount);
    if (amountProblem || emailProblem || minor === null) return;
    const input = {
      amount: minorToDecimal(minor),
      currency: DONATION_CURRENCY,
      recurrenceType: "ONE_TIME",
      ...(donorName.trim() ? { donorName: donorName.trim() } : {}),
      ...(donorEmail.trim() ? { donorEmail: donorEmail.trim() } : {}),
      anonymous,
    } as const;
    const fingerprint = JSON.stringify(input);
    if (attempt.current?.fingerprint !== fingerprint)
      attempt.current = { key: crypto.randomUUID(), fingerprint };
    try {
      const result = await checkout.mutateAsync({ input, idempotencyKey: attempt.current.key });
      try {
        sessionStorage.setItem(confirmationTokenKey(result.donationId), result.confirmationToken);
      } catch {
        // Storage can be unavailable; signed-in donors don't need the token.
      }
      if (isTrustedCheckoutUrl(result.checkoutUrl)) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      router.push(`/donations/${result.donationId}/confirmation`);
    } catch (error) {
      setFailure(describeFailure(error));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6" aria-label="Make a donation">
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Amount (US dollars)</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DONATION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              aria-pressed={presetSelected(preset)}
              onClick={() => setAmount(String(preset))}
              className={cn(
                "rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                presetSelected(preset)
                  ? "border-foreground/60 bg-muted/60"
                  : "hover:border-foreground/25 hover:bg-muted/30",
              )}
            >
              ${preset}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-amount`}>Or enter an amount</Label>
          <div className="relative">
            <span
              className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground"
              aria-hidden="true"
            >
              $
            </span>
            <Input
              id={`${ids}-amount`}
              inputMode="decimal"
              autoComplete="off"
              className="pl-6"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={touched && Boolean(amountProblem)}
              aria-describedby={`${ids}-amount-hint${touched && amountProblem ? ` ${ids}-amount-error` : ""}`}
            />
          </div>
          <p id={`${ids}-amount-hint`} className="text-xs text-muted-foreground">
            Between $1.00 and $10,000.00, one-time, in USD.
          </p>
          {touched && amountProblem && (
            <p id={`${ids}-amount-error`} className="text-sm text-destructive" role="alert">
              {amountProblem}
            </p>
          )}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Your details (optional)</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${ids}-name`}>Name</Label>
            <Input
              id={`${ids}-name`}
              autoComplete="name"
              maxLength={120}
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${ids}-email`}>Email</Label>
            <Input
              id={`${ids}-email`}
              type="email"
              autoComplete="email"
              maxLength={254}
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              aria-invalid={touched && Boolean(emailProblem)}
            />
            {touched && emailProblem && (
              <p className="text-sm text-destructive" role="alert">
                {emailProblem}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Checkbox
            id={`${ids}-anonymous`}
            checked={anonymous}
            onCheckedChange={(value) => setAnonymous(value === true)}
          />
          <Label htmlFor={`${ids}-anonymous`} className="text-sm leading-5 font-normal">
            Donate anonymously — your name and email are not shown in ByteMedic&apos;s donation
            records.
          </Label>
        </div>
      </fieldset>

      {failure && (
        <Alert variant="destructive" className="rounded-xl">
          <AlertTitle>{failure.title}</AlertTitle>
          <AlertDescription>{failure.description}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={checkout.isPending}>
        <Lock aria-hidden="true" />
        {checkout.isPending ? "Opening secure checkout…" : "Continue to secure checkout"}
        {!checkout.isPending && <ArrowRight aria-hidden="true" />}
      </Button>
    </form>
  );
}

function describeFailure(error: unknown): { title: string; description: string } {
  if (isApiError(error)) {
    if (error.code === "FEATURE_NOT_ENABLED")
      return {
        title: "Donations aren't available right now",
        description: "Online donations are not enabled at the moment. Nothing was charged.",
      };
    if (error.status === 422 || error.code === "VALIDATION_ERROR")
      return { title: "Check the donation details", description: error.message };
    if (error.code === "IDEMPOTENCY_CONFLICT")
      return {
        title: "Please try again",
        description: "Your details changed while a checkout was starting. Submit the form again.",
      };
    if (error.status === 429)
      return {
        title: "Too many attempts",
        description: "Please wait a moment, then try again. Nothing was charged.",
      };
  }
  return {
    title: "We couldn't start the checkout",
    description:
      "The payment service didn't respond. Nothing was charged. Try again — your details are still here.",
  };
}
