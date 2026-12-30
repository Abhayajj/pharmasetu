import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { loadStore, mutateStore } from "@/lib/store";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await loadStore();
  const tickets = [...(db.supportTickets ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json({ tickets });
}

const patchSchema = z.object({
  id: z.string(),
  status: z.enum(["open", "in_progress", "resolved"]),
});

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid ticket update." }, { status: 400 });
  }
  const ok = await mutateStore((db) => {
    const ticket = (db.supportTickets ?? []).find((t) => t.id === parsed.data.id);
    if (!ticket) return false;
    ticket.status = parsed.data.status;
    return true;
  });
  if (!ok) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
