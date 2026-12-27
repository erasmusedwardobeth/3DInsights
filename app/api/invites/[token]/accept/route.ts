import { NextRequest,NextResponse } from "next/server";
import { getSupabaseUser,supabaseAdminRequest } from "@/app/lib/supabase/server";
type Context={params:Promise<{token:string}>};
export async function POST(_request:NextRequest,context:Context){
 const user=await getSupabaseUser();if(!user?.email)return NextResponse.json({error:"Sign in with the invited email address."},{status:401});
 const {token}=await context.params;
 if(!/^[0-9a-f-]{36}$/i.test(token))return NextResponse.json({error:"Invitation link is invalid."},{status:400});
 const lookup=await supabaseAdminRequest(`spatial_project_invites?invite_token=eq.${token}&select=id,project_id,invited_email,role,accepted_at,created_at`);
 const rows=await lookup.json().catch(()=>[]);
 const invite=Array.isArray(rows)?rows[0]:null;
 if(!lookup.ok||!invite)return NextResponse.json({error:"Invitation was not found."},{status:404});
 if(invite.invited_email.toLowerCase()!==user.email.toLowerCase())return NextResponse.json({error:"This invitation belongs to a different email address."},{status:403});
 if(invite.accepted_at)return NextResponse.json({error:"This invitation has already been accepted."},{status:409});
 if(Date.now()-Date.parse(invite.created_at)>7*24*60*60*1000)return NextResponse.json({error:"This invitation expired. Ask the project owner to create a new one."},{status:410});
 const membership=await supabaseAdminRequest("spatial_project_members?on_conflict=project_id,user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({project_id:invite.project_id,user_id:user.id,role:invite.role})});
 if(!membership.ok)return NextResponse.json({error:"Could not add you to the project."},{status:500});
 await supabaseAdminRequest(`spatial_project_invites?id=eq.${invite.id}`,{method:"PATCH",body:JSON.stringify({accepted_at:new Date().toISOString()})});
 return NextResponse.json({success:true,projectId:invite.project_id});
}
