import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PeriodQuery } from "@/features/admin-analytics/analytics-model";
import { analyticsService } from "@/services/analytics.service";

export const analyticsKeys = {
  all: ["admin-analytics"] as const,
  period: (query: PeriodQuery) =>
    [...analyticsKeys.all, query.from, query.to, query.bucket ?? "auto"] as const,
};

/** API-ADM-008. Keeps the previous figures on screen while a new period loads. */
export const useAdminAnalytics = (query: PeriodQuery | null) =>
  useQuery({
    queryKey: query ? analyticsKeys.period(query) : analyticsKeys.all,
    queryFn: () => analyticsService.get(query as PeriodQuery),
    enabled: query !== null,
    placeholderData: keepPreviousData,
    retry: false,
  });
