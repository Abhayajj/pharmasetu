import Link from "next/link";
import { LegalPageShell } from "@/components/legal-page-shell";
import { BUSINESS_CONFIG } from "@/lib/business";

export default function TermsPage() {
  return (
    <LegalPageShell
      title="Terms of Service"
      subtitle="Terms governing access to and use of the PharmaSetu SaaS platform."
    >
      <p>
        These Terms of Service (&ldquo;Terms&rdquo;) form a binding agreement between you
        (the pharmacy owner, authorised representative, or visitor) and{" "}
        <strong>{BUSINESS_CONFIG.legalOwnerName}</strong>, operating{" "}
        <strong>{BUSINESS_CONFIG.brandName}</strong> ({BUSINESS_CONFIG.entityType}),
        located at {BUSINESS_CONFIG.address}.
      </p>

      <h2>1. Nature of the Service</h2>
      <p>
        {BUSINESS_CONFIG.brandName} is a private software-as-a-service (SaaS) tool that
        helps licensed retail and hospital pharmacies create and maintain public
        information websites, QR counter posters, pharmacist disclosures, and weekly
        medicine stock updates.{" "}
        <strong>
          {BUSINESS_CONFIG.brandName} is NOT a pharmacy, NOT an e-pharmacy, and does NOT
          sell, stock, prescribe, or deliver medicines.
        </strong>
      </p>

      <h2>2. No Government Affiliation or Certification</h2>
      <p>
        Any internal verification badge (such as &ldquo;Internally Reviewed&rdquo;) is a
        basic platform record check only and does{" "}
        <strong>not</strong> constitute government certification, endorsement, or approval
        by UP FSDA, CDSCO, or any Drug Inspector.
      </p>

      <h2>3. No Authorisation for Online Medicine Sales</h2>
      <p>
        Publishing a public information website on {BUSINESS_CONFIG.brandName} does{" "}
        <strong>not</strong> authorise online medicine sales, e-pharmacy operations, or
        home delivery. Pharmacies remain solely responsible for complying with the Drugs
        and Cosmetics Act, 1940, Drugs Rules, 1945, Pharmacy Act, 1948, and DPCO, 2013.
      </p>

      <h2>4. Account Responsibilities &amp; Data Accuracy</h2>
      <ul>
        <li>
          You confirm that all drug licence numbers, holder names, premises addresses,
          pharmacist registration numbers, stock quantities, and PTR/PTC prices you
          publish are accurate, lawful, and current.
        </li>
        <li>
          You must obtain explicit consent from any appointed pharmacist before uploading
          their photograph for public display.
        </li>
        <li>
          You are responsible for keeping your login credentials confidential and must
          notify us immediately at{" "}
          <a href={`mailto:${BUSINESS_CONFIG.supportEmail}`}>
            {BUSINESS_CONFIG.supportEmail}
          </a>{" "}
          if you suspect unauthorised access.
        </li>
      </ul>

      <h2>5. Commercial Subscription Fees &amp; Billing</h2>
      <p>
        Subscription fees (e.g. ₹299 / ₹599 / ₹999 per month and optional ₹999 one-time
        setup fee) are commercial software fees — not government-prescribed fees. Payments
        are processed securely via Razorpay or approved banking channels. GST applies only
        if and when indicated on your invoice. For refunds and cancellations, see our{" "}
        <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link>.
      </p>

      <h2>6. Acceptable Use &amp; Suspension</h2>
      <p>
        We may suspend or remove any pharmacy website that publishes forged drug licences,
        unlawful medical claims, counterfeit or banned drug promotions, malware, or
        content violating Indian law or these Terms.
      </p>

      <h2>7. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, {BUSINESS_CONFIG.brandName} is provided
        &ldquo;as is&rdquo; without warranties regarding regulatory inspection outcomes or
        uninterrupted uptime. Our aggregate liability for any claim arising out of the
        service is limited to the subscription fees paid by you in the three (3) months
        preceding the claim.
      </p>

      <h2>8. Governing Law &amp; Jurisdiction</h2>
      <p>
        These Terms are governed by the laws of India. Any disputes are subject to the
        exclusive jurisdiction of the competent courts at{" "}
        <strong>{BUSINESS_CONFIG.jurisdictionCity}</strong>.
      </p>

      <h2>9. Contact &amp; Grievances</h2>
      <p>
        For support or legal notices, visit our <Link href="/contact">Contact &amp; Grievance page</Link>{" "}
        or email <a href={`mailto:${BUSINESS_CONFIG.grievanceEmail}`}>{BUSINESS_CONFIG.grievanceEmail}</a>.
      </p>
    </LegalPageShell>
  );
}
