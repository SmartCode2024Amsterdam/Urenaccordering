import { NextResponse } from "next/server";
import { checkAdmin } from "@/lib/auth";
import { startWeekForAll } from "@/lib/week-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "Niet gemachtigd" }, { status: 401 });
  }
  try {
    const result = await startWeekForAll();
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
