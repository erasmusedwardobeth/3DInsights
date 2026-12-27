import { NextRequest, NextResponse } from "next/server";
import { getSupabaseUser, supabaseUserRequest } from "@/app/lib/supabase/server";

export async function GET() {
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to access account projects." }, { status: 401 });
  const response = await supabaseUserRequest("spatial_projects?select=*&order=updated_at.desc");
  const data = await response.json().catch(() => []);
  if (!response.ok) return NextResponse.json({ error: "Unable to load projects." }, { status: response.status });
  return NextResponse.json({ projects: data });
}

export async function POST(request: NextRequest) {
  const user = await getSupabaseUser();
  if (!user) return NextResponse.json({ error: "Sign in to create a synced project." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.title !== "string" || typeof body.modelUrl !== "string" || typeof body.modelName !== "string") {
    return NextResponse.json({ error: "Project title and model details are required." }, { status: 400 });
  }
  const payload = {
    owner_id: user.id,
    title: body.title.trim().slice(0,120) || "Untitled spatial project",
    description: typeof body.description === "string" ? body.description.slice(0,1000) : "",
    model_url: body.modelUrl.slice(0,500),
    model_name: body.modelName.slice(0,160),
    notes: typeof body.notes === "string" ? body.notes.slice(0,10000) : "",
    simulation: body.simulation ?? null,
  };
  const response = await supabaseUserRequest("spatial_projects?select=*", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(payload) });
  const result = await response.json().catch(() => []);
  if (!response.ok) return NextResponse.json({ error: "Project could not be saved to your account." }, { status: response.status });
  return NextResponse.json({ project: Array.isArray(result) ? result[0] : result }, { status: 201 });
}
