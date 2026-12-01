import { PublicPage } from "@/components/shell/public-page";
import { PolicyPending } from "@/features/public-site/policy-pending";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/cookies");

/*
 * UI-PUB-024 Cookie Policy (FR-PUB-012, NFR-PRV-003). LEGAL_APPROVAL_PENDING:
 * the draft (documentation workspace) lists the observed session and
 * anti-forgery cookies and browser storage. No non-essential cookies exist,
 * so no consent banner is introduced.
 */
export default function CookiesPage() {
  return (
    <PublicPage>
      <PolicyPending
        title="Cookie Policy"
        summary="The Cookie Policy will explain the cookies and browser storage ByteMedic uses, what each is for and how long it lasts."
      />
    </PublicPage>
  );
}
