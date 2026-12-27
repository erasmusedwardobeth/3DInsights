"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Save, Share2 } from "lucide-react";
import { getSpatialProject, saveSpatialProject, createProjectShareUrl, type SpatialProject } from "@/app/lib/spatialProjects";

export default function ProjectDetailPage(){
 const params=useParams<{id:string}>();
 const [project,setProject]=useState<SpatialProject|null>(null);
 const [notice,setNotice]=useState("");
 useEffect(()=>setProject(getSpatialProject(params.id)),[params.id]);
 if(!project)return <main className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-2xl font-bold">Project not found</h1><p className="mt-2 text-sm text-slate-600">It may have been deleted or created in another browser.</p><Link href="/projects" className="mt-5 inline-block text-sm font-semibold text-teal-800">Back to projects</Link></main>;
 const update=(patch:Partial<SpatialProject>)=>setProject(current=>current?{...current,...patch}:current);
 const save=()=>{const next=saveSpatialProject({...project});setProject(next);setNotice("Project saved.");};
 const share=async()=>{try{await navigator.clipboard.writeText(createProjectShareUrl(project));setNotice("Read-only snapshot link copied.");}catch(error){setNotice(error instanceof Error?error.message:"Could not share project.");}};
 return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6"><Link href="/projects" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={15}/> All projects</Link><div className="mb-7 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-teal-700">SPATIAL PROJECT</p><h1 className="mt-2 text-3xl font-bold text-slate-950">{project.title}</h1></div><div className="flex gap-2"><button onClick={share} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"><Share2 size={15}/> Share snapshot</button><button onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-bold text-white"><Save size={15}/> Save</button></div></div>
 <div className="grid gap-5"><label className="text-sm font-semibold text-slate-700">Project title<input value={project.title} onChange={e=>update({title:e.target.value})} className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3 font-normal"/></label><label className="text-sm font-semibold text-slate-700">Description<textarea value={project.description} onChange={e=>update({description:e.target.value})} rows={3} className="mt-2 w-full rounded-lg border border-slate-200 p-3 font-normal"/></label><div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Attached model</p><p className="mt-1 font-semibold text-slate-900">{project.modelName}</p><Link href={"/models?model="+encodeURIComponent(project.modelUrl)} className="mt-2 inline-block text-sm font-semibold text-teal-800 underline">Open in 3D inspector</Link></div><label className="text-sm font-semibold text-slate-700">Research notes<textarea value={project.notes} onChange={e=>update({notes:e.target.value})} rows={10} placeholder="Record observations, questions, component relationships and references…" className="mt-2 w-full rounded-lg border border-slate-200 p-3 font-normal leading-relaxed"/></label></div>
 {notice&&<p role="status" className="mt-4 text-sm text-teal-800">{notice}</p>}<p className="mt-6 text-xs text-slate-500">Remember to save changes. Project data is currently stored only in this browser.</p>
 </main>;
}
