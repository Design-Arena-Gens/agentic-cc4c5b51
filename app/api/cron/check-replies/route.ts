import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { listRecentRepliesFromLead } from "@/lib/gmail";
import { classifyReply } from "@/lib/personalize";

export const dynamic = "force-dynamic";

export async function GET() {
  const accounts = await prisma.account.findMany({ where: { isActive: true } });
  const leads = await prisma.lead.findMany({ where: { status: "EMAILED" } as any, take: 100 });
  let checked = 0;
  for (const account of accounts) {
    for (const lead of leads) {
      const messages = await listRecentRepliesFromLead(account.id, lead.email, 14);
      for (const m of messages) {
        const snippet = (m.snippet ?? "").slice(0, 500);
        const classification = await classifyReply(snippet);
        if (classification) {
          await prisma.$transaction(async (tx) => {
            await tx.reply.create({ data: {
              classification: classification as any,
              snippet,
              rawId: m.id ?? null,
              accountId: account.id,
              leadId: lead.id,
              campaignId: lead.campaignId,
            }});
            // stop future sequences
            await tx.emailJob.updateMany({ where: { leadId: lead.id, status: "QUEUED" }, data: { status: "CANCELLED" } });
            // mark lead
            await tx.lead.update({ where: { id: lead.id }, data: { status: classification === "UNSUBSCRIBE" ? "UNSUBSCRIBED" : "REPLIED", lastReplyAt: new Date() } });
          });
        }
      }
      checked += 1;
    }
  }
  return NextResponse.json({ checked });
}
