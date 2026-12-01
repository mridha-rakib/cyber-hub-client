import { Info, MessageSquare } from "lucide-react";

import { PublicPage } from "@/components/shell/public-page";
import { ContactPurposes } from "@/features/public-site/contact-purposes";
import { Notice, PageHero, Section } from "@/features/public-site/sections";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata("/contact");

/*
 * UI-PUB-023 Contact (UC-PUB-001, FR-PUB-010). No contact-submission API or
 * approved contact address exists, so there is no form and no address here:
 * each purpose links to the existing flow that handles it. A direct channel
 * is added only once the Owner approves one (see contact-content.ts).
 */
export default function ContactPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Contact"
        eyebrowIcon={MessageSquare}
        title="Where to get help."
        description={
          <p>
            Choose what you need help with. Each option takes you to the part of ByteMedic that
            handles it.
          </p>
        }
      />
      <Section title="What do you need help with?">
        <ContactPurposes />
        <div className="mt-6 max-w-3xl">
          <Notice icon={Info} title="No direct contact address yet">
            <p>
              ByteMedic has not published a contact email address or contact form yet, so messages
              cannot be sent from this page. Business enquiries can be made through a consulting
              request, and account tasks such as password resets can be done yourself using the
              links above.
            </p>
          </Notice>
        </div>
      </Section>
    </PublicPage>
  );
}
