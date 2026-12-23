"use client";
import {useState} from "react";
import dynamic from "next/dynamic";
import {Box,Rotate3D} from "lucide-react";
const ThreeDModelViewer=dynamic(()=>import("@/app/courses/components/content/ThreeDModelViewer"),{ssr:false,loading:()=> <div className="model-viewer-loading">Preparing the 3D viewerâ€¦</div>});
const models=[
{url:"/models/dna.glb",name:"DNA Protein",description:"Explore the structure of DNA and the molecular arrangement that carries genetic information."},
{url:"/models/dna3.glb",name:"DNA Strand",description:"Inspect the double helix and see how the structure of DNA supports genetic inheritance."},
{url:"/models/m2.glb",name:"Germinating Seed",description:"Observe the structure of a germinating seed and the early stages of plant development."},
{url:"/models/molecule4.glb",name:"Heart",description:"Explore the major structures of the human heart and its role in the circulatory system."},
{url:"/models/atom/scene.gltf",name:"Atom",description:"Inspect a representation of atomic structure, a foundation for chemistry and physics."},
{url:"/models/car1/scene.gltf",name:"Modern Car",description:"Explore the exterior form and engineering design of a contemporary automobile."},
{url:"/models/digestive1/scene.gltf",name:"Digestive System",description:"Explore the organs that make up the human digestive system."},
{url:"/models/engine3/scene.gltf",name:"Heavy Engine",description:"Inspect the major components of a heavy engine and its air filtration system."},¶»§q«^