import { NextRequest,NextResponse } from "next/server";
import { getSupabaseConfig,sessionCookieNames } from "@/app/lib/supabase/server";
export async function GET(request:NextRequest){
 const config=getSupabaseConfig();const tokenHash=request.nextUrl.searchParams.get("token_hash");const type=request.nextUrl.searchParams.get("type");
 if(!config||!tokenHash||!type)return NextResponse.redirect(new URL("/login?error=confirmation",request.url));
 const verified=await fetch(`${config.url}/auth/v1/verify`,{method:"POST",headers:{apikey:config.anonKey,"Content-Type":"application/json"},body:JSON.stringify({token_hash:tokenHash,type}),cache:"no-store"});
 const result=await verified.json().catch(()=>({}));
 if(!verified.ok||!result.access_token||!result.refresh_token)return NextResponse.redirect(new URL("/login?error=confirmation",request.url));
 const response=NextResponse.redirect(new URL("/dashboard",request.url));
 response.cookies.set(sessionCookieNames.access,result.access_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:result.expires_in??3600});
 response.cookies.set(sessionCookieNames.refresh,result.refresh_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*30});
 return response;
}
