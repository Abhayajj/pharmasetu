import Link from "next/link";
import { LegalPageShell } from "@/components/legal-page-shell";
import { BUSINESS_CONFIG } from "@/lib/business";

export default function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      subtitle="Aligned with the Digital Personal Data Protection Act, 2023 (DPDP Act) and IT Act, 2000."
    >
      <p>
        This Privacy Policy explains how <strong>{BUSINESS_CONFIG.brandName}</strong>{" "}
        (operated by <strong>{BUSINESS_CONFIG.legalOwnerName}</strong>) collects, uses,
        protects, and deletes personal data when you register a pharmacy account or visit
        a public pharmacy page.
      </p>

      <h2>1. Data We Collect</h2>
      <ul>
        <li>
          <strong>Account &amp; Business Data:</strong> Owner name, login email, hashed
          password, pharmacy name, phone/WhatsApp number, premises address, drug licence
          details, and billing history.
        </li>
        <li>
          <strong>Pharmacist Data (with Consent):</strong> Name, UP Pharmacy Council
          registration number, qualification, designation, and photograph (published
          publicly <em>only</em> when explicit publication consent is checked).
        </li>
        <li>
          <strong>Public Stock Data:</strong> Medicine names, brands, generics,
          manufacturers, availability, MRP, and (for hospital pharmacies only) PTR/PTC
          pricing.
        </li>
        <li>
          <strong>Consent &amp; Security Metadata:</strong> Timestamps of legal
          acknowledgements, login/update audit logs, and basic IP hints for rate limiting.
        </li>
        <li>
          <strong>What We Do NOT Collect:</strong> We do <strong>not</strong> collect
          Aadhaar numbers, PAN numbers, patient prescriptions, or consumer health records.
        </li>
      </ul>

      <h2>2. Purpose &amp; Lawful Basis</h2>
      <p>
        Personal data is processed strictly on the basis of your explicit consent and
        contractual necessity to: (a) publish your pharmacy&rsquo;s public disclosure
        website and QR poster; (b) send weekly stock reminders, licence expiry alerts, and
        payment receipts; (c) maintain audit logs and respond to support/grievance
        requests; and (d) prevent fraud and misuse.
      </p>

      <h2>3. Private vs. Public Information</h2>
      <p>
        Private document references (`privateDocRef`, `privateCertificateRef`), password
        hashes, payment records, and internal audit logs are{" "}
        <strong>never exposed</strong> on public pharmacy websites (`/[slug]`) or public
        APIs.
      </p>

      <h2>4. Third-Party Processors</h2>
      <p>
        We use trusted service providers solely to run the platform: cloud hosting
        (Vercel), managed database (MongoDB Atlas when configured), payment processing
        (Razorpay), and transactional email (Resend when configured). Payment card/UPI
        credentials are handled directly by Razorpay and never stored on our servers.
      </p>

      <h2>5. Your Rights Under the DPDP Act, 2023</h2>
      <ul>
        <li>
          <strong>Access &amp; Data Export:</strong> Export a complete copy of your
          pharmacy data anytime from your Owner Dashboard (Alerts &amp; Plan → Download
          My Data).
        </li>
        <li>
          <strong>Correction &amp; Consent Withdrawal:</strong> Edit your details or
          withdraw pharmacist photo consent anytime in the Pharmacist tab — the photo is
          hidden from the public website immediately.
        </li>
        <li>
          <strong>Erasure / Account Deletion:</strong> Permanently delete your pharmacy
          account and public listing from the Owner Dashboard (minimal statutory billing
          logs may be retained where legally required).
        </li>
      </ul>

      <h2>6. Data Retention &amp; Security</h2>
      <p>
        Passwords are hashed with salted `scrypt`. Sessions use `httpOnly`, `SameSite=Lax`,
        HTTPS-only JWT cookies. Rate limiting protects authentication and form endpoints.
        We retain account data for as long as your account remains active and remove
        public listings immediately upon deletion request.
      </p>

      <h2>7. Grievance Officer</h2>
      <p>
        In accordance with the IT Rules, 2021 and DPDP Act, 2023, contact our Grievance
        Officer for privacy complaints or data requests:
      </p>
      <ul>
        <li><strong>Name:</strong> {BUSINESS_CONFIG.grievanceOfficerName}</li>
        <li>
          <strong>Email:</strong>{" "}
          <a href={`mailto:${BUSINESS_CONFIG.grievanceEmail}`}>
            {BUSINESS_CONFIG.grievanceEmail}
          </a>
        </li>
        <li>
          <strong>Response Time:</strong> Acknowledgement within{" "}
          {BUSINESS_CONFIG.grievanceResponseHours}; resolution within{" "}
          {BUSINESS_CONFIG.grievanceResolutionDays}.
        </li>
        <li>
          Or submit a request via our <Link href="/contact">Contact &amp; Grievance Form</Link>.
        </li>
      </ul>
    </LegalPageShell>
  );
}
