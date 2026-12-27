"use client";

import {useState} from "react";
import {useParams,useRouter} from "next/navigation";
import Link from "next/link";
import {Users} from "lucide-react";
export default function AcceptInvitePage(){
 const {token}=useParams<{token:string}>();const router=useRouter();const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 const accept=async()=>{setBusy(true);setError("");try{const response=await fetch(`/api/invites/${token}/accept`,{method:"POST"});const data=await response.json();if(!response.ok)throw new Error(data.error??"Unable to accept invitation.");router.push("/projects/"+data.projectId);}catch(reason){setError(reason instanceof Error?reason.message:"Unable to accept invitation.");}finally{setBusy(false);}};
 return <main className="mx-auto max-w-lg px-4 py-20"><div className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm"><Users size={30} className="mx-auto text-teal-700"/><h1 className="mt-4 text-2xl font-bold text-slate-950">Join a spatial project</h1><p className="mt-2 text-sm text-slate-600">Accept this invitation using the email address it was sent to.</p>{error&&<p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}<button onClick={()=>void accept()} disabled={busy} className="mt-6 w-full rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busy?"Accepting…":"Accept invitation"}</button><Link href="/login" className="mt-4 inline-block text-sm font-semibold text-teal-800 underline">Sign in to another account</Link></div></main>;
}
