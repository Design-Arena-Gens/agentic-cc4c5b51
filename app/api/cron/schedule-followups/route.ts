import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withJitterSeconds } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET() {
  // find leads that have been emailed, no reply, and due for next follow-up
  const leads = await prisma.lead.findMany({ where: { status: "EMAILED" } as any, include: { campaign: true } });
  let scheduled = 0;
  const now = new Date();
  for (const lead of leads) {
    const stage = lead.followUpStage;
    const c = lead.campaign;
    let nextDays: number | null = null;
    let hasTpl = false;
    if (stage === 0 && c.followUp1Tpl) { nextDays = c.followUp1Days ?? 3; hasTpl = true; }
    else if (stage === 1 && c.followUp2Tpl) { nextDays = c.followUp2Days ?? 5; hasTpl = true; }
    else if (stage === 2 && c.followUp3Tpl) { nextDays = c.followUp3Days ?? 7; hasTpl = true; }
    if (!hasTpl || nextDays == null) continue;

    const dueAt = new Date((lead.lastSentAt ?? now).getTime() + nextDays * 24 * 60 * 60 * 1000);
    if (dueAt <= now) {
      // create a new job; account rotation will be decided at send-time dispatcher or here we leave account nullable
      await prisma.emailJob.create({ data: {
        scheduledAt: withJitterSeconds(now, 30, 120),
        status: "QUEUED",
        type: "send",
        stage: stage + 1,
        leadId: lead.id,
        campaignId: lead.campaignId,
      }});
      scheduled += 1;
    }
  }
  return NextResponse.json({ scheduled });
}
