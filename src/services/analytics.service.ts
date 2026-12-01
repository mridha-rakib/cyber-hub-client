import type { AnalyticsBucket, PeriodQuery } from "@/features/admin-analytics/analytics-model";
import { api } from "@/services/api";

/**
 * Wave 8F API-ADM-008 GET /admin/analytics (Admin only, analytics.read).
 * Aggregates only, under the approved BMA-1.0 catalogue (GAP-014 closed).
 */

interface Envelope<T> {
  success: true;
  message: string;
  data: T;
  requestId: string;
}

type Counts = Record<string, number>;

export interface CurrencyTotal {
  currency: string;
  amount: string;
  count: number;
}

export interface ActivitySeries {
  key: string;
  label: string;
  definition: string;
  total: number;
  buckets: { start: string; end: string; count: number }[];
}

export interface PlatformAnalytics {
  catalogue: { id: string; status: "APPROVED"; gap: string };
  generatedAt: string;
  period: {
    from: string;
    to: string;
    days: number;
    bucket: AnalyticsBucket;
    timezone: "UTC";
  };
  current: {
    users: {
      total: number;
      byRole: Counts;
      verified: number;
      unverified: number;
      deletionRequested: number;
    };
    internships: {
      programmesByStatus: Counts;
      applications: { total: number; distinctApplicants: number; byStatus: Counts };
      enrollments: { total: number; distinctLearners: number; byCompletionEligibility: Counts };
      submissions: { total: number; byStatus: Counts };
      submissionVersions: number;
    };
    certificates: { issued: number; valid: number; revoked: number };
    consulting: {
      total: number;
      byStatus: Counts;
      openEngagements: number;
      completedEngagements: number;
    };
    security: {
      assessments: { total: number; byStatus: Counts; byServiceType: Counts };
      findings: { total: number; bySeverity: Record<string, Counts> };
      reports: { total: number; byStatus: Counts };
    };
    donations: {
      dataMode: "TEST_MODE_ONLY";
      total: number;
      byStatus: Counts;
      confirmedTotals: CurrencyTotal[];
    };
  };
  activity: { series: ActivitySeries[]; donationsConfirmedTotals: CurrencyTotal[] };
  definitions: Record<string, string>;
  unavailable: { key: string; label: string; reason: string }[];
}

export const analyticsService = {
  async get(query: PeriodQuery) {
    const params = new URLSearchParams({ from: query.from, to: query.to });
    if (query.bucket) params.set("bucket", query.bucket);
    const response = await api.get<Envelope<PlatformAnalytics>>(`/admin/analytics?${params}`);
    return response.data.data;
  },
};
