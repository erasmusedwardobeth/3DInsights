import {NextRequest,NextResponse} from "next/server";
import {getSupabaseUser,supabaseUserRequest} from "@/app/lib/supabase/server";
export async function GET(){
 const user=await getSupabaseUser();if(!user)return NextResponse.json({error:"Sign in to sync your model library."},{status:401});
 const response=await supabaseUserRequest("spatial_user_models?select=*&order=viewed_at.desc.nullslast");const data=await response.json().catch(()=>[]);
 if(!response.ok)return NextResponse.json({error:"Unable to load your model library."},{status:response.status});
 return NextResponse.json({models:data});
}
export async function POST(request:NextRequest){
 const user=await getSupabaseUser();if(!user)return NextResponse.json({error:"Sign in to sync your model library."},{status:401});
 const body=await request.json().catch(()=>null);const model=body?.model;
 if(!model||typeof model.url!=="string"||typeof model.name!=="string")return NextResponse.json({error:"Model details are required."},{status:400});
 const payload={user_id:user.id,model_url:model.url.slice(0,500),name:model.name.slice(0,160),category:typeof model.category==="string"?model.category.slice(0,80):"",subject:typeof model.subject==="string"?model.subject.slice(0,100):"",description:typeof model.description==="string"?model.description.slice(0,1200):"",saved_at:body.saved===true?new Date().toISOString():body.saved===false?null:undefined,viewed_at:body.viewed===true?new Date().toISOString():undefined};
 const response=await supabaseUserRequest("spatial_user_models?on_conflict=user_id,model_url",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=representation"},body:JSON.stringify(payload)});
 const data=await response.json().catch(()=>[]);
 if(!response.ok)return NextResponse.json({error:"Unable to update your model library."},{status:response.status});
 return NextResponse.json({model:Array.isArray(data)?data[0]:data});
}
export async function DELETE(request:NextRequest){
 const user=await getSupabaseUser();if(!user)return NextResponse.json({error:"Sign in to update your model library."},{status:401});
 const modelUrl=request.nextUrl.searchParams.get("model_url");if(!modelUrl)return NextResponse.json({error:"Model URL is required."},{status:400});
 const response=await supabaseUserRequest(`spatial_user_models?model_url=eq.${encodeURIComponent(modelUrl)}`,{method:"PATCH",body:JSON.stringify({saved_at:null})});
 if(!response.ok)return NextResponse.json({error:"Unable to remove saved model."},{status:response.status});
 return NextResponse.json({success:true});
}
