"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";

export default function RegisterPage(){
 const router=useRouter();
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [confirm,setConfirm]=useState("");
 const [notice,setNotice]=useState("");
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const submit=async(event:React.FormEvent<HTMLFormElement>)=>{
  event.preventDefault();setError("");setNotice("");
  if(password!==confirm){setError("Passwords do not match.");return;}
  if(password.length<10){setError("Use at least 10 characters for your password.");return;}
  setBusy(true);
  try{const response=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const data=await response.json();if(!response.ok)throw new Error(data.error??"Unable to create account.");if(data.requiresEmailConfirmation){setNotice(data.message);return;}router.push("/dashboard");router.refresh();}
  catch(reason){setError(reason instanceof Error?reason.message:"Unable to create account.");}
  finally{setBusy(false);}
 };
 return <main className="w-full max-w-md rounded-2xl border border-emerald-100 bg-white p-7 shadow-xl sm:p-9"><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">3DINSIGHTS ACCOUNT</p><h1 className="mt-3 text-2xl font-bold text-slate-950">Create your account</h1><p className="mt-2 text-sm text-slate-500">Save spatial projects and access your work across devices.</p><form onSubmit={submit} className="mt-7 space-y-5"><label className="block text-sm font-semibold text-slate-700">Email address<span className="mt-2 flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-3"><Mail size={17} className="text-emerald-700"/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="min-w-0 flex-1 text-sm font-normal outline-none"/></span></label><label className="block text-sm font-semibold text-slate-700">Password<span className="mt-2 flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-3"><Lock size={17} className="text-emerald-700"/><input required type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 10 characters" className="min-w-0 flex-1 text-sm font-normal outline-none"/></span></label><label className="block text-sm font-semibold text-slate-700">Confirm password<span className="mt-2 flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-3"><Lock size={17} className="text-emerald-700"/><input required type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Repeat password" className="min-w-0 flex-1 text-sm font-normal outline-none"/></span></label>{error&&<p role="alert" className="text-sm text-rose-700">{error}</p>}{notice&&<p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}<button disabled={busy} className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-bold text-white disabled:opacity-50">{busy?"Creating account…":"Create account"}</button></form><p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link href="/login" className="font-bold text-emerald-800 underline underline-offset-4">Sign in</Link></p><p className="mt-5 text-center text-xs text-slate-400">Registration requires the platform authentication service to be configured.</p></main>;
}
