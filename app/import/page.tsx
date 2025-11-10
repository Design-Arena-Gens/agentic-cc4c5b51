"use client";
import { useState } from "react";

export default function ImportPage() {
  const [campaignId, setCampaignId] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [csvText, setCsvText] = useState("");
  const [loading, setLoading] = useState(false);

  async function importCsv() {
    setLoading(true);
    const res = await fetch("/api/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ campaignId, csv: csvText }) });
    setLoading(false);
    if (res.ok) alert("Imported"); else alert("Failed");
  }

  async function importSheet() {
    setLoading(true);
    const res = await fetch("/api/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ campaignId, sheetUrl }) });
    setLoading(false);
    if (res.ok) alert("Imported"); else alert("Failed");
  }

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Import Leads</h2>
      <div className="grid gap-4 max-w-3xl">
        <label className="text-sm">Campaign ID<input className="mt-1 w-full rounded border p-2" value={campaignId} onChange={(e)=>setCampaignId(e.target.value)} placeholder="Campaign ID" /></label>
        <div className="rounded border bg-white p-4">
          <div className="font-medium mb-2">Paste CSV</div>
          <textarea className="w-full h-48 rounded border p-2" value={csvText} onChange={(e)=>setCsvText(e.target.value)} placeholder="email,first_name,last_name,company\nfoo@example.com,Jane,Doe,ACME" />
          <button disabled={loading} onClick={importCsv} className="mt-2 rounded bg-black text-white px-3 py-2 text-sm">Import CSV</button>
        </div>
        <div className="rounded border bg-white p-4">
          <div className="font-medium mb-2">Google Sheets URL (public CSV export link)</div>
          <input className="w-full rounded border p-2" value={sheetUrl} onChange={(e)=>setSheetUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/.../export?format=csv" />
          <button disabled={loading} onClick={importSheet} className="mt-2 rounded bg-black text-white px-3 py-2 text-sm">Import Sheet</button>
        </div>
      </div>
    </main>
  );
}
