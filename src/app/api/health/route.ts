import { NextResponse } from "next/server";
import { isDemoAccountsEnabled } from "@/lib/business";
import { isEmailConfigured } from "@/lib/email";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { getStorageBackend } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    storage: getStorageBackend(),
    razorpayConfigured: isRazorpayConfigured(),
    emailConfigured: isEmailConfigured(),
    demoAccountsEnabled: isDemoAccountsEnabled(),
    timestamp: new Date().toISOString(),
  });
}
