import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig, sessionCookieNames } from "@/app/lib/supabase/server";

export async function POST(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.json({ error: "Account services are not configured yet." }, { status: 503 });
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password || password.length > 128) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  const response = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: config.anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token || !result.refresh_token) return NextResponse.json({ error: result.msg ?? result.message ?? "Email or password is incorrect." }, { status: 401 });
  const next = NextResponse.json({ success: true, user: { id: result.user?.id, email: result.user?.email } });
  next.cookies.set(sessionCookieNames.access, result.access_token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: result.expires_in ?? 3600 });
  next.cookies.set(sessionCookieNames.refresh, result.refresh_token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return next;
}
