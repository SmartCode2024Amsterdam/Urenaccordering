import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { weekLabel } from "@/lib/week";
import { decisionEmailHtml } from "@/lib/mail-templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req, { params }) {
  const { token } = await params;
  const body = await req.json().catch(() => ({}));
  const decision = body.decision;
  const note = (body.note || "").slice(0, 500);

  if (!["approved", "rejected"].includes(decision)) {
    return NextResponse.json({ error: "Ongeldige keuze." }, { status: 400 });
  }

  const ts = await prisma.timesheet.findUnique({
    where: { approveToken: token },
    include: { employee: true },
  });
  if (!ts) {
    return NextResponse.json({ error: "Onbekende link." }, { status: 404 });
  }
  if (ts.status !== "submitted") {
    return NextResponse.json(
      { error: "Deze uren zijn niet (meer) in behandeling." },
      { status: 409 }
    );
  }

  const updated = await prisma.timesheet.update({
    where: { id: ts.id },
    data: { status: decision, decidedAt: new Date(), decisionNote: note },
  });

  try {
    await sendEmail({
      to: ts.employee.email,
      subject: `Uren ${
        decision === "approved" ? "goedgekeurd" : "afgekeurd"
      } — ${weekLabel(ts.weekStart)}`,
      html: decisionEmailHtml(
        ts.employee.name,
        weekLabel(ts.weekStart),
        decision,
        updated.decisionNote
      ),
    });
  } catch (err) {
    return NextResponse.json({
      ok: true,
      warning: "Besluit opgeslagen, maar de mail naar de medewerker faalde.",
    });
  }

  return NextResponse.json({ ok: true });
}
