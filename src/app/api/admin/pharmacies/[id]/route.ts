import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { PLAN_CATALOG } from "@/lib/constants";
import { mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";

const patchSchema = z.object({
  status: z.enum(["active", "pending", "suspended"]).optional(),
  verificationStatus: z
    .enum(["verified_internal", "pending_review", "changes_requested"])
    .optional(),
  plan: z.enum(["basic", "professional", "premium"]).optional(),
  recordPayment: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const updated = await mutateStore((db) => {
    const pharmacy = db.pharmacies.find((p) => p.id === id);
    if (!pharmacy) return null;

    if (parsed.data.status) {
      pharmacy.status = parsed.data.status;
      if (parsed.data.status === "suspended") {
        db.notifications.push({
          id: createId("ntf"),
          pharmacyId: id,
          title: "Public website temporarily suspended",
          message:
            "Your public pharmacy website has been temporarily suspended by PharmaSetu admin. Please review your account details or contact support.",
          type: "system",
          isRead: false,
          createdAt: nowIso,
        });
      }
    }
    if (parsed.data.verificationStatus) {
      pharmacy.verificationStatus = parsed.data.verificationStatus;
      if (parsed.data.verificationStatus === "verified_internal") {
        db.licences.forEach((l) => {
          if (l.pharmacyId === id) {
            l.verificationStatus = "verified_internal";
            if (l.status === "under_verification") l.status = "active";
          }
        });
        db.pharmacists.forEach((ph) => {
          if (ph.pharmacyId === id) ph.verificationStatus = "verified_internal";
        });
        db.notifications.push({
          id: createId("ntf"),
          pharmacyId: id,
          title: "Internal platform review completed",
          message:
            "PharmaSetu has completed an internal review of your submitted pharmacy records. Reminder: this is not government certification or approval.",
          type: "verification",
          isRead: false,
          createdAt: nowIso,
        });
      } else if (parsed.data.verificationStatus === "changes_requested") {
        db.notifications.push({
          id: createId("ntf"),
          pharmacyId: id,
          title: "Updates requested on your pharmacy profile",
          message:
            "PharmaSetu internal review flagged items requiring correction. Please check your drug licences, pharmacist details, and weekly stock list.",
          type: "verification",
          isRead: false,
          createdAt: nowIso,
        });
      }
    }
    if (parsed.data.plan) {
      const planInfo = PLAN_CATALOG[parsed.data.plan];
      let existingSub = db.subscriptions.find((s) => s.pharmacyId === id);
      if (existingSub) {
        existingSub.plan = parsed.data.plan;
        existingSub.monthlyPriceINR = planInfo.priceINR;
        existingSub.status = "active";
      } else {
        existingSub = {
          id: createId("sub"),
          pharmacyId: id,
          plan: parsed.data.plan,
          monthlyPriceINR: planInfo.priceINR,
          setupFeePaid: false,
          status: "active",
          startDate: nowIso,
          renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 10),
        };
        db.subscriptions.push(existingSub);
      }
      if (parsed.data.recordPayment) {
        db.payments.push({
          id: createId("pay"),
          pharmacyId: id,
          subscriptionId: existingSub.id,
          amountINR: planInfo.priceINR,
          type: "monthly",
          method: "Admin Recorded",
          status: "paid",
          paidAt: nowIso,
          reference: `ADM${Date.now().toString().slice(-8)}`,
        });
      }
    }
    pharmacy.updatedAt = nowIso;

    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: id,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "ADMIN_PHARMACY_UPDATED",
      details: `Updated ${pharmacy.name}: ${JSON.stringify(parsed.data)}`,
      createdAt: nowIso,
    });
    return pharmacy;
  });

  if (!updated) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }
  return NextResponse.json({ pharmacy: updated });
}
