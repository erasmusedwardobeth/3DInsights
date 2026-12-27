"use client";

import Link from "next/link";
import { usePathname,useRouter } from "next/navigation";
import { useEffect,useState } from "react";
import { Menu,X,UserRound,LogOut } from "lucide-react";
import Logo from "./Logo";

const links=[{href:"/models",label:"Explore"},{href:"/courses",label:"Learn"},{href:"/projects",label:"Projects"},{href:"/simulations",label:"Simulate"},{href:"/assistant",label:"Assistant"},{href:"/dashboard",label:"Workspace"},{href:"/about",label:"About"}];
type User={id:string;email?:string};
export default function Navbar(){
 const pathname=usePathname(),router=useRouter();
 const [open,setOpen]=useState(false),[user,setUser]=useState<User|null>(null);
 useEffect(()=>{const controller=new AbortController();fetch("/api/auth/session",{cache:"no-store",signal:controller.signal}).then(r=>r.json()).then(data=>{if(data.user)setUser(data.user);}).catch(()=>{});return()=>controller.abort();},[]);
 useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[open]);
 useEffect(()=>setOpen(false),[pathname]);
 const isActive=(href:string)=>pathname===href||pathname.startsWith(href+"/");
 const renderLinks=(mobile=false)=>links.map(({href,label})=>{const active=isActive(href);return <Link key={href} href={href} className={`site-nav-link${active?" is-active":""}`} aria-current={active?"page":undefined} onClick={mobile?()=>setOpen(false):undefined}>{label}</Link>;});
 const logout=async()=>{await fetch("/api/auth/logout",{method:"POST"});setUser(null);setOpen(false);router.push("/");router.refresh();};
 return <><nav className="site-nav" aria-label="Main navigation"><Link href="/" className="site-brand" aria-label="3DInsights home"><Logo/></Link><div className="site-nav-links hidden items-center md:flex">{renderLinks()}</div><div className="site-nav-actions hidden items-center md:flex">{user?<><Link href="/dashboard" className="site-login">{user.email??"Account"}</Link><button type="button" onClick={logout} className="site-login" aria-label="Sign out"><LogOut size={16}/></button></>:<><Link href="/login" className="site-login">Log in</Link><Link href="/register" className="site-cta">Get started</Link></>}</div><button type="button" className="nav-menu-button md:hidden" aria-label={open?"Close navigation menu":"Open navigation menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={()=>setOpen(value=>!value)}>{open?<X size={21}/>:<Menu size={21}/>}</button></nav>
 {open&&<><button className="mobile-nav-backdrop md:hidden" aria-label="Close navigation menu" onClick={()=>setOpen(false)}/><div id="mobile-navigation" className="mobile-nav-panel md:hidden"><div className="mobile-nav-links">{renderLinks(true)}</div><div className="mobile-nav-actions">{user?<><span className="site-login">{user.email??"Account"}</span><button type="button" onClick={logout} className="site-login"><LogOut size={16}/> Sign out</button></>:<><Link href="/login" onClick={()=>setOpen(false)} className="site-login">Log in</Link><Link href="/register" onClick={()=>setOpen(false)} className="site-cta"><UserRound size={16} aria-hidden="true"/> Get started</Link></>}</div></div></>}
 </>;
}
