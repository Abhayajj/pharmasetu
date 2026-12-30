import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import { mutateStore } from "@/lib/store";
import { createId, daysSince, getBaseUrl } from "@/lib/utils";

function isAuthorizedCron(req: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return process.env.VERCEL_ENV !== "production";
  }
  const auth = req.headers.get("authorization") || "";
  return auth === `Bearer ${cronSecret}`;
}

async function runReminderSweep(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: "Unauthorized cron trigger" }, { status: 401 });
  }

  const nowIso = new Date().toISOString();
  const baseUrl = getBaseUrl(req.nextUrl.origin);
  const emailQueue: Array<{ to: string; subject: string; html: string }> = [];

  const summary = await mutateStore((db) => {
    let stockAlertsCreated = 0;
    let licenceAlertsCreated = 0;

    for (const pharmacy of db.pharmacies) {
      if (pharmacy.status !== "active") continue;

      const owner = db.users.find(
        (u) => u.pharmacyId === pharmacy.id && u.role === "owner"
      );

      // 1. Weekly stock overdue (> 7 days)
      const days = daysSince(pharmacy.lastStockUpdatedAt);
      if (days === null || days > 7) {
        const recentAlert = db.notifications.some(
          (n) =>
            n.pharmacyId === pharmacy.id &&
            n.type === "weekly_reminder" &&
            !n.isRead &&
            (daysSince(n.createdAt) ?? 99) < 7
        );
        if (!recentAlert) {
          const msg =
            days === null
              ? `Publish your first weekly medicine stock list on /${pharmacy.slug}.`
              : `Your public stock list on /${pharmacy.slug} was last updated ${days} days ago. Please refresh it.`;
          db.notifications.push({
            id: createId("ntf"),
            pharmacyId: pharmacy.id,
            title: "Weekly stock update reminder",
            message: msg,
            type: "weekly_reminder",
            isRead: false,
            createdAt: nowIso,
          });
          stockAlertsCreated++;
          if (owner) {
            emailQueue.push({
              to: owner.email,
              subject: `Weekly stock update reminder — ${pharmacy.name}`,
              html: `<p>Hi ${owner.name},</p><p>${msg}</p><p><a href="${baseUrl}/dashboard/inventory">Update your stock now</a></p>`,
            });
          }
        }
      }

      // 2. Licence expiring within 60 days or expired
      const licences = db.licences.filter((l) => l.pharmacyId === pharmacy.id);
      for (const lic of licences) {
        const expiry = new Date(lic.validUntil);
        if (Number.isNaN(expiry.getTime())) continue;
        const daysLeft = Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 60) {
          if (daysLeft < 0 && lic.status !== "expired") {
            lic.status = "expired";
          } else if (daysLeft >= 0 && lic.status === "active") {
            lic.status = "expiring_soon";
          }
          const recentLicAlert = db.notifications.some(
            (n) =>
              n.pharmacyId === pharmacy.id &&
              n.type === "licence_alert" &&
              n.message.includes(lic.licenceNumber) &&
              (daysSince(n.createdAt) ?? 99) < 14
          );
          if (!recentLicAlert) {
            const msg =
              daysLeft < 0
                ? `Drug licence ${lic.licenceNumber} expired on ${lic.validUntil}. Please renew and update your website.`
                : `Drug licence ${lic.licenceNumber} expires in ${daysLeft} day(s) (${lic.validUntil}).`;
            db.notifications.push({
              id: createId("ntf"),
              pharmacyId: pharmacy.id,
              title: daysLeft < 0 ? "Drug licence expired" : "Drug licence renewal due",
              message: msg,
              type: "licence_alert",
              isRead: false,
              createdAt: nowIso,
            });
            licenceAlertsCreated++;
            if (owner) {
              emailQueue.push({
                to: owner.email,
                subject: `Licence Alert: ${lic.licenceNumber} — ${pharmacy.name}`,
                html: `<p>Hi ${owner.name},</p><p>${msg}</p><p><a href="${baseUrl}/dashboard/licences">Update licence details</a></p>`,
              });
            }
          }
        }
      }
    }

    return { stockAlertsCreated, licenceAlertsCreated };
  });

  let emailsSent = 0;
  for (const mail of emailQueue) {
    const res = await sendEmail(mail);
    if (res.sent) emailsSent++;
  }

  return NextResponse.json({
    ok: true,
    ...summary,
    emailsSent,
    ranAt: nowIso,
  });
}

export async function GET(req: NextRequest) {
  return runReminderSweep(req);
}

export async function POST(req: NextRequest) {
  return runReminderSweep(req);
}
