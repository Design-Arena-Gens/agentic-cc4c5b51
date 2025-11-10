import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  const campaigns = await prisma.campaign.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Campaigns</h2>
        <Link className="rounded bg-black text-white px-3 py-2 text-sm" href="/campaigns/new">New Campaign</Link>
      </div>
      <div className="grid gap-3">
        {campaigns.map((c) => (
          <div key={c.id} className="rounded border bg-white p-4">
            <div className="font-medium">{c.name}</div>
            <div className="text-xs text-gray-500">Follow-ups configured: {[c.followUp1Tpl?1:0,c.followUp2Tpl?1:0,c.followUp3Tpl?1:0].filter(Boolean).length}</div>
          </div>
        ))}
        {campaigns.length === 0 && (
          <div className="text-sm text-gray-600">No campaigns yet.</div>
        )}
      </div>
    </main>
  );
}
