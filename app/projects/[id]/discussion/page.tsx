"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Send } from "lucide-react";

type Comment={id:string;author_id:string;body:string;created_at:string};
export default function ProjectDiscussionPage(){
 const {id}=useParams<{id:string}>();
 const [comments,setComments]=useState<Comment[]>([]);
 const [body,setBody]=useState("");
 const [notice,setNotice]=useState("");
 const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{const response=await fetch(`/api/projects/${id}/comments`,{cache:"no-store"});const data=await response.json();if(response.ok)setComments(data.comments??[]);else setNotice(data.error??"Sign in to access discussion.");setLoading(false);},[id]);
 useEffect(()=>{void load();const timer=window.setInterval(()=>void load(),8000);return()=>window.clearInterval(timer);},[load]);
 const send=async()=>{if(!body.trim())return;const response=await fetch(`/api/projects/${id}/comments`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({body})});const data=await response.json();if(!response.ok){setNotice(data.error??"Comment failed.");return;}setComments(current=>[...current,data.comment]);setBody("");setNotice("");};
 return <main className="mx-auto max-w-3xl px-4 py-10"><Link href={`/projects/${id}`} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={15}/> Project</Link><h1 className="flex items-center gap-2 text-3xl font-bold text-slate-950"><MessageCircle/> Project discussion</h1><p className="mt-2 text-sm text-slate-600">Comments are stored with the project and visible to project members.</p><section className="mt-7 space-y-3">{loading?<p className="text-sm text-slate-500">Loading discussion…</p>:comments.length?comments.map(comment=><article key={comment.id} className="rounded-xl border border-slate-200 bg-white p-4"><p className="whitespace-pre-wrap text-sm text-slate-800">{comment.body}</p><p className="mt-2 text-[11px] text-slate-400">{new Date(comment.created_at).toLocaleString()}</p></article>):<p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No comments yet.</p>}</section><div className="mt-5 flex gap-2"><textarea value={body} onChange={e=>setBody(e.target.value)} rows={2} maxLength={4000} placeholder="Add a project comment…" className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3 text-sm"/><button onClick={send} disabled={!body.trim()} className="self-end rounded-xl bg-teal-700 p-3 text-white disabled:opacity-40" aria-label="Post comment"><Send size={17}/></button></div>{notice&&<p role="status" className="mt-3 text-sm text-amber-700">{notice}</p>}<p className="mt-4 text-xs text-slate-400">Discussion refreshes automatically every 8 seconds. Live presence and simultaneous editing are not enabled yet.</p></main>;
}
