"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import {Menu,X,UserRound} from "lucide-react";
import Logo from "./Logo";
const links=[{href:"/",label:"Home"},{href:"/models",label:"Explore"},{href:"/courses",label:"Courses"},{href:"/about",label:"About"}];
export default function Navbar(){
 const path=usePathname();const[open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[open]);
 const navLinks=(mobile=false)=>links.map(item=>{const active=path===item.href||(item.href!=="/"&&path.startsWith(item.href+"/"));return <Link key={item.href} href={item.href} onClick={mobile?()=>setOpen(false):undefined} className={`${mobile?"mobile-nav-link":"site-nav-link"}${active?" is-active":""}`} aria-current={active?"page":undefined}>{item.label}</Link>});
 return <><nav className="site-nav" aria-label="Main navigation"><Link href="/" className="site-brand" aria-label="3DInsights home"><Logo/></Link><div className="hidden items-center gap-1 md:flex">{navLinks()}</div><div className="hidden items-center gap-2 md:flex"><Link href="/login" className="site-login">Log in</Link><Link href="/register" className="site-cta">Get started</Link></div><button type="button" className="nav-menu-button md:hidden" aria-label={open?"Close navigation menu":"Open navigation menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={()=>setOpen(v=>!v)}>{open?<X size={22}/>:<Menu size={22}/>}</button></nav>{open&&<><button className="mobile-nav-backdrop md:hidden" aria-label="Close navigation menu" onClick={()=>setOpen(false)}/><div id="mobile-navigation" className="mobile-nav-panel md:hidden">{navLinks(true)}<div className="mobile-nav-actions"><Link href="/login" onClick={()=>setOpen(false)} className="site-login">Log in</Link><Link href="/register" onClick={()=>setOpen(false)} className="site-cta"><UserRound size={16}/> Get started</Link></div></div></>}</>;
}