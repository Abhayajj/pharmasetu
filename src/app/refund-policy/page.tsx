import Link from "next/link";
import { LegalPageShell } from "@/components/legal-page-shell";
import { BUSINESS_CONFIG } from "@/lib/business";

export default function RefundPolicyPage() {
  return (
    <LegalPageShell
      title="Cancellation & Refund Policy"
      subtitle="Transparent commercial billing, cancellation, and refund rules for PharmaSetu subscriptions."
    >
      <p>
        This policy covers commercial SaaS fees paid to{" "}
        <strong>{BUSINESS_CONFIG.brandName}</strong> ({BUSINESS_CONFIG.legalOwnerName}).
        These fees are software subscription charges and are{" "}
        <strong>not</strong> government-prescribed fees.
      </p>

      <h2>1. Subscription Cancellation</h2>
      <ul>
        <li>
          You may cancel your monthly subscription anytime by emailing{" "}
          <a href={`mailto:${BUSINESS_CONFIG.supportEmail}`}>
            {BUSINESS_CONFIG.supportEmail}
          </a>{" "}
          or submitting a billing request on the <Link href="/contact">Contact page</Link>.
        </li>
        <li>
          There are no long-term lock-in contracts or cancellation penalties. Once
          cancelled, your subscription will not renew after the current billing cycle.
        </li>
      </ul>

      <h2>2. Monthly Plan Refunds</h2>
      <ul>
        <li>
          <strong>First-time subscribers (7-day window):</strong> If you are dissatisfied
          with your first monthly subscription, request a full refund within 7 calendar
          days of payment.
        </li>
        <li>
          <strong>Renewal cycles:</strong> Monthly renewals already consumed are
          non-refundable, except in cases of duplicate billing or verified technical
          outage caused by {BUSINESS_CONFIG.brandName}.
        </li>
      </ul>

      <h2>3. One-Time Setup Fee (₹{BUSINESS_CONFIG.setupFeeINR})</h2>
      <p>
        The one-time setup fee covers onboarding, website provisioning, and QR poster
        generation. It is refundable if setup has not yet been completed, and
        non-refundable once your public website and QR poster have been delivered.
      </p>

      <h2>4. Duplicate or Failed Payments</h2>
      <p>
        If an amount is debited from your bank/UPI/card but your subscription does not
        activate, Razorpay typically auto-refunds failed transactions within 5–7 business
        days. Please share your payment reference via{" "}
        <a href={`mailto:${BUSINESS_CONFIG.supportEmail}`}>
          {BUSINESS_CONFIG.supportEmail}
        </a>{" "}
        for expedited verification.
      </p>

      <h2>5. Refund Processing Timeline</h2>
      <p>
        Approved refunds are initiated within 3 business days back to the original payment
        source via Razorpay and normally reflect in your account within{" "}
        <strong>5–7 business days</strong> depending on your bank.
      </p>
    </LegalPageShell>
  );
}
