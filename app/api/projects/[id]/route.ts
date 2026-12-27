import { NextRequest, NextResponse } from "next/server";
import { getSupabaseUser, supabaseUserRequest } from "@/app/lib/supabase/server";
type Context = { params: Promise<{ id: string }> };
export async function GET(_request: NextRequest, context: Context) {
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to access this project." }, { status: 401 });
  const { id } = await context.params;
  const response = await supabaseUserRequest(`spatial_projects?id=eq.${encodeURIComponent(id)}&select=*`);
  const data = await response.json().catch(() => []);
  if (!response.ok || !Array.isArray(data) || data.length === 0) return NextResponse.json({ error: "Project not found or access denied." }, { status: 404 });
  return NextResponse.json({ project: data[0] });
}
export async function PATCH(request: NextRequest, context: Context) {
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to update this project." }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid project update." }, { status: 400 });
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const key of ["title","description","model_url","model_name","notes","simulation"] as const) if (key in body) patch[key] = body[key];
  if (typeof patch.title === "string") patch.title = patch.title.slice(0,120);
  if (typeof patch.description === "string") patch.description = patch.description.slice(0,1000);
  if (typeof patch.notes === "string") patch.notes = patch.notes.slice(0,10000);
  const response = await supabaseUserRequest(`spatial_projects?id=eq.${encodeURIComponent(id)}&select=*`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(patch) });
  const data = await response.json().catch(() => []);
  if (!response.ok) return NextResponse.json({ error: "Project update failed." }, { status: response.status });
  if (!Array.isArray(data) || data.length === 0) return NextResponse.json({ error: "Project not found or you do not have edit access." }, { status: 404 });
  return NextResponse.json({ project: data[0] });
}
export async function DELETE(_request: NextRequest, context: Context) {
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to delete this project." }, { status: 401 });
  const { id } = await context.params;
  const response = await supabaseUserRequest(`spatial_projects?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!response.ok) return NextResponse.json({ error: "Project deletion failed." }, { status: response.status });
  return NextResponse.json({ success: true });
}
