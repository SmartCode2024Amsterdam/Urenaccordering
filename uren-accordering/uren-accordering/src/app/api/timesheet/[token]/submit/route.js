import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { weekLabel, DAY_KEYS } from "@/lib/week";
import { baseUrl } from "@/lib/urls";
import { approveEmailHtml } from "@/lib/mail-templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clampHours(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, 24);
}

export async function POST(req, { params }) {
  const { token } = await params;
  const body = await req.json().catch(() => ({}));

  const ts = await prisma.timesheet.findUnique({
    where: { fillToken: token },
    include: { employee: true },
  });
  if (!ts) {
    return NextResponse.json({ error: "Onbekende link." }, { status: 404 });
  }
  if (ts.status === "approved") {
    return NextResponse.json(
      { error: "Deze week is al goedgekeurd en kan niet meer gewijzigd worden." },
      { status: 409 }
    );
  }

  const data = { note: (body.note || "").slice(0, 500) };
  for (const key of DAY_KEYS) data[key] = clampHours(body[key]);
  data.status = "submitted";
  data.submittedAt = new Date();
  data.decidedAt = null;
  data.decisionNote = "";

  const updated = await prisma.timesheet.update({
    where: { id: ts.id },
    data,
  });

  const total = DAY_KEYS.reduce((sum, k) => sum + updated[k], 0);
  const link = `${baseUrl()}/accorderen/${ts.approveToken}`;

  try {
    await sendEmail({
      to: ts.approverEmail,
      subject: `Accorderen: ${ts.employee.name} — ${weekLabel(ts.weekStart)}`,
      html: approveEmailHtml(
        ts.employee.name,
        weekLabel(ts.weekStart),
        total,
        link
      ),
    });
  } catch (err) {
    // Uren zijn opgeslagen; alleen de mail faalde.
    return NextResponse.json({
      ok: true,
      total,
      warning: "Uren opgeslagen, maar de mail naar de goedkeurder faalde.",
    });
  }

  return NextResponse.json({ ok: true, total });
}
