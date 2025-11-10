import { NextResponse } from "next/server";
import { scheduleInitialSends } from "@/lib/scheduler";

export async function POST(req: Request) {
  const { campaignId } = await req.json();
  if (!campaignId) return NextResponse.json({ error: "Missing campaignId" }, { status: 400 });
  const res = await scheduleInitialSends(campaignId);
  return NextResponse.json(res);
}
