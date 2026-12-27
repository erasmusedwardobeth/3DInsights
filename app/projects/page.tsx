"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderPlus, Share2, Trash2, Download, Box, ArrowUpRight } from "lucide-react";
import { deleteSpatialProject, listSpatialProjects, saveSpatialProject, type SpatialProject, createProjectShareUrl } from "@/app/lib/spatialProjects";

const modelOptions=[{url:"/models/enginev8/scene.gltf",name:"V8 Engine"},{url:"/models/atom/scene.gltf",name:"Atom"},{url:"/models/dna.glb",name:"DNA Protein"},{url:"/models/digestive1/scene.gltf",name:"Digestive System"},{url:"/models/car1/scene.gltf",name:"Modern Car"}];

export default function ProjectsPage(){
 const [projects,setProjects]=useState<SpatialProject[]>([]);
 const [title,setTitle]=useState("");
 const [modelUrl,setModelUrl]=useState(modelOptions[0].url);
 const [notice,setNotice]=useState("");
 useEffect(()=>setProjects(listSpatialProjects()),[]);
 const create=()=>{
  const model=modelOptions.find(item=>item.url===modelUrl)!;
  const project=saveSpatialProject({title:title.trim()||model.name+" study",description:"",modelUrl,modelName:model.name,notes:""});
  setProjects(listSpatialProjects());setTitle("");setNotice("Project created in this browser.");
  window.location.href="/projects/"+project.id;
 };
 const exportProject=(project:SpatialProject)=>{
  const blob=new Blob([JSON.stringify({format:"3dinsights-project",version:1,project},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`${project.title.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.3dinsights.json`;a.click();URL.revokeObjectURL(url);
 };
 const share=async(project:SpatialProject)=>{
  try{await navigator.clipboard.writeText(createProjectShareUrl(project));setNotice("Read-only project snapshot link copied.");}
  catch(error){setNotice(error instanceof Error?error.message:"Unable to create a share link.");}
 };
 return <main className="mx-auto w-full max-w-[1100px] px-4 py-10 sm:px-6"><header className="mb-8"><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-teal-700">PROJECT LIBRARY</p><h1 className="text-3xl font-bold tracking-tight text-slate-950">Spatial projects</h1><p className="mt-2 text-sm text-slate-600">Organise model studies, notes and simulation settings.</p></header>
 <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 flex items-center gap-2 font-bold"><FolderPlus size={18}/> New project</h2><div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><label className="text-xs font-semibold text-slate-600">Project name<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. V8 engine study" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"/></label><label className="text-xs font-semibold text-slate-600">Starting model<select value={modelUrl} onChange={e=>setModelUrl(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal">{modelOptions.map(model=><option key={model.url} value={model.url}>{model.name}</option>)}</select></label><button onClick={create} className="self-end rounded-lg bg-teal-700 px-4 py-3 text-sm font-bold text-white">Create project</button></div>{notice&&<p role="status" className="mt-3 text-xs text-teal-800">{notice}</p>}</section>
 <section><div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-slate-900">Your projects <span className="ml-1 text-slate-400">{projects.length}</span></h2><span className="text-xs text-slate-400">Stored locally</span></div>{projects.length===0?<div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center"><Box className="mx-auto mb-3 text-slate-400"/><p className="font-semibold text-slate-700">No projects yet</p><p className="mt-1 text-sm text-slate-500">Create a project to keep model notes and simulation settings together.</p></div>:<div className="grid gap-3 md:grid-cols-2">{projects.map(project=><article key={project.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">{project.modelName}</p><h3 className="mt-1 font-bold text-slate-900">{project.title}</h3><p className="mt-1 text-xs text-slate-500">{new Date(project.updatedAt).toLocaleString()}</p></div><Box className="text-slate-400"/></div><div className="mt-4 flex flex-wrap gap-2"><Link href={"/projects/"+project.id} className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white">Open <ArrowUpRight size={13}/></Link><button onClick={()=>share(project)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"><Share2 size={13}/> Share</button><button onClick={()=>exportProject(project)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"><Download size={13}/> Export</button><button onClick={()=>{if(confirm("Delete this project from this browser?")){deleteSpatialProject(project.id);setProjects(listSpatialProjects());}}} aria-label={"Delete "+project.title} className="ml-auto rounded-lg border border-slate-200 px-3 py-2 text-xs text-rose-700"><Trash2 size={13}/></button></div></article>)}</div>}</section>
 <p className="mt-8 text-xs leading-relaxed text-slate-500">Projects currently live in this browser's local storage. Sharing creates a read-only snapshot URL; it does not provide live co-editing, access control or server-side storage. Export important work regularly.</p>
 </main>;
}
