import { NextResponse } from "next/server";
import { createOAuthClient } from "@/lib/gmail";
import { google } from "googleapis";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  const oauth2Client = createOAuthClient();
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);

  const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
  const me = await oauth2.userinfo.get();
  const email = me.data.email!;
  const displayName = me.data.name ?? null;

  const account = await prisma.account.upsert({
    where: { email },
    update: {
      refreshToken: tokens.refresh_token ?? "",
      accessToken: tokens.access_token ?? null,
      accessTokenExp: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
      scope: tokens.scope ?? null,
      displayName: displayName ?? undefined,
      isActive: true,
    },
    create: {
      email,
      displayName: displayName ?? undefined,
      refreshToken: tokens.refresh_token ?? "",
      accessToken: tokens.access_token ?? null,
      accessTokenExp: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
      scope: tokens.scope ?? null,
    },
  });

  const redirect = new URL("/accounts", req.url);
  return NextResponse.redirect(redirect);
}
