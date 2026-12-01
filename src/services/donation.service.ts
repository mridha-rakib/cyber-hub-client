import type { DonationStatus } from "@/features/donations/donation-model";
import { api } from "@/services/api";
import type { CursorPage } from "@/types/api";

/**
 * Wave 8E donations (API-DON-001/002/004/005). The browser never sees a
 * provider secret and never reports a payment status: it starts a
 * Stripe-hosted checkout and reads the server's reconciled status.
 */

interface Envelope<T> {
  success: true;
  message: string;
  data: T;
  requestId: string;
}

export interface DonationCheckoutInput {
  amount: string;
  currency: "USD";
  recurrenceType: "ONE_TIME";
  donorName?: string;
  donorEmail?: string;
  anonymous?: boolean;
}

export interface DonationCheckoutView {
  donationId: string;
  status: DonationStatus;
  amount: string;
  currency: string;
  checkoutUrl: string | null;
  confirmationToken: string;
}

export interface DonationConfirmationView {
  id: string;
  amount: string;
  currency: string;
  recurrenceType: "ONE_TIME" | "RECURRING";
  status: DonationStatus;
  confirmedAt: string | null;
}

export interface AdminDonation {
  id: string;
  amount: string;
  currency: string;
  recurrenceType: "ONE_TIME" | "RECURRING";
  status: DonationStatus;
  anonymous: boolean;
  donorName: string | null;
  donorEmail: string | null;
  registeredDonor: boolean;
  providerReference: string | null;
  providerPaymentReference: string | null;
  confirmedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDonationEvent {
  id: string;
  provider: string;
  eventType: string;
  status: "RECEIVED" | "PROCESSED" | "FAILED";
  receivedAt: string;
  processedAt: string | null;
  failureCode: string | null;
}

export interface ConfirmedTotal {
  currency: string;
  confirmedAmount: string;
  confirmedCount: number;
}

export type AdminDonationPage = CursorPage<AdminDonation> & {
  meta: CursorPage<AdminDonation>["meta"] & { confirmedTotals: ConfirmedTotal[] };
};

export interface AdminDonationListParams {
  status?: DonationStatus;
  /** ISO 8601 instants (created between). */
  from?: string;
  to?: string;
  cursor?: string;
  limit?: number;
}

function toQuery(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const donationService = {
  // API-DON-001 — the Idempotency-Key is kept by the caller for safe retries.
  async checkout(input: DonationCheckoutInput, idempotencyKey: string) {
    const response = await api.post<Envelope<DonationCheckoutView>>("/donations/checkout", input, {
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return response.data.data;
  },
  // API-DON-002 — donor session (OWN) or the anonymous signed token.
  async confirmation(donationId: string, token?: string) {
    const response = await api.get<Envelope<DonationConfirmationView>>(
      `/donations/${donationId}/confirmation${toQuery({ token })}`,
    );
    return response.data.data;
  },
  // API-DON-004
  async adminList(params: AdminDonationListParams): Promise<AdminDonationPage> {
    const response = await api.get<Envelope<AdminDonation[]> & { meta: AdminDonationPage["meta"] }>(
      `/admin/donations${toQuery(params as Record<string, unknown>)}`,
    );
    return { data: response.data.data, meta: response.data.meta };
  },
  // API-DON-005
  async adminGet(donationId: string) {
    const response = await api.get<Envelope<AdminDonation & { events: AdminDonationEvent[] }>>(
      `/admin/donations/${donationId}`,
    );
    return response.data.data;
  },
};
