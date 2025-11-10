import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const accounts = await prisma.account.findMany({ orderBy: { createdAt: "desc" } });
  const connectUrl = process.env.NEXT_PUBLIC_OAUTH_START_URL ?? "/api/auth/google/start";
  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Connected Accounts</h2>
        <a className="rounded bg-black text-white px-3 py-2 text-sm" href={connectUrl}>Connect Gmail</a>
      </div>
      <div className="grid gap-3">
        {accounts.map((a) => (
          <div key={a.id} className="rounded border bg-white p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">{a.email}</div>
              <div className="text-xs text-gray-500">Limit: {a.dailyLimit} ? Sent Today: {a.sentCountToday} ? Window: {a.sendingWindowStart}:00?{a.sendingWindowEnd}:00 {a.timezone}</div>
            </div>
            <div className="text-xs text-gray-500">{a.isActive ? "Active" : "Paused"}</div>
          </div>
        ))}
        {accounts.length === 0 && (
          <div className="text-sm text-gray-600">No accounts connected yet.</div>
        )}
      </div>
    </main>
  );
}
