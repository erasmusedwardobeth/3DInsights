"use client";

import { Suspense,useEffect,useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { readSharedProject,type SpatialProject } from "@/app/lib/spatialProjects";

function SharedProjectContent(){
 const params=useSearchParams();const [project,setProject]=useState<SpatialProject|null>(null);const [error,setError]=useState("");
 useEffect(()=>{try{const snapshot=params.get("snapshot");if(!snapshot)throw new Error("This link does not contain a project snapshot.");setProject(readSharedProject(snapshot));}catch(reason){setError(reason instanceof Error?reason.message:"Unable to read this shared project.");}},[params]);
 if(error)return <main className="mx-auto max-w-2xl px-4 py-16"><h1 className="text-2xl font-bold">Shared project unavailable</h1><p className="mt-3 text-sm text-slate-600">{error}</p><Link href="/projects" className="mt-5 inline-block text-sm font-semibold text-teal-800">Open projects</Link></main>;
 if(!project)return <main className="p-16 text-center text-sm text-slate-500">Loading shared project…</main>;
 return <main className="mx-auto max-w-3xl px-4 py-12"><p className="text-xs font-bold uppercase tracking-widest text-teal-700">READ-ONLY PROJECT SNAPSHOT</p><h1 className="mt-2 text-3xl font-bold text-slate-950">{project.title}</h1><p className="mt-3 text-slate-600">{project.description||"No project description provided."}</p><div className="mt-6 rounded-xl border border-slate-200 p-5"><p className="text-xs font-bold uppercase text-slate-500">Model</p><h2 className="mt-1 text-lg font-semibold">{project.modelName}</h2><Link href={"/models?model="+encodeURIComponent(project.modelUrl)} className="mt-3 inline-block text-sm font-semibold text-teal-800 underline">Inspect this model</Link></div><section className="mt-6"><h2 className="font-bold">Research notes</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{project.notes||"No notes were shared."}</p></section><p className="mt-8 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">This is a static snapshot. It does not sync with the owner's project and cannot be edited collaboratively.</p></main>;
}
export default function SharedProjectPage(){return <Suspense fallback={<main className="p-16 text-center text-sm text-slate-500">Loading shared project…</main>}><SharedProjectContent/></Suspense>;}
