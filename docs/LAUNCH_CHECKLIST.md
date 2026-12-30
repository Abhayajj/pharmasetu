# PharmaSetu — Real Business Launch Checklist (India / UP)

This checklist covers everything needed to move **PharmaSetu** from demo mode to a live, legally compliant commercial SaaS business in India.

## 1. Environment Variables to Set in Vercel (`Settings → Environment Variables`)

| Variable | Required? | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | **Yes** | Your live domain (e.g. `https://pharmasetu.in` or `https://pharmasetu-puce.vercel.app`) |
| `JWT_SECRET` | **Yes** | 64-char random secret (fail-closed in production) |
| `JWT_REFRESH_SECRET` | **Yes** | Different 64-char random secret |
| `ENABLE_DEMO_ACCOUNTS` | **Yes** | Set to `false` in production so Quick Demo Access stays hidden |
| `MONGODB_URI` | **Yes (for persistence)** | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `MONGODB_DB_NAME` | Optional | Defaults to `pharmasetu` |
| `RAZORPAY_KEY_ID` | **Yes (for payments)** | `rzp_test_...` for testing, `rzp_live_...` after KYC |
| `RAZORPAY_KEY_SECRET` | **Yes (for payments)** | Secret matching your Key ID |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | **Yes (for payments)** | Same as `RAZORPAY_KEY_ID` |
| `RAZORPAY_WEBHOOK_SECRET` | **Yes (for webhooks)** | Secret set on Razorpay Webhook (`https://<domain>/api/webhooks/razorpay`) |
| `RESEND_API_KEY` | Recommended | Enables password reset emails, payment receipts & reminder emails |
| `EMAIL_FROM` | Recommended | Verified sender (e.g. `PharmaSetu <no-reply@pharmasetu.in>`) |
| `CRON_SECRET` | Recommended | Random secret to protect `/api/cron/reminders` |
| `BUSINESS_LEGAL_NAME` | **Yes** | Your legal name / registered entity name |
| `BUSINESS_ENTITY_TYPE` | **Yes** | e.g. `Individual / Sole Proprietorship` or `Private Limited Company` |
| `BUSINESS_ADDRESS` | **Yes** | Full registered office address shown on legal pages & PDF invoices |
| `BUSINESS_SUPPORT_EMAIL` | **Yes** | Active monitored support email |
| `BUSINESS_SUPPORT_PHONE` | **Yes** | Active support phone number |
| `GRIEVANCE_OFFICER_NAME` | **Yes** | Required under IT Rules, 2021 & DPDP Act, 2023 |
| `GRIEVANCE_OFFICER_EMAIL` | **Yes** | Active grievance officer email |
| `BUSINESS_GSTIN` | Once GST-registered | Leave blank until registered |
| `BUSINESS_GST_RATE` | Once GST-registered | `0` when non-GST, `18` when GST-registered |

## 2. External Infrastructure Setup

1. **MongoDB Atlas (Free M0 cluster to start)**
   - Create cluster → create DB user → allow Network Access (`0.0.0.0/0` for Vercel serverless, or Vercel IPs).
   - Copy the `mongodb+srv://...` URI into Vercel `MONGODB_URI` and redeploy.
   - Indexes for all 14 collections are created automatically on first connection (`src/lib/mongodb.ts`).
   - Verify at `https://<your-domain>/api/health` → confirm `"storage": "mongodb"`.
   - Seed your first real `super_admin` user securely (never leave demo `admin1234` passwords in production!).

2. **Razorpay Merchant Activation**
   - Submit KYC in Razorpay Dashboard (Sole Proprietorship requires PAN, Aadhaar, Bank account, business proof / Udyam registration).
   - Razorpay reviewers check these live pages (all built and linked in the footer):
     - `/terms`
     - `/privacy`
     - `/refund-policy`
     - `/disclaimer`
     - `/contact`
   - Configure Webhook in Razorpay Dashboard:
     - **URL:** `https://<your-domain>/api/webhooks/razorpay`
     - **Events:** `payment.captured`, `payment.failed`, `refund.processed`
     - Save the webhook secret in `RAZORPAY_WEBHOOK_SECRET`.

3. **Transactional Email (Resend)**
   - Verify your custom domain in Resend (SPF/DKIM DNS records).
   - Set `RESEND_API_KEY` and `EMAIL_FROM` so password resets, payment receipts, and weekly stock reminders send automatically.

4. **Vercel Automated Daily Cron**
   - `vercel.json` configures a daily schedule (`0 3 * * *` UTC = 8:30 AM IST) calling `/api/cron/reminders`.
   - Add `CRON_SECRET` in Vercel Environment Variables so only Vercel Cron can trigger it.

## 3. Business & Legal Compliance (India / Uttar Pradesh)

- **Business Registration:** Start as **Individual / Sole Proprietorship** with free **Udyam MSME Registration** (`udyamregistration.gov.in`) + a dedicated business **Current Bank Account**.
- **GST Registration:** Mandatory once annual SaaS turnover crosses ₹20 lakh (or immediately if claiming input credit / selling B2B to large hospital chains). Set `BUSINESS_GSTIN` and `BUSINESS_GST_RATE=18` once registered.
- **Advocate & Regulatory Review:** Have a practising advocate review `/terms`, `/privacy`, `/refund-policy`, and `/disclaimer` before commercial launch.
- **UP FSDA Confirmation:** Confirm the exact signed copy of the 1 October 2026 UP FSDA order and weekly stock-table format with your District Drug Inspector.
- **Important Boundaries:**
  - PharmaSetu must never facilitate online medicine sales/orders/delivery.
  - Platform badges must always state internal check only, never government certification.
  - Never collect Aadhaar or PAN numbers from pharmacy owners or patients inside the SaaS app.
