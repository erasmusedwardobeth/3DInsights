"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useState} from "react";
import {BookOpen,LayoutDashboard,Menu,Settings,UserRound,Trophy,X,LogOut} from "lucide-react";
import Logo from "@/app/components/Logo";
const links=[{href:"/dashboard",label:"Overview",icon:LayoutDashboard,exact:true},{href:"/dashboard/courses",label:"My courses",icon:BookOpen},{href:"/dashboard/achievements",label:"Achievements",icon:Trophy},{href:"/dashboard/profile",label:"Profile",icon:UserRound},{href:"/dashboard/settings",label:"Settings",icon:Settings}];
export default function Sidebar(){
 const path=usePathname();const[open,setOpen]=useState(false);
 const nav=<nav className="dashboard-nav" aria-label="Dashboard navigation"><p className="dashboard-nav-label">WORKSPACE</p>{links.map(({href,label,icon:Icon,exact})=>{const active=exact?path===href:path===href||path.startsWith(href+"/");return <Link key={href} href={href} onClick={()=>setOpen(false)} className={`dashboard-nav-link${active?" is-active":""}`} aria-current={active?"page":undefined}><Icon size={18}/><span>{label}</span></Link>})}</nav>;
 return <><div className="dashboard-mobile-bar md:hidden"><Link href="/dashboard" className="dashboard-mobile-brand"><Logo/></Link><button className="nav-menu-button" type="button" aria-label="Toggle dashboard menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X/>:<Menu/>}</button></div><aside className="dashboard-sidebar hidden md:flex"><Link href="/dashboard" className="dashboard-brand"><Logo/></Link>{nav}<div className="dashboard-sidebar-bottom"><Link href="/" className="dashboard-back-link"><LogOut size={17}/> Back to website</Link><div className="dashboard-sidebar-note"><span className="dashboard-status-dot"/> Your learning space</div></div></aside>{open&&<><button className="dashboard-drawer-backdrop md:hidden" aria-label="Close dashboard menu" onClick={()=>setOpen(false)}/><aside className="dashboard-mobile-drawer md:hidden"><Link href="/dashboard" className="dashboard-brand"><Logo/></Link>{nav}<Link href="/" className="dashboard-back-link"><LogOut size={17}/> Back to website</Link></aside></>}</>;
}