import { NextRequest, NextResponse } from "next/server";
import { getSupabaseUser, getSupabaseConfig, supabaseAdminRequest } from "@/app/lib/supabase/server";
import { isSpatialAssistantConfigured, requestSpatialAssistant, type SpatialAssistantContext, type SpatialAssistantMessage } from "@/app/lib/ai/spatialAssistant";

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 64_000) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to use the spatial assistant." }, { status: 401 });
  const config = getSupabaseConfig();
  if (!config?.serviceRoleKey) return NextResponse.json({ error: "AI usage controls are not configured. Contact the platform administrator." }, { status: 503 });
  if (!isSpatialAssistantConfigured()) return NextResponse.json({ error: "The spatial AI provider is not configured on this deployment." }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.messages) || body.messages.length === 0 || body.messages.length > 16) {
    return NextResponse.json({ error: "Provide between 1 and 16 messages." }, { status: 400 });
  }
  const messages = body.messages as SpatialAssistantMessage[];
  const context = (body.context && typeof body.context === "object" ? body.context : {}) as SpatialAssistantContext;
  const quota = await supabaseAdminRequest("rpc/consume_ai_quota", { method: "POST", body: JSON.stringify({ p_user_id: user.id, p_daily_limit: 20 }) });
  if (!quota.ok) return NextResponse.json({ error: "AI usage quota could not be verified. Try again later." }, { status: 503 });
  const remaining = Number(await quota.json().catch(() => -1));
  if (!Number.isFinite(remaining) || remaining < 0) return NextResponse.json({ error: "Daily spatial assistant limit reached (20 requests). Try again tomorrow." }, { status: 429 });
  try {
    const answer = await requestSpatialAssistant(messages, context);
    return NextResponse.json({ answer, remainingDailyRequests: remaining });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Spatial assistant request failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
