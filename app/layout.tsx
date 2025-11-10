import "@/app/globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Gmail Outreach Agent",
  description: "Personalized cold email automation",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <div className="max-w-6xl mx-auto p-6">
          <header className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Gmail Outreach Agent</h1>
            <nav className="space-x-4 text-sm">
              <a href="/" className="hover:underline">Dashboard</a>
              <a href="/import" className="hover:underline">Import Leads</a>
              <a href="/accounts" className="hover:underline">Accounts</a>
              <a href="/campaigns" className="hover:underline">Campaigns</a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
