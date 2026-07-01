import { NextResponse } from "next/server";
import { startWeekForAll } from "@/lib/week-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Wordt elke maandag door Vercel Cron aangeroepen (zie vercel.json).
// Vercel stuurt automatisch "Authorization: Bearer <CRON_SECRET>" mee.
export async function GET(req) {
  const auth = req.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    auth !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Niet gemachtigd" }, { status: 401 });
  }
  try {
    const result = await startWeekForAll();
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
