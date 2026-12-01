import type { LucideIcon } from "lucide-react";
import { Cloud, FileText, Globe, MailWarning, Network, ScanSearch, Target } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import {
  CONSULTING_SERVICE_DESCRIPTIONS,
  CONSULTING_SERVICE_LABELS,
} from "@/features/consulting/consulting-labels";
import { CONSULTING_SERVICES, type ConsultingService } from "@/types/consulting";

const SERVICE_ICONS: Record<ConsultingService, LucideIcon> = {
  WEBSITE_ASSESSMENT: Globe,
  NETWORK_ASSESSMENT: Network,
  VULNERABILITY_ASSESSMENT: ScanSearch,
  PHISHING_AWARENESS: MailWarning,
  CLOUD_REVIEW: Cloud,
  CYBER_RISK_ASSESSMENT: Target,
  SECURITY_DOCUMENTATION: FileText,
};

/**
 * The approved consulting service catalogue (FR-BIZ-015..021), shared by
 * /consulting (UI-PUB-017) and /services (UI-PUB-012). Labels and
 * descriptions come only from `consulting-labels`.
 */
export function ServiceCatalogue() {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {CONSULTING_SERVICES.map((service) => {
        const Icon = SERVICE_ICONS[service];
        return (
          <li key={service}>
            <Card className="h-full gap-3 py-5 [--card-spacing:--spacing(5)]">
              <CardContent className="space-y-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-medium">{CONSULTING_SERVICE_LABELS[service]}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {CONSULTING_SERVICE_DESCRIPTIONS[service]}
                  </p>
                </div>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The approved authorisation wording from the public Consulting page,
 * reused on the business-security information pages.
 */
export const AUTHORISATION_NOTICE = {
  title: "Authorisation stays explicit",
  body: "Submitting a request, having it accepted, or having a consultant assigned does not authorise any testing. Technical work is limited to the targets, activities, restrictions and dates you confirm in a separate step — and you can confirm a replacement version if anything changes.",
} as const;
