import { useMutation, useQuery } from "@tanstack/react-query";
import { useCursorPagination } from "@/hooks/use-cursor-pagination";
import {
  type AdminDonationListParams,
  type DonationCheckoutInput,
  donationService,
} from "@/services/donation.service";

export const donationKeys = {
  all: ["donations"] as const,
  confirmation: (donationId: string) => [...donationKeys.all, "confirmation", donationId] as const,
  adminLists: () => [...donationKeys.all, "admin", "list"] as const,
  adminDetail: (donationId: string) =>
    [...donationKeys.all, "admin", "detail", donationId] as const,
};

/** API-DON-001 — never retried automatically (the caller retries with the same key). */
export const useDonationCheckout = () =>
  useMutation({
    mutationFn: ({
      input,
      idempotencyKey,
    }: {
      input: DonationCheckoutInput;
      idempotencyKey: string;
    }) => donationService.checkout(input, idempotencyKey),
    meta: { inlineErrors: true },
  });

/** API-DON-002 — the page drives re-checks itself while the status is PENDING. */
export const useDonationConfirmation = (
  donationId: string,
  token: string | undefined,
  enabled: boolean,
) =>
  useQuery({
    queryKey: donationKeys.confirmation(donationId),
    queryFn: () => donationService.confirmation(donationId, token),
    enabled,
    retry: false,
    staleTime: 0,
  });

// API-DON-004
export const useAdminDonations = (params: AdminDonationListParams) =>
  useCursorPagination(donationKeys.adminLists(), params, donationService.adminList);

// API-DON-005
export const useAdminDonation = (donationId: string) =>
  useQuery({
    queryKey: donationKeys.adminDetail(donationId),
    queryFn: () => donationService.adminGet(donationId),
    enabled: Boolean(donationId),
  });
