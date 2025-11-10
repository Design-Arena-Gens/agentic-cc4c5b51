import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [accounts, leads, jobs, sent] = await Promise.all([
    prisma.account.count(),
    prisma.lead.count(),
    prisma.emailJob.count(),
    prisma.emailMessage.count({ where: { status: "SENT" } as any }),
  ]);

  return (
    <main className="space-y-6">
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Accounts" value={accounts} />
        <StatCard label="Leads" value={leads} />
        <StatCard label="Queued Jobs" value={jobs} />
        <StatCard label="Emails Sent" value={sent} />
      </section>
      <section>
        <div className="rounded border bg-white p-4">
          <h2 className="font-medium mb-2">Quick links</h2>
          <ul className="list-disc ml-6 text-sm space-y-1">
            <li><a className="underline" href="/accounts">Connect Gmail accounts</a></li>
            <li><a className="underline" href="/campaigns">Create a campaign</a></li>
            <li><a className="underline" href="/import">Import leads (CSV/Sheets)</a></li>
          </ul>
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border bg-white p-4">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}
