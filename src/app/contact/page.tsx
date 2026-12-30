import { LegalPageShell } from "@/components/legal-page-shell";
import { ContactSupportForm } from "@/components/contact-support-form";
import { BUSINESS_CONFIG } from "@/lib/business";

export default function ContactPage() {
  return (
    <LegalPageShell
      title="Contact & Grievance Redressal"
      subtitle="Business support, billing enquiries, compliance reports, and DPDP Act 2023 grievance contact."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Business &amp; Support
          </div>
          <div className="font-bold text-slate-900">
            {BUSINESS_CONFIG.brandName} ({BUSINESS_CONFIG.entityType})
          </div>
          <div>Owner: {BUSINESS_CONFIG.legalOwnerName}</div>
          <div>Address: {BUSINESS_CONFIG.address}</div>
          <div>
            Email:{" "}
            <a href={`mailto:${BUSINESS_CONFIG.supportEmail}`}>
              {BUSINESS_CONFIG.supportEmail}
            </a>
          </div>
          <div>Phone: {BUSINESS_CONFIG.supportPhone}</div>
          {BUSINESS_CONFIG.gstin && <div>GSTIN: {BUSINESS_CONFIG.gstin}</div>}
        </div>

        <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-5 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-800">
            Grievance Officer (IT Rules &amp; DPDP Act)
          </div>
          <div className="font-bold text-slate-900">
            {BUSINESS_CONFIG.grievanceOfficerName}
          </div>
          <div>
            Email:{" "}
            <a href={`mailto:${BUSINESS_CONFIG.grievanceEmail}`}>
              {BUSINESS_CONFIG.grievanceEmail}
            </a>
          </div>
          <div>Acknowledgement: within {BUSINESS_CONFIG.grievanceResponseHours}</div>
          <div>Resolution: within {BUSINESS_CONFIG.grievanceResolutionDays}</div>
        </div>
      </div>

      <h2>Send a Support, Billing, or Grievance Request</h2>
      <p>
        Every submission receives a tracked reference ID stored in our support queue.
      </p>
      <ContactSupportForm />
    </LegalPageShell>
  );
}
