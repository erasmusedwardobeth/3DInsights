import { NextResponse } from "next/server";
import { sessionCookieNames } from "@/app/lib/supabase/server";
export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(sessionCookieNames.access, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  response.cookies.set(sessionCookieNames.refresh, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
