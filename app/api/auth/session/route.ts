import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig, sessionCookieNames } from "@/app/lib/supabase/server";

export async function GET(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.json({ configured: false, user: null }, { status: 200 });
  const access = request.cookies.get(sessionCookieNames.access)?.value;
  const refresh = request.cookies.get(sessionCookieNames.refresh)?.value;
  if (access) {
    const userResponse = await fetch(`${config.url}/auth/v1/user`, { headers: { apikey: config.anonKey, Authorization: `Bearer ${access}` }, cache: "no-store" });
    if (userResponse.ok) {
      const user = await userResponse.json();
      return NextResponse.json({ configured: true, user: { id: user.id, email: user.email } });
    }
  }
  if (!refresh) return NextResponse.json({ configured: true, user: null });
  const refreshed = await fetch(`${config.url}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST", headers: { apikey: config.anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }), cache: "no-store",
  });
  const result = await refreshed.json().catch(() => ({}));
  if (!refreshed.ok || !result.access_token || !result.refresh_token) {
    const response = NextResponse.json({ configured: true, user: null });
    response.cookies.delete(sessionCookieNames.access); response.cookies.delete(sessionCookieNames.refresh);
    return response;
  }
  const response = NextResponse.json({ configured: true, user: { id: result.user?.id, email: result.user?.email } });
  response.cookies.set(sessionCookieNames.access, result.access_token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: result.expires_in ?? 3600 });
  response.cookies.set(sessionCookieNames.refresh, result.refresh_token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}
