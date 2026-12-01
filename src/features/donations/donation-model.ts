/**
 * Wave 8E donation client model (UX only; pure, runs under `node --test`).
 * The API is authoritative for the policy and for every payment status;
 * these helpers only pre-validate, format and explain. Mirrors
 * api/src/modules/donation/donation-policy.ts.
 */

export const DONATION_CURRENCY = "USD";
export const DONATION_MIN_MINOR = 100;
export const DONATION_MAX_MINOR = 1_000_000;
export const DONATION_PRESETS = [10, 25, 50, 100] as const;

export type DonationStatus = "PENDING" | "CONFIRMED" | "FAILED" | "CANCELLED";

/** "25", "25.5", "25.50" -> 2550; null for anything that is not a plain 2-dp amount. */
export function parseAmountToMinor(input: string): number | null {
  const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

/** Validation message for the amount field, or null when it is acceptable. */
export function amountError(input: string): string | null {
  if (!input.trim()) return "Enter an amount.";
  const minor = parseAmountToMinor(input);
  if (minor === null) return "Enter an amount in dollars, with up to two decimal places.";
  if (minor < DONATION_MIN_MINOR) return "The minimum donation is $1.00.";
  if (minor > DONATION_MAX_MINOR) return "The maximum single donation is $10,000.00.";
  return null;
}

/** 2550 -> "25.50" — what the API receives (never a float). */
export function minorToDecimal(minor: number): string {
  return `${Math.floor(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;
}

/** "25.50" + "USD" -> "$25.50"; other currencies keep their code. */
export function formatMoney(amount: string, currency: string): string {
  const minor = parseAmountToMinor(amount);
  if (minor === null) return `${amount} ${currency}`;
  const whole = Math.floor(minor / 100).toLocaleString("en-US");
  const value = `${whole}.${String(minor % 100).padStart(2, "0")}`;
  return currency === "USD" ? `$${value}` : `${value} ${currency}`;
}

/** Only Stripe-hosted Checkout is a valid redirect target. */
export function isTrustedCheckoutUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

export type ConfirmationState =
  | "confirmed"
  | "pending"
  | "cancelled-return"
  | "failed"
  | "cancelled"
  | "unavailable";

export interface ConfirmationCopy {
  state: ConfirmationState;
  title: string;
  description: string;
  /** Whether the page should keep re-checking the server. */
  poll: boolean;
}

/**
 * What the confirmation page says. `returnedFromCancel` is UX context only
 * (the Stripe cancel URL); it never decides the status.
 */
export function confirmationCopy(
  status: DonationStatus | null,
  returnedFromCancel: boolean,
): ConfirmationCopy {
  switch (status) {
    case "CONFIRMED":
      return {
        state: "confirmed",
        title: "Thank you — your donation is confirmed",
        description: "Stripe has confirmed the payment. No further action is needed.",
        poll: false,
      };
    case "FAILED":
      return {
        state: "failed",
        title: "The payment did not go through",
        description: "No donation was recorded. You can try again with the same or another method.",
        poll: false,
      };
    case "CANCELLED":
      return {
        state: "cancelled",
        title: "This checkout was cancelled",
        description: "The checkout expired without a payment, so no donation was recorded.",
        poll: false,
      };
    case "PENDING":
      return returnedFromCancel
        ? {
            state: "cancelled-return",
            title: "You left the checkout",
            description:
              "No payment has been confirmed for this donation. You can start again whenever you like.",
            poll: false,
          }
        : {
            state: "pending",
            title: "Waiting for payment confirmation",
            description:
              "We are waiting for Stripe to confirm the payment. This usually takes a few seconds; some payment methods take longer.",
            poll: true,
          };
    default:
      return {
        state: "unavailable",
        title: "Donation status unavailable",
        description:
          "We can't show this donation's status here. If you made a payment, Stripe will email your receipt.",
        poll: false,
      };
  }
}

/** Re-check delays while PENDING: quick at first, then slower; stops after ~2 minutes. */
export const CONFIRMATION_POLL_DELAYS_MS = [
  2000, 2000, 3000, 5000, 5000, 10000, 15000, 30000, 30000,
];

export function nextPollDelay(attempt: number): number | null {
  return CONFIRMATION_POLL_DELAYS_MS[attempt] ?? null;
}

/** sessionStorage key for an anonymous donor's confirmation token (per tab, never sent to Stripe). */
export const confirmationTokenKey = (donationId: string) => `ch:donation-token:${donationId}`;

export const DONATION_STATUS_LABELS: Record<DonationStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};
