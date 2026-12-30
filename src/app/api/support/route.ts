import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BUSINESS_CONFIG } from "@/lib/business";
import { sendEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";
import { getClientIpHint } from "@/lib/validation";

const supportSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(24).optional().default(""),
  pharmacySlug: z.string().max(60).optional().default(""),
  category: z.enum([
    "support",
    "billing",
    "grievance",
    "dpdp_request",
    "compliance",
  ]),
  subject: z.string().min(4).max(140),
  message: z.string().min(10).max(2000),
});

export async function POST(req: NextRequest) {
  const ip = getClientIpHint(req.headers);
  const limit = checkRateLimit(`support:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes before retrying." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = supportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields (message min 10 characters)." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const ticket = await mutateStore((db) => {
      if (!db.supportTickets) db.supportTickets = [];
      const created = {
        id: createId("tkt"),
        ...parsed.data,
        status: "open" as const,
        createdAt: nowIso,
      };
      db.supportTickets.push(created);
      return created;
    });

    await sendEmail({
      to:
        parsed.data.category === "grievance" || parsed.data.category === "dpdp_request"
          ? BUSINESS_CONFIG.grievanceEmail
          : BUSINESS_CONFIG.supportEmail,
      subject: `[PharmaSetu ${parsed.data.category}] ${parsed.data.subject} (${ticket.id})`,
      html: `<p><strong>From:</strong> ${parsed.data.name} (${parsed.data.email})</p><p><strong>Phone:</strong> ${parsed.data.phone || "—"}</p><p><strong>Pharmacy Slug:</strong> ${parsed.data.pharmacySlug || "—"}</p><p><strong>Message:</strong><br/>${parsed.data.message.replace(/\n/g, "<br/>")}</p>`,
    });

    return NextResponse.json({ ok: true, ticketId: ticket.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not submit your message. Please email us directly." },
      { status: 500 }
    );
  }
}
