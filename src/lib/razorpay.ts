import crypto from "crypto";
import { BUSINESS_CONFIG } from "./business";
import { PLAN_CATALOG } from "./constants";
import type { PlanTier } from "./types";

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() &&
      process.env.RAZORPAY_KEY_SECRET?.trim()
  );
}

export function getRazorpayPublicKeyId(): string | null {
  return (
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    process.env.RAZORPAY_KEY_ID?.trim() ||
    null
  );
}

export function calculatePlanAmount(plan: PlanTier, includeSetupFee: boolean) {
  const monthlySubtotal = PLAN_CATALOG[plan].priceINR;
  const setupFee = includeSetupFee ? BUSINESS_CONFIG.setupFeeINR : 0;
  const subtotalINR = monthlySubtotal + setupFee;
  const gstRatePercent = BUSINESS_CONFIG.gstRatePercent;
  const gstAmountINR = Math.round(subtotalINR * (gstRatePercent / 100) * 100) / 100;
  const totalINR = Math.round((subtotalINR + gstAmountINR) * 100) / 100;
  const amountPaise = Math.round(totalINR * 100);
  return {
    monthlySubtotal,
    setupFee,
    subtotalINR,
    gstRatePercent,
    gstAmountINR,
    totalINR,
    amountPaise,
  };
}

export function generateInvoiceNumber(sequence: number): string {
  const now = new Date();
  const year = now.getFullYear();
  const fyStart = now.getMonth() >= 3 ? year : year - 1;
  const fyEnd = String((fyStart + 1) % 100).padStart(2, "0");
  return `PS-${fyStart}-${fyEnd}-${String(sequence).padStart(4, "0")}`;
}

export async function createRazorpayOrder(params: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{ id: string; amount: number; currency: string; status: string }> {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    throw new Error("Razorpay API credentials are not configured.");
  }

  const basic = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: "INR",
      receipt: params.receipt.slice(0, 40),
      notes: params.notes,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Razorpay order failed (${res.status}): ${errBody.slice(0, 200)}`);
  }

  return res.json();
}

export function verifyRazorpayCheckoutSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) return false;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(params.signature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !signature) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
