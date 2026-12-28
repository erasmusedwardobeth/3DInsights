import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig, sessionCookieNames } from "@/app/lib/supabase/server";

export async function POST(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.json({ error: "Account services are not configured yet." }, { status: 503 });
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || password.length > 128) {
    return NextResponse.json({ error: "Enter a valid email and a password between 10 and 128 characters." }, { status: 400 });
  }
  const response = await fetch(`${config.url}/auth/v1/signup`, {
    method: "POST",
    headers: { apikey: config.anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, options: { emailRedirectTo: `${request.nextUrl.origin}/auth/callback` } }),
    cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) return NextResponse.json({ error: result.msg ?? result.message ?? result.error_description ?? "Account registration failed." }, { status: response.status });
  const next = NextResponse.json({ success: true, requiresEmailConfirmation: !result.access_token, message: result.access_token ? "Account created." : "Check your email to confirm your account." });
  if (result.access_token && result.refresh_token) {
    next.cookies.set(sessionCookieNames.access, result.access_token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: result.expires_in ?? 3600 });
    next.cookies.set(sessionCookieNames.refresh, result.refresh_token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  return next;
}
