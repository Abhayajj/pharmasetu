import Link from "next/link";
import { LegalPageShell } from "@/components/legal-page-shell";
import { LEGAL_FRAMEWORK, OFFICIAL_SOURCES } from "@/lib/constants";
import { BUSINESS_CONFIG } from "@/lib/business";

export default function DisclaimerPage() {
  return (
    <LegalPageShell
      title="Regulatory & Legal Disclaimer"
      subtitle="Important statutory disclosures regarding UP FSDA directions and Indian pharmaceutical laws."
    >
      <p>
        <strong>{BUSINESS_CONFIG.brandName}</strong> is an independent private software
        platform created to assist pharmacies in publishing structured disclosure websites.
        Nothing on this website constitutes legal advice or official government guidance.
      </p>

      <h2>1. Key Regulatory Clarifications</h2>
      <ul>
        <li>
          <strong>Not Government Certification:</strong> Internal platform checks
          (&ldquo;Internally Reviewed&rdquo;) are operational checks only and are{" "}
          <em>not</em> certification, licensing, or approval by UP FSDA, CDSCO, or any
          State Pharmacy Council.
        </li>
        <li>
          <strong>Not an E-Pharmacy / No Online Medicine Sales:</strong> Displaying a
          public information website does <em>not</em> authorise online medicine sales,
          online prescription acceptance, or home delivery.
        </li>
        <li>
          <strong>Verify Exact Format Locally:</strong> Every pharmacy owner must
          confirm the exact signed copy of the 1 October 2026 UP FSDA order and weekly
          stock-disclosure format with their local District Drug Inspector.
        </li>
        <li>
          <strong>Retail vs. Hospital Scope:</strong> PTR/PTC price transparency fields
          are intentionally enabled only for hospital / in-patient pharmacies and are not
          imposed on standalone retail medical stores.
        </li>
      </ul>

      <h2>2. Applicable Legal Framework</h2>
      <ul>
        {LEGAL_FRAMEWORK.map((item) => (
          <li key={item.law}>
            <strong>{item.law}</strong> — {item.relevance}
          </li>
        ))}
      </ul>

      <h2>3. Official Government Sources</h2>
      <ul>
        {OFFICIAL_SOURCES.map((src) => (
          <li key={src.title}>
            <a href={src.url} target="_blank" rel="noopener noreferrer">
              {src.title}
            </a>{" "}
            — {src.description}
          </li>
        ))}
      </ul>

      <p>
        If you notice inaccurate regulatory information or wish to report a listing,
        please contact us immediately via our <Link href="/contact">Contact &amp; Grievance page</Link>.
      </p>
    </LegalPageShell>
  );
}
