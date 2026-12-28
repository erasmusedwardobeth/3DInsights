import "server-only";
import { cookies } from "next/headers";

const ACCESS_COOKIE = "3di_access";
const REFRESH_COOKIE = "3di_refresh";

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && anonKey ? { url, anonKey, serviceRoleKey } : null;
}

export async function getSessionTokens() {
  const store = await cookies();
  return {
    accessToken: store.get(ACCESS_COOKIE)?.value ?? null,
    refreshToken: store.get(REFRESH_COOKIE)?.value ?? null,
  };
}

export async function getSupabaseUser() {
  const config = getSupabaseConfig();
  const { accessToken } = await getSessionTokens();
  if (!config || !accessToken) return null;
  const response = await fetch(`${config.url}/auth/v1/user`, {
    headers: { apikey: config.anonKey, Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!response.ok) return null;
  const user = await response.json();
  return typeof user.id === "string" ? user as { id: string; email?: string; user_metadata?: Record<string, unknown> } : null;
}

export async function supabaseUserRequest(path: string, init: RequestInit = {}) {
  const config = getSupabaseConfig();
  const { accessToken } = await getSessionTokens();
  if (!config || !accessToken) throw new Error("Sign in to continue.");
  return fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

export async function supabaseAdminRequest(path: string, init: RequestInit = {}) {
  const config = getSupabaseConfig();
  if (!config?.serviceRoleKey) throw new Error("The Supabase service role key is not configured.");
  return fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.serviceRoleKey,
      Authorization: `Bearer ${config.serviceRoleKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

export const sessionCookieNames = { access: ACCESS_COOKIE, refresh: REFRESH_COOKIE };
