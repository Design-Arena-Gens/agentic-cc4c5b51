"use client";
import { useState } from "react";

export default function NewCampaignPage() {
  const [name, setName] = useState("");
  const [subjectTpl, setSubjectTpl] = useState("Hey {first_name}");
  const [bodyTpl, setBodyTpl] = useState("Hi {first_name},\n\n<your message>\n\n? Your Name");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    const res = await fetch("/api/campaigns", { method: "POST", body: JSON.stringify({ name, subjectTpl, bodyTpl }) });
    setLoading(false);
    if (res.ok) window.location.href = "/campaigns";
    else alert("Failed to create campaign");
  }

  return (
    <main className="space-y-4">
      <h2 className="text-xl font-semibold">New Campaign</h2>
      <div className="grid gap-3 max-w-2xl">
        <label className="text-sm">Name<input className="mt-1 w-full rounded border p-2" value={name} onChange={(e)=>setName(e.target.value)} /></label>
        <label className="text-sm">Subject Template<input className="mt-1 w-full rounded border p-2" value={subjectTpl} onChange={(e)=>setSubjectTpl(e.target.value)} /></label>
        <label className="text-sm">Body Template<textarea className="mt-1 w-full rounded border p-2 h-40" value={bodyTpl} onChange={(e)=>setBodyTpl(e.target.value)} /></label>
        <button disabled={loading} onClick={submit} className="rounded bg-black text-white px-3 py-2 text-sm w-fit">{loading?"Saving...":"Create"}</button>
      </div>
    </main>
  );
}
