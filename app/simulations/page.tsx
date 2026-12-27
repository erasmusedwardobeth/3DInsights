"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownToLine, RotateCcw, Share2, Save } from "lucide-react";
import { listSpatialProjects, saveSpatialProject, type SpatialProject } from "@/app/lib/spatialProjects";

type Settings = { mass:number; stiffness:number; damping:number; x0:number; v0:number; duration:number };
type Sample = { t:number; x:number; v:number; energy:number };
const defaults: Settings = { mass:1, stiffness:20, damping:1.2, x0:0.2, v0:0, duration:10 };

function derivative(state:{x:number;v:number}, p:Settings) {
  return { x:state.v, v:(-p.stiffness*state.x-p.damping*state.v)/p.mass };
}
function integrate(p:Settings): Sample[] {
  const dt=0.01, count=Math.min(Math.round(p.duration/dt),5000);
  let state={x:p.x0,v:p.v0};
  const samples:Sample[]=[];
  for(let i=0;i<=count;i++){
    const t=i*dt;
    const energy=0.5*p.mass*state.v*state.v+0.5*p.stiffness*state.x*state.x;
    samples.push({t,x:state.x,v:state.v,energy});
    const a=derivative(state,p);
    const b=derivative({x:state.x+a.x*dt/2,v:state.v+a.v*dt/2},p);
    const c=derivative({x:state.x+b.x*dt/2,v:state.v+b.v*dt/2},p);
    const d=derivative({x:state.x+c.x*dt,v:state.v+c.v*dt},p);
    state={x:state.x+dt*(a.x+2*b.x+2*c.x+d.x)/6,v:state.v+dt*(a.v+2*b.v+2*c.v+d.v)/6};
  }
  return samples;
}
function linePath(samples:Sample[], key:"x"|"v"|"energy", width:number, height:number) {
  const values=samples.map(s=>s[key]), max=Math.max(...values.map(Math.abs),0.001);
  return values.map((value,index)=>`${index===0?"M":"L"} ${(index/(values.length-1))*width} ${height/2-(value/max)*(height*0.42)}`).join(" ");
}

export default function SimulationsPage() {
  const [settings,setSettings]=useState(defaults);
  useEffect(()=>{const params=new URLSearchParams(window.location.search);setSettings(current=>{const next={...current};for(const key of Object.keys(current) as (keyof Settings)[]){const raw=params.get(key);if(raw!==null){const value=Number(raw);if(Number.isFinite(value))next[key]=Math.max(key==="mass"?0.1:key==="stiffness"?1:key==="duration"?1:key==="x0"?-1:key==="v0"?-5:0,Math.min(key==="mass"?20:key==="stiffness"?200:key==="duration"?30:key==="x0"?1:key==="v0"?5:20,value));}}return next;});},[]);
  const [metric,setMetric]=useState<"x"|"v"|"energy">("x");
  const [copied,setCopied]=useState(false);
  const [projects,setProjects]=useState<SpatialProject[]>([]);
  const [selectedProject,setSelectedProject]=useState("");
  const [accountSynced,setAccountSynced]=useState(false);
  const [saveNotice,setSaveNotice]=useState("");
  useEffect(()=>{setProjects(listSpatialProjects());let active=true;(async()=>{try{const session=await fetch("/api/auth/session",{cache:"no-store"}).then(r=>r.json());if(!session.user)return;const response=await fetch("/api/projects",{cache:"no-store"});const data=await response.json();if(response.ok&&active){setProjects((data.projects??[]).map((p:{id:string;title:string;description:string;model_url:string;model_name:string;notes:string;created_at:string;updated_at:string})=>({id:p.id,title:p.title,description:p.description,modelUrl:p.model_url,modelName:p.model_name,notes:p.notes,createdAt:Date.parse(p.created_at),updatedAt:Date.parse(p.updated_at)})));setAccountSynced(true);}}catch{/* Local project storage remains available. */}})();return()=>{active=false};},[]);
  const samples=useMemo(()=>integrate(settings),[settings]);
  const update=(key:keyof Settings,value:number)=>setSettings(current=>({...current,[key]:value}));
  const final=samples[samples.length-1];
  const chart=linePath(samples,metric,760,240);
  const download=()=>{
    const csv=["time_s,displacement_m,velocity_m_s,mechanical_energy_j",...samples.map(s=>[s.t.toFixed(3),s.x.toFixed(6),s.v.toFixed(6),s.energy.toFixed(6)].join(","))].join("\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    const anchor=document.createElement("a");anchor.href=url;anchor.download="3dinsights-spring-mass-damper.csv";anchor.click();URL.revokeObjectURL(url);
  };
  const share=async()=>{
    const url=new URL(window.location.href);
    Object.entries(settings).forEach(([key,value])=>url.searchParams.set(key,String(value)));
    await navigator.clipboard.writeText(url.toString());setCopied(true);window.setTimeout(()=>setCopied(false),1800);
  };
  const saveToProject=async()=>{
    const project=projects.find(item=>item.id===selectedProject);if(!project){setSaveNotice("Choose a project first.");return;}
    const simulation={mass:settings.mass,stiffness:settings.stiffness,damping:settings.damping,initialDisplacement:settings.x0,initialVelocity:settings.v0,duration:settings.duration};
    if(accountSynced){const response=await fetch("/api/projects/"+project.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({simulation})});const data=await response.json();if(!response.ok){setSaveNotice(data.error??"Unable to save simulation.");return;}setSaveNotice("Simulation settings saved to your account project.");}
    else{saveSpatialProject({...project,simulation});setSaveNotice("Simulation settings saved to this browser project.");}
  };
  const fields:[keyof Settings,string,number,number,number,string][]=[
    ["mass","Mass",0.1,20,0.1,"kg"],["stiffness","Spring stiffness",1,200,1,"N/m"],["damping","Damping coefficient",0,20,0.1,"N·s/m"],["x0","Initial displacement",-1,1,0.01,"m"],["v0","Initial velocity",-5,5,0.1,"m/s"],["duration","Simulation duration",1,30,0.5,"s"]
  ];
  return <main className="mx-auto w-full max-w-[1240px] px-4 py-10 sm:px-6">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-teal-700">INTERACTIVE PHYSICS LAB</p><h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Spring–mass–damper system</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Explore how mass, stiffness and damping determine a one-dimensional oscillator's motion. Numerical solution uses fourth-order Runge–Kutta integration.</p></div><Link href="/models" className="text-sm font-semibold text-teal-800 underline underline-offset-4">Return to 3D models</Link></header>
    <div className="grid gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center justify-between"><h2 className="font-bold text-slate-900">System parameters</h2><button onClick={()=>setSettings(defaults)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500"><RotateCcw size={13}/> Reset</button></div>
      {fields.map(([key,label,min,max,step,unit])=><div key={key} className="mb-5"><label htmlFor={`sim-${key}`} className="mb-2 flex justify-between gap-3 text-sm"><span className="font-medium text-slate-700">{label}</span><strong className="tabular-nums text-slate-950">{settings[key]} {unit}</strong></label><input id={`sim-${key}`} type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>update(key,Number(e.target.value))} className="w-full accent-teal-700"/><span className="mt-1 flex justify-between text-[10px] text-slate-400"><span>{min}</span><span>{max}</span></span></div>)}
      <div className="mt-4 border-t border-slate-100 pt-4"><label htmlFor="scenario-project" className="block text-xs font-semibold text-slate-600">Save this scenario to a project<select id="scenario-project" value={selectedProject} onChange={e=>setSelectedProject(e.target.value)} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"><option value="">Choose project…</option>{projects.map(project=><option key={project.id} value={project.id}>{project.title}</option>)}</select></label><button onClick={()=>void saveToProject()} disabled={!selectedProject} className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-40"><Save size={14}/> Save parameters</button>{saveNotice&&<p role="status" className="mt-2 text-xs text-teal-800">{saveNotice}</p>}</div>
      <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4"><button onClick={download} className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white"><ArrowDownToLine size={14}/> Export CSV</button><button onClick={share} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700"><Share2 size={14}/>{copied?"Copied":"Share settings"}</button></div>
      </section>
      <section className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Natural frequency",Math.sqrt(settings.stiffness/settings.mass).toFixed(3),"rad/s"],["Damping ratio",(settings.damping/(2*Math.sqrt(settings.mass*settings.stiffness))).toFixed(3),"ζ"],["Final displacement",final.x.toFixed(4),"m"],["Final velocity",final.v.toFixed(4),"m/s"]].map(([label,value,unit])=><div key={label} className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[11px] font-semibold text-slate-500">{label}</p><p className="mt-2 text-xl font-bold tabular-nums text-slate-950">{value}</p><p className="text-[10px] text-slate-400">{unit}</p></div>)}</div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900">Response over time</h2><p className="text-xs text-slate-500">Computed at 0.01-second time steps</p></div><div className="flex gap-1 rounded-lg bg-slate-100 p-1">{([["x","Displacement"],["v","Velocity"],["energy","Energy"]] as const).map(([key,label])=><button key={key} onClick={()=>setMetric(key)} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${metric===key?"bg-white text-teal-800 shadow-sm":"text-slate-500"}`}>{label}</button>)}</div></div><svg viewBox="0 0 760 240" role="img" aria-label={`${metric} response chart over time`} className="h-auto w-full overflow-visible"><line x1="0" y1="120" x2="760" y2="120" stroke="#cbd5e1" strokeDasharray="4 5"/><path d={chart} fill="none" stroke="#0f766e" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg><div className="flex justify-between text-[10px] text-slate-400"><span>0 s</span><span>{settings.duration} s</span></div></div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"><strong>Model assumptions:</strong> linear spring, viscous damping, constant mass, one translational degree of freedom and no external forcing. This is an educational numerical model, not a validated simulation of any uploaded 3D asset. Energy is mechanical kinetic plus spring potential energy; damping dissipates it.</div>
      </section>
    </div>
  </main>;
}
