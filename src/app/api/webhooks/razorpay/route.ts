import { NextRequest, NextResponse } from "next/server";
import { PLAN_CATALOG } from "@/lib/constants";
import { generateInvoiceNumber, verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { mutateStore } from "@/lib/store";
import { createId, formatINR } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
            method?: string;
          };
        };
      };
    };

    const paymentEntity = event.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const rzpPaymentId = paymentEntity?.id;
    if (!orderId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const nowIso = new Date().toISOString();

    await mutateStore((db) => {
      const payment = db.payments.find((p) => p.razorpayOrderId === orderId);
      if (!payment) return;

      if (event.event === "payment.captured" && payment.status !== "paid") {
        const paidCount = db.payments.filter((p) => p.status === "paid").length;
        payment.status = "paid";
        payment.paidAt = nowIso;
        payment.razorpayPaymentId = rzpPaymentId || payment.razorpayPaymentId;
        payment.reference = rzpPaymentId || payment.reference;
        payment.method = paymentEntity?.method
          ? `Razorpay (${paymentEntity.method})`
          : "Razorpay";
        payment.invoiceNumber =
          payment.invoiceNumber || generateInvoiceNumber(paidCount + 1);

        const sub = db.subscriptions.find((s) => s.pharmacyId === payment.pharmacyId);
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

        db.auditLogs.push({
          id: createId("aud"),
          pharmacyId: payment.pharmacyId,
          actorUserId: "razorpay_webhook",
          actorName: "Razorpay Webhook",
          actorRole: "super_admin",
          action: "WEBHOOK_PAYMENT_CAPTURED",
          details: `Captured ${formatINR(payment.amountINR)} (${payment.invoiceNumber}).`,
          createdAt: nowIso,
        });
      } else if (event.event === "payment.failed" && payment.status === "pending") {
        payment.status = "failed";
        payment.razorpayPaymentId = rzpPaymentId || payment.razorpayPaymentId;
      } else if (event.event === "refund.processed") {
        payment.status = "refunded";
        db.notifications.push({
          id: createId("ntf"),
          pharmacyId: payment.pharmacyId,
          title: "Refund processed",
          message: `Refund for payment ${payment.reference} (${formatINR(payment.amountINR)}) has been processed.`,
          type: "system",
          isRead: false,
          createdAt: nowIso,
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
