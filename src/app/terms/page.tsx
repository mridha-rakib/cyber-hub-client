import { PublicPage } from "@/components/shell/public-page";
import { PolicyPending } from "@/features/public-site/policy-pending";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/terms");

/*
 * UI-PUB-024 Terms and Conditions (FR-PUB-012, NFR-PRV-002).
 * LEGAL_APPROVAL_PENDING: the reviewable draft lives in the documentation
 * workspace; legal entity, governing law and liability terms need approval.
 */
export default function TermsPage() {
  return (
    <PublicPage>
      <PolicyPending
        title="Terms and Conditions"
        summary="The Terms and Conditions will set out the rules for using ByteMedic, including accounts, internships, portfolios, consulting engagements and donations."
      />
    </PublicPage>
  );
}
