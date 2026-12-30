import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { loadStore, mutateStore } from "@/lib/store";
import {
  calculatePlanAmount,
  createRazorpayOrder,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpay";
import { createId } from "@/lib/utils";

const orderSchema = z.object({
  plan: z.enum(["basic", "professional", "premium"]),
  billingGstin: z.string().max(20).optional().default(""),
  billingAddress: z.string().max(240).optional().default(""),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        error:
          "Razorpay keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please select a valid subscription plan." },
        { status: 400 }
      );
    }

    const db = await loadStore();
    const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
    if (!pharmacy) {
      return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
    }
    const existingSub = db.subscriptions.find((s) => s.pharmacyId === pharmacy.id);
    const includeSetupFee = !existingSub?.setupFeePaid;

    // Always calculate pricing on the server — never trust client totals
    const pricing = calculatePlanAmount(parsed.data.plan, includeSetupFee);
    const receipt = `ps_${pharmacy.id.slice(-8)}_${Date.now().toString(36)}`;

    const order = await createRazorpayOrder({
      amountPaise: pricing.amountPaise,
      receipt,
      notes: {
        pharmacyId: pharmacy.id,
        pharmacySlug: pharmacy.slug,
        plan: parsed.data.plan,
        includeSetupFee: includeSetupFee ? "true" : "false",
      },
    });

    const nowIso = new Date().toISOString();
    const paymentId = createId("pay");

    await mutateStore((draft) => {
      let sub = draft.subscriptions.find((s) => s.pharmacyId === pharmacy.id);
      if (!sub) {
        sub = {
          id: createId("sub"),
          pharmacyId: pharmacy.id,
          plan: parsed.data.plan,
          monthlyPriceINR: pricing.monthlySubtotal,
          setupFeePaid: false,
          status: "trial",
          startDate: nowIso,
          renewsAt: nowIso.slice(0, 10),
        };
        draft.subscriptions.push(sub);
      }
      if (parsed.data.billingGstin) sub.billingGstin = parsed.data.billingGstin.trim();
      if (parsed.data.billingAddress) sub.billingAddress = parsed.data.billingAddress.trim();

      draft.payments.push({
        id: paymentId,
        pharmacyId: pharmacy.id,
        subscriptionId: sub.id,
        plan: parsed.data.plan,
        amountINR: pricing.totalINR,
        subtotalINR: pricing.subtotalINR,
        gstRatePercent: pricing.gstRatePercent,
        gstAmountINR: pricing.gstAmountINR,
        includesSetupFee: includeSetupFee,
        type: includeSetupFee ? "setup" : "monthly",
        method: "Razorpay",
        status: "pending",
        paidAt: nowIso,
        reference: order.id,
        razorpayOrderId: order.id,
      });
    });

    return NextResponse.json({
      orderId: order.id,
      amountPaise: order.amount,
      currency: order.currency,
      keyId: getRazorpayPublicKeyId(),
      paymentRecordId: paymentId,
      pricing,
      prefill: {
        name: session.name,
        email: session.email,
        contact: pharmacy.phone,
      },
      pharmacyName: pharmacy.name,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not initiate payment order.",
      },
      { status: 500 }
    );
  }
}
