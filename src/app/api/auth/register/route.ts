import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { loadStore, mutateStore } from "@/lib/store";
import { attachAuthCookies, hashPassword, issueAuthTokens } from "@/lib/auth";
import { createId, isValidSlug, slugify } from "@/lib/utils";
import { PLAN_CATALOG } from "@/lib/constants";
import { CONSENT_VERSION } from "@/lib/business";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIpHint } from "@/lib/validation";

const registerSchema = z.object({
  ownerName: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  pharmacyName: z.string().min(2).max(120),
  slug: z.string().min(3).max(60).optional(),
  pharmacyType: z.enum(["retail", "hospital"]).default("retail"),
  address: z.string().min(5).max(240),
  city: z.string().min(2).max(80),
  district: z.string().min(2).max(80),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  phone: z.string().min(8).max(20),
  licenceHolderName: z.string().min(2).max(120),
  licenceFormType: z.string().min(2).max(80),
  licenceNumber: z.string().min(4).max(80),
  licenceValidUntil: z.string().min(8).max(20).optional(),
  pharmacistName: z.string().min(2).max(120),
  pharmacistRegNo: z.string().min(3).max(60),
  pharmacistQualification: z.string().min(2).max(60).default("B.Pharm"),
  pharmacistDesignation: z.string().min(2).max(80).default("Registered Pharmacist"),
  pharmacistPhotoConsent: z.boolean().default(false),
  acceptTermsPrivacy: z.literal(true, {
    errorMap: () => ({ message: "Please accept the Terms of Service and Privacy Policy." }),
  }),
  acceptAccuracyDeclaration: z.literal(true, {
    errorMap: () => ({ message: "Please confirm the accuracy of your licence details." }),
  }),
  acceptNoOnlineSales: z.literal(true, {
    errorMap: () => ({
      message: "Please acknowledge that this website does not authorise online medicine sales.",
    }),
  }),
  plan: z.enum(["basic", "professional", "premium"]).default("professional"),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIpHint(req.headers);
    const limit = checkRateLimit(`register:${ip}`, 8, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registrations from this network. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return NextResponse.json(
        {
          error: firstIssue || "Please check the required onboarding and consent fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const requestedSlug = slugify(data.slug || data.pharmacyName);
    if (!isValidSlug(requestedSlug)) {
      return NextResponse.json(
        { error: "That website URL slug is reserved or invalid. Please choose another." },
        { status: 400 }
      );
    }

    const existingDb = await loadStore();
    if (existingDb.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    if (existingDb.pharmacies.some((p) => p.slug === requestedSlug)) {
      return NextResponse.json(
        { error: "That pharmacy website URL is already taken. Try adding your area/city." },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();
    const userId = createId("usr");
    const pharmacyId = createId("phm");
    const licenceId = createId("lic");
    const pharmacistId = createId("phr");
    const subId = createId("sub");
    const planInfo = PLAN_CATALOG[data.plan];
    const renewsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const newUser = await mutateStore((db) => {
      const user = {
        id: userId,
        email: data.email.toLowerCase(),
        passwordHash: hashPassword(data.password),
        name: data.ownerName,
        role: "owner" as const,
        pharmacyId,
        consentRecord: {
          consentVersion: CONSENT_VERSION,
          termsAcceptedAt: nowIso,
          privacyAcceptedAt: nowIso,
          accuracyDeclarationAt: nowIso,
          noOnlineSalesAckAt: nowIso,
          ipAddressHint: ip,
        },
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      db.users.push(user);

      db.pharmacies.push({
        id: pharmacyId,
        slug: requestedSlug,
        name: data.pharmacyName,
        type: data.pharmacyType,
        tagline:
          data.pharmacyType === "hospital"
            ? `Hospital pharmacy in ${data.city}, Uttar Pradesh`
            : `Trusted retail pharmacy in ${data.city}, Uttar Pradesh`,
        address: data.address,
        city: data.city,
        district: data.district,
        state: "Uttar Pradesh",
        pincode: data.pincode,
        phone: data.phone,
        whatsapp: data.phone.replace(/\D/g, ""),
        email: data.email.toLowerCase(),
        openingHours: "Mon – Sun: 9:00 AM – 9:30 PM",
        licenceHolderName: data.licenceHolderName,
        status: "active",
        verificationStatus: "pending_review",
        qrGeneratedAt: nowIso,
        lastStockUpdatedAt: undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      db.licences.push({
        id: licenceId,
        pharmacyId,
        formType: data.licenceFormType,
        licenceNumber: data.licenceNumber,
        holderName: data.licenceHolderName,
        issuedDate: nowIso.slice(0, 10),
        validUntil:
          data.licenceValidUntil ||
          new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        licensedAddress: `${data.address}, ${data.city}, UP ${data.pincode}`,
        status: "under_verification",
        verificationStatus: "pending_review",
        updatedAt: nowIso,
      });

      db.pharmacists.push({
        id: pharmacistId,
        pharmacyId,
        fullName: data.pharmacistName,
        registrationNumber: data.pharmacistRegNo,
        councilName: "Uttar Pradesh State Pharmacy Council",
        qualification: data.pharmacistQualification,
        designation: data.pharmacistDesignation,
        photoUrl: "",
        photoConsentGiven: data.pharmacistPhotoConsent,
        photoConsentDate: data.pharmacistPhotoConsent ? nowIso : undefined,
        verificationStatus: "pending_review",
        isPrimary: true,
        updatedAt: nowIso,
      });

      db.subscriptions.push({
        id: subId,
        pharmacyId,
        plan: data.plan,
        monthlyPriceINR: planInfo.priceINR,
        setupFeePaid: false,
        status: "trial",
        startDate: nowIso,
        renewsAt,
      });

      db.notifications.push({
        id: createId("ntf"),
        pharmacyId,
        title: "Welcome to PharmaSetu — publish your first stock list",
        message: `Your public website /${requestedSlug} is live. Add your medicines (manually or via Excel) and click Publish Weekly Stock to complete your Website Readiness Checklist.`,
        type: "weekly_reminder",
        isRead: false,
        createdAt: nowIso,
      });

      db.auditLogs.push({
        id: createId("aud"),
        pharmacyId,
        actorUserId: userId,
        actorName: data.ownerName,
        actorRole: "owner",
        action: "PHARMACY_REGISTERED",
        details: `Registered ${data.pharmacyName} (/${requestedSlug}, ${data.pharmacyType}).`,
        createdAt: nowIso,
      });

      return user;
    });

    const tokens = issueAuthTokens(newUser);
    const res = NextResponse.json(
      {
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
          pharmacyId,
        },
        pharmacy: { id: pharmacyId, name: data.pharmacyName, slug: requestedSlug },
      },
      { status: 201 }
    );
    attachAuthCookies(res, tokens);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to complete pharmacy registration." },
      { status: 500 }
    );
  }
}
