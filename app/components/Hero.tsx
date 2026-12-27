import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Box, Play } from "lucide-react";
export default function Hero() {
 return <section className="hero-section"><div className="hero-copy">
 <div className="hero-eyebrow"><span className="hero-eyebrow-dot" /> A more visual way to learn</div>
 <h1>Understand the world in <span>three dimensions.</span></h1>
 <p className="hero-description">Explore interactive 3D models, learn complex ideas visually, and turn abstract concepts into something you can see and understand.</p>
 <div className="hero-actions"><Link href="/models" className="hero-primary">Explore 3D models <ArrowUpRight size={18}/></Link><Link href="/courses" className="hero-secondary"><Play size={16}/> Browse courses</Link></div>
 <div className="hero-proof"><div className="hero-proof-icon"><Box size={17}/></div><p><strong>Learn by exploring</strong><span>Rotate, zoom and inspect every detail.</span></p></div>
 </div><div className="hero-visual"><div className="hero-visual-glow"/><div className="hero-image-frame"><Image src="/h71.png" alt="Interactive 3D learning visual" fill priority sizes="(max-width: 768px) 100vw, 52vw" className="hero-image"/></div>
 <div className="hero-floating-card hero-floating-top"><span className="hero-card-mark"><Box size={16}/></span><span><strong>Explore in 3D</strong><small>See every angle</small></span></div><div className="hero-floating-card hero-floating-bottom"><span className="hero-live-dot"/><span><strong>Learn actively</strong><small>Not just by reading</small></span></div></div></section>;
}