import { NextResponse } from "next/server";
import { getClientByAccessCode } from "@/lib/notion";
import { createSessionToken } from "@/lib/session";

const required = ["NOTION_TOKEN", "NOTION_CLIENTS_DATA_SOURCE", "SESSION_SECRET"] as const;

export async function POST(request: Request) {
  const { code } = await request.json();
  if (typeof code !== "string" || !/^[A-Za-z0-9-]{4,64}$/.test(code)) return NextResponse.json({ error: "Enter a valid access code." }, { status: 400 });
  if (required.some((name) => !process.env[name])) return NextResponse.json({ error: "The portal is not configured yet. Please contact your project team." }, { status: 503 });
  try {
    const client = await getClientByAccessCode(code.toUpperCase());
    if (!client) return NextResponse.json({ error: "That access code is invalid or no longer active." }, { status: 401 });
    const response = NextResponse.json({ ok: true });
    response.cookies.set("portal_session", await createSessionToken(client), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800 });
    return response;
  } catch {
    return NextResponse.json({ error: "We can’t reach the client workspace right now. Please try again shortly." }, { status: 503 });
  }
}
