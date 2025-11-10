import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const { name, subjectTpl, bodyTpl } = body ?? {};
  if (!name || !subjectTpl || !bodyTpl) return NextResponse.json({ error: "Missing" }, { status: 400 });
  const created = await prisma.campaign.create({ data: { name, subjectTpl, bodyTpl } });
  return NextResponse.json({ id: created.id });
}
