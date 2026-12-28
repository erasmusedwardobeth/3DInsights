import { NextRequest, NextResponse } from "next/server";
import { getSupabaseUser, supabaseUserRequest } from "@/app/lib/supabase/server";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Context) {
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to view project discussion." }, { status: 401 });
  const { id } = await context.params;
  const response = await supabaseUserRequest(`spatial_project_comments?project_id=eq.${encodeURIComponent(id)}&select=id,author_id,body,created_at&order=created_at.asc`);
  const data = await response.json().catch(() => []);
  if (!response.ok) return NextResponse.json({ error: "Unable to load discussion." }, { status: response.status });
  return NextResponse.json({ comments: data });
}

export async function POST(request: NextRequest, context: Context) {
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to comment." }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const text = typeof body?.body === "string" ? body.body.trim() : "";
  if (!text || text.length > 4000) return NextResponse.json({ error: "Comment must contain 1 to 4,000 characters." }, { status: 400 });
  const response = await supabaseUserRequest("spatial_project_comments?select=id,author_id,body,created_at", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ project_id: id, author_id: user.id, body: text }) });
  const data = await response.json().catch(() => []);
  if (!response.ok) return NextResponse.json({ error: "Comment could not be posted. Check your project access." }, { status: response.status });
  return NextResponse.json({ comment: Array.isArray(data) ? data[0] : data }, { status: 201 });
}
