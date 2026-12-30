import { NextResponse } from "next/server";
import { BUSINESS_CONFIG } from "@/lib/business";
import { PLAN_CATALOG } from "@/lib/constants";
import { getRazorpayPublicKeyId, isRazorpayConfigured } from "@/lib/razorpay";

export async function GET() {
  return NextResponse.json({
    razorpayEnabled: isRazorpayConfigured(),
    razorpayKeyId: isRazorpayConfigured() ? getRazorpayPublicKeyId() : null,
    setupFeeINR: BUSINESS_CONFIG.setupFeeINR,
    gstRatePercent: BUSINESS_CONFIG.gstRatePercent,
    gstRegistered: Boolean(BUSINESS_CONFIG.gstin),
    plans: PLAN_CATALOG,
  });
}
