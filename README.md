# PharmaSetu — Multi-Tenant UP Pharmacy Website SaaS

Built according to the **UP Pharmacy Website Requirements & Development Blueprint (2026–27)** based on the Uttar Pradesh FSDA directions (1 October 2026 order / 24 November 2026 official press release).

## Live Demo

- **Production URL:** https://pharmasetu-puce.vercel.app
- **Retail Pharmacy Demo (Public):** https://pharmasetu-puce.vercel.app/gupta-medical
- **Hospital PTR/PTC Demo (Public):** https://pharmasetu-puce.vercel.app/awadh-hospital-pharmacy
- **Printable A4 Counter QR Poster:** https://pharmasetu-puce.vercel.app/gupta-medical/poster
- **Owner & Super Admin Login:** https://pharmasetu-puce.vercel.app/login

## Features Included

1. **Marketing Landing Page (`/`)**
   - Clear Retail vs. Hospital pharmacy requirement breakdown
   - Live directory of seeded Lucknow pilot pharmacies
   - Commercial SaaS pricing tiers (₹299 / ₹599 / ₹999 per month + ₹999 setup)
   - Legal framework & official government reference links

2. **Public Pharmacy Websites (`/[slug]` — NO login required)**
   - **Homepage** (`/[slug]`): branding, address, timings, licence & pharmacist summary, last stock update, QR card
   - **Licences** (`/[slug]/licences`): Form 20, Form 21, and other applicable licences (private scans never exposed)
   - **Pharmacist** (`/[slug]/pharmacist`): photo (only shown when consent is recorded), registration number, qualification
   - **Medicine Stock** (`/[slug]/stock`): searchable/filterable weekly stock + PDF export. **PTR / PTC hospital price transparency** is enabled *only* for `hospital` pharmacies!
   - **Weekly Stock Update History** (`/[slug]/history`): timestamped publication record
   - **Contact** (`/[slug]/contact`): phone, WhatsApp, Google Maps, email, hours
   - **A4 Counter Poster & QR** (`/[slug]/poster`): print-ready poster + real downloadable A4 PDF + PNG/SVG QR code

3. **Pharmacy Owner Dashboard (`/dashboard`)**
   - **Website Readiness Checklist** (score, missing fields, overdue weekly stock alert)
   - Profile & Contact editor (Retail vs Hospital mode toggle)
   - Drug Licence CRUD (with private doc ref field hidden from public site)
   - Pharmacist profile with local image upload & mandatory publication consent toggle
   - Medicine Inventory CRUD + **Excel/CSV Upload** + **Downloadable `.xlsx` Template** (retail or hospital PTR/PTC format)
   - One-click **Publish Weekly Stock Update** (updates public site timestamp & immutable history)
   - Permanent QR generator & A4 counter poster PDF download
   - Alerts, notifications, subscription & payment history

4. **Super Admin Console (`/admin`)**
   - Fleet KPIs, MRR by plan tier (Recharts bar chart), Retail vs Hospital split, overdue stock monitor
   - Approve / mark internal platform review (explicitly not government certification)
   - Suspend/activate accounts & send weekly reminder notifications
   - Payment ledger & platform audit logs

## Quick Demo Accounts (Seeded Locally)

| Role | Pharmacy | Email | Password |
| --- | --- | --- | --- |
| Retail Owner | Gupta Medical Store (`/gupta-medical`) | `abhay@guptamedical.in` | `demo1234` |
| Retail Owner (Overdue Stock Demo) | Sharma Medical Hall (`/sharma-medical`) | `rajesh@sharmamedical.in` | `demo1234` |
| Hospital Owner (PTR/PTC Demo) | Awadh Hospital Pharmacy (`/awadh-hospital-pharmacy`) | `admin@awadhhospital.in` | `demo1234` |
| Super Admin | PharmaSetu Fleet Console | `superadmin@pharmasetu.in` | `admin1234` |

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Database Note
The app uses a zero-setup persistent JSON database (`data/pharmasetu-db.json`) mirroring the exact 12 MongoDB collections from the blueprint (`users`, `pharmacies`, `licences`, `pharmacists`, `medicines`, `inventory`, `stockHistory`, `hospitalPricing`, `subscriptions`, `payments`, `notifications`, `auditLogs`). See `docs/mongodb-schemas.ts` for the MongoDB Atlas index plan.

## Compliance Disclaimer
- PharmaSetu is a software service; internal review badges are **not** government certification or UP FSDA approval.
- A public information website does **not** authorise online medicine sales or delivery.
- Confirm the exact weekly stock-disclosure format and signed copy of the 1 October 2026 order with your district Drug Inspector.
