import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendGmailMessage } from "@/lib/gmail";
import { generateEmailCopy } from "@/lib/personalize";

export const dynamic = "force-dynamic";

export async function GET() {
  const now = new Date();
  // fetch up to N ready jobs
  const jobs = await prisma.emailJob.findMany({
    where: { status: "QUEUED", scheduledAt: { lte: now } } as any,
    orderBy: { scheduledAt: "asc" },
    take: 15,
    include: { lead: true, campaign: true, account: true },
  });

  let sent = 0;
  for (const job of jobs) {
    if (!job.account) continue;
    const account = job.account;

    // enforce per-account limit (includes warmup logic via stored dailyLimit/sentCountToday externally)
    if (account.sentCountToday >= account.dailyLimit) continue;

    const lead = job.lead;
    const template = job.stage === 0
      ? { subjectTpl: job.campaign.subjectTpl, bodyTpl: job.campaign.bodyTpl }
      : job.stage === 1 && job.campaign.followUp1Tpl ? { subjectTpl: job.campaign.subjectTpl, bodyTpl: job.campaign.followUp1Tpl }
      : job.stage === 2 && job.campaign.followUp2Tpl ? { subjectTpl: job.campaign.subjectTpl, bodyTpl: job.campaign.followUp2Tpl }
      : job.stage === 3 && job.campaign.followUp3Tpl ? { subjectTpl: job.campaign.subjectTpl, bodyTpl: job.campaign.followUp3Tpl }
      : { subjectTpl: job.campaign.subjectTpl, bodyTpl: job.campaign.bodyTpl };

    const { subject, body } = await generateEmailCopy(
      { first_name: lead.firstName ?? undefined, company: lead.company ?? undefined },
      template
    );

    try {
      const res = await sendGmailMessage(account.id, lead.email, subject, body);
      const messageId = res.id ?? null;
      const threadId = (res as any).threadId ?? null;
      await prisma.$transaction(async (tx) => {
        await tx.emailMessage.create({ data: {
          type: job.stage === 0 ? "initial" : `followup${job.stage}`,
          subject, body, status: "SENT", sentAt: new Date(), messageId, threadId,
          accountId: account.id, leadId: lead.id, campaignId: job.campaignId,
        }});
        await tx.emailJob.update({ where: { id: job.id }, data: { status: "SENT" } });
        await tx.account.update({ where: { id: account.id }, data: { sentCountToday: { increment: 1 }, lastSentAt: new Date() } });
        await tx.lead.update({ where: { id: lead.id }, data: { status: "EMAILED", lastSentAt: new Date(), followUpStage: job.stage } });
      });
      sent += 1;
    } catch (e) {
      await prisma.emailJob.update({ where: { id: job.id }, data: { status: "FAILED", attempts: { increment: 1 } } });
    }
  }

  return NextResponse.json({ processed: jobs.length, sent });
}
