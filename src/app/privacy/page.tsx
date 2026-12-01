import { PublicPage } from "@/components/shell/public-page";
import { PolicyPending } from "@/features/public-site/policy-pending";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/privacy");

/*
 * UI-PUB-024 Privacy Policy (FR-PUB-012, NFR-PRV). LEGAL_APPROVAL_PENDING:
 * the reviewable draft lives in the documentation workspace; controller
 * identity, legal bases and retention periods (GAP-012) need Owner/legal
 * input before publication.
 */
export default function PrivacyPage() {
  return (
    <PublicPage>
      <PolicyPending
        title="Privacy Policy"
        summary="The Privacy Policy will explain what personal information ByteMedic collects, why, who it is shared with, how long it is kept and the choices you have."
      />
    </PublicPage>
  );
}
