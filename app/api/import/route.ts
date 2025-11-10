import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parse as parseCsvSync } from "csv-parse/sync";

function parseCsv(text: string): Array<Record<string, string>> {
  const records = parseCsvSync(text, { columns: true, skip_empty_lines: true });
  return records as Array<Record<string, string>>;
}

async function fetchCsv(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch sheet");
  return await res.text();
}

export async function POST(req: Request) {
  const body = await req.json();
  const { campaignId, csv, sheetUrl } = body ?? {};
  if (!campaignId) return NextResponse.json({ error: "Missing campaignId" }, { status: 400 });

  let rows: Array<Record<string, string>> = [];
  if (csv) rows = parseCsv(csv);
  else if (sheetUrl) rows = parseCsv(await fetchCsv(sheetUrl));
  else return NextResponse.json({ error: "Provide csv or sheetUrl" }, { status: 400 });

  const leadsData = rows.map((r) => ({
    email: String(r.email || r.Email || r.EMAIL || "").trim(),
    firstName: (r.first_name || r.firstname || r.FirstName || "").trim() || null,
    lastName: (r.last_name || r.lastname || r.LastName || "").trim() || null,
    company: (r.company || r.Company || "").trim() || null,
    custom: r,
    campaignId,
  }));
  const valid = leadsData.filter((l) => l.email.includes("@"));
  if (valid.length === 0) return NextResponse.json({ error: "No valid emails" }, { status: 400 });

  await prisma.$transaction(async (tx) => {
    for (const l of valid) {
      await tx.lead.create({ data: l });
    }
  });

  return NextResponse.json({ imported: valid.length });
}
