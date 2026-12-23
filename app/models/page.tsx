"use client";
import {useState} from "react";
import dynamic from "next/dynamic";
import {Box,Rotate3D} from "lucide-react";
const Viewer=dynamic(()=>import("@/app/courses/components/content/ThreeDModelViewer"),{ssr:false,loading:()=> <div className="model-viewer-loading">Preparing the 3D viewer…</div>});
const models=[
{url:"/models/dna.glb",name:"DNA Protein",description:"Explore the structure of DNA and the molecular arrangement that carries genetic information."},
{url:"/models/dna3.glb",name:"DNA Strand",description:"Inspect the double helix and see how the structure of DNA supports genetic inheritance."},
{url:"/models/m2.glb",name:"Germinating Seed",description:"Observe the structure of a germinating seed and the early stages of plant development."},
{url:"/models/molecule4.glb",name:"Heart",description:"Explore the major structures of the human heart and its role in the circulatory system."},
{url:"/models/atom/scene.gltf",name:"Atom",description:"Inspect a representation of atomic structure, a foundation for chemistry and physics."},
{url:"/models/car1/scene.gltf",name:"Modern Car",description:"Explore the exterior form and engineering design of a contemporary automobile."},
{url:"/models/digestive1/scene.gltf",name:"Digestive System",description:"Explore the organs that make up the human digestive system."},
{url:"/models/engine3/scene.gltf",name:"Heavy Engine",description:"Inspect the major components of a heavy engine and its air filtration system."},
{url:"/models/enginev8/scene.gltf",name:"V8 Engine",description:"Explore the layout and components of a V8 engine."},
{url:"/models/molecule1/scene.gltf",name:"Molecules",description:"View molecular structures and the spatial relationships between their atoms."}];
export default function Page(){
 const[selected,setSelected]=useState(models[0]);
 return <main className="models-page">
 <header className="models-page-heading"><div className="models-heading-icon"><Box size={20}/></div><div><p className="models-eyebrow">INTERACTIVE LIBRARY</p><h1>Explore 3D models</h1><p>Choose a model, then rotate and zoom to inspect it from every angle.</p></div></header>
 <div className="models-workspace"><aside className="models-library"><div className="models-library-heading"><div><strong>Model library</strong><span>{models.length} learning models</span></div><span className="models-count">{models.length}</span></div>
 <div className="models-list" aria-label="Choose a 3D model">{models.map((model,i)=><button key={model.url} type="button" onClick={()=>setSelected(model)} className={`model-choice${selected.url===model.url?" is-selected":""}`} aria-pressed={selected.url===model.url}><span className="model-choice-number">{String(i+1).padStart(2,"0")}</span><span className="model-choice-name">{model.name}</span><span className="model-choice-indicator"/></button>)}</div><div className="models-library-tip"><Rotate3D size={17}/> Drag to rotate · Scroll to zoom</div></aside>
 <section className="models-viewer-column" aria-label="Selected 3D model"><div className="models-viewer-card"><div className="models-viewer-toolbar"><div><span className="models-viewer-kicker">NOW EXPLORING</span><h2>{selected.name}</h2></div><span className="models-live-label"><span/> 3D VIEW</span></div><div className="models-viewer-stage"><Viewer model={{url:selected.url}}/></div><div className="models-viewer-footer"><span><Rotate3D size={15}/> Interactive model</span><span>Use your mouse or touch to explore</span></div></div>
 <article className="models-description-card"><div className="models-description-icon"><Box size={18}/></div><div><h3>About this model</h3><p>{selected.description}</p></div></article></section></div></main>;
}