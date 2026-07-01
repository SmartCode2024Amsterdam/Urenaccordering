import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdmin } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "Niet gemachtigd" }, { status: 401 });
  }
  const employees = await prisma.employee.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json(employees);
}

export async function POST(req) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "Niet gemachtigd" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const name = (body.name || "").trim();
  const email = (body.email || "").trim().toLowerCase();

  if (!name || !email) {
    return NextResponse.json(
      { error: "Naam en e-mail zijn verplicht." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Ongeldig e-mailadres." },
      { status: 400 }
    );
  }

  try {
    const employee = await prisma.employee.create({ data: { name, email } });
    return NextResponse.json(employee, { status: 201 });
  } catch (err) {
    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "Dit e-mailadres bestaat al." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Aanmaken mislukt." }, { status: 500 });
  }
}
