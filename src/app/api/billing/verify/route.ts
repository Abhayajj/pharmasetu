import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { PLAN_CATALOG } from "@/lib/constants";
import { sendEmail } from "@/lib/email";
import { generateInvoiceNumber, verifyRazorpayCheckoutSignature } from "@/lib/razorpay";
import { mutateStore } from "@/lib/store";
import { createId, formatINR } from "@/lib/utils";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(6),
  razorpay_payment_id: z.string().min(6),
  razorpay_signature: z.string().min(10),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing Razorpay payment confirmation fields." },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const valid = verifyRazorpayCheckoutSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!valid) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const result = await mutateStore((db) => {
      const payment = db.payments.find(
        (p) =>
          p.pharmacyId === session.pharmacyId &&
          p.razorpayOrderId === razorpay_order_id
      );
      if (!payment) return null;

      // Idempotency guard: if already marked paid (e.g., via webhook), return existing invoice
      if (payment.status === "paid") {
        return { payment, alreadyProcessed: true };
      }

      const paidCount = db.payments.filter((p) => p.status === "paid").length;
      payment.status = "paid";
      payment.paidAt = nowIso;
      payment.razorpayPaymentId = razorpay_payment_id;
      payment.reference = razorpay_payment_id;
      payment.invoiceNumber = payment.invoiceNumber || generateInvoiceNumber(paidCount + 1);

      const sub = db.subscriptions.find((s) => s.pharmacyId === session.pharmacyId);
      if (sub) {
        if (payment.plan) {
          sub.plan = payment.plan;
          sub.monthlyPriceINR = PLAN_CATALOG[payment.plan].priceINR;
        }
        if (payment.includesSetupFee) {
          sub.setupFeePaid = true;
        }
        sub.status = "active";
        const baseTime = Math.max(
          Date.now(),
          new Date(sub.renewsAt).getTime() || Date.now()
        );
        sub.renewsAt = new Date(baseTime + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10);
      }

      db.notifications.push({
        id: createId("ntf"),
        pharmacyId: session.pharmacyId!,
        title: "Payment received — subscription active",
        message: `Thank you! Payment ${formatINR(payment.amountINR)} (${payment.invoiceNumber}) was verified and your plan is active.`,
        type: "system",
        isRead: false,
        createdAt: nowIso,
      });

      db.auditLogs.push({
        id: createId("aud"),
        pharmacyId: session.pharmacyId,
        actorUserId: session.sub,
        actorName: session.name,
        actorRole: session.role,
        action: "PAYMENT_VERIFIED",
        details: `Verified Razorpay payment ${razorpay_payment_id} (${formatINR(payment.amountINR)}, invoice ${payment.invoiceNumber}).`,
        createdAt: nowIso,
      });

      return { payment, alreadyProcessed: false };
    });

    if (!result) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (!result.alreadyProcessed) {
      await sendEmail({
        to: session.email,
        subject: `PharmaSetu Payment Receipt — ${result.payment.invoiceNumber}`,
        html: `<p>Hi ${session.name},</p><p>We received your payment of <strong>${formatINR(
          result.payment.amountINR
        )}</strong> (Ref: ${razorpay_payment_id}, Invoice: ${
          result.payment.invoiceNumber
        }). Your PharmaSetu subscription is active.</p><p>You can download your PDF receipt anytime from your dashboard billing page.</p>`,
      });
    }

    return NextResponse.json({
      ok: true,
      payment: result.payment,
      alreadyProcessed: result.alreadyProcessed,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
