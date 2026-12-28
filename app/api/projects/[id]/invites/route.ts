import { NextRequest, NextResponse } from "next/server";
import { getSupabaseUser, supabaseUserRequest } from "@/app/lib/supabase/server";
type Context={params:Promise<{id:string}>};
export async function POST(request:NextRequest,context:Context){
 const user=await getSupabaseUser();if(!user)return NextResponse.json({error:"Sign in to invite a collaborator."},{status:401});
 const {id}=await context.params;const body=await request.json().catch(()=>null);
 const email=typeof body?.email==="string"?body.email.trim().toLowerCase():"";
 const role=["editor","commenter","viewer"].includes(body?.role)?body.role:"viewer";
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:"Enter a valid collaborator email."},{status:400});
 if(email===user.email?.toLowerCase())return NextResponse.json({error:"You already own this project."},{status:400});
 const response=await supabaseUserRequest("spatial_project_invites?select=id,invite_token,invited_email,role,created_at",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({project_id:id,invited_email:email,role,invited_by:user.id})});
 const data=await response.json().catch(()=>[]);
 if(!response.ok)return NextResponse.json({error:"Invitation could not be created. Only project owners can invite collaborators."},{status:403});
 const invite=Array.isArray(data)?data[0]:data;
 return NextResponse.json({inviteUrl:`${request.nextUrl.origin}/invites/${invite.invite_token}`,email:invite.invited_email,role:invite.role},{status:201});
}
