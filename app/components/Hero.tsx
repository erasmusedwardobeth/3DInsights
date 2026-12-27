"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Box, BrainCircuit, Orbit } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          A spatial way to understand the world
        </div>
        <h1 id="hero-title">
          Make complex ideas <span>visible.</span>
        </h1>
        <p className="hero-description">
          3DInsights brings knowledge into three dimensions. Explore interactive
          models, understand how systems work, and move from abstract ideas to
          things you can see, inspect and reason about.
        </p>
        <div className="hero-actions">
          <Link href="/models" className="hero-primary">
            Explore the 3D library <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/courses" className="hero-secondary">
            Browse learning paths
          </Link>
        </div>
        <div className="hero-proof">
          <div className="hero-proof-icon"><Orbit size={18} aria-hidden="true" /></div>
          <p>
            <strong>Understand by interacting</strong>
            <span>Rotate, zoom and inspect the structures behind an idea.</span>
          </p>
        </div>
      </div>

      <div className="hero-visual" aria-label="A visual representation of interactive 3D learning">
        <div className="hero-visual-glow" />
        <div className="hero-image-frame">
          <Image
            src="/h71.png"
            alt="Three-dimensional learning model"
            fill
            priority
            sizes="(max-width: 900px) 100vw, 52vw"
            className="hero-image"
          />
        </div>
        <div className="hero-floating-card hero-floating-top">
          <span className="hero-card-mark"><Box size={17} aria-hidden="true" /></span>
          <span><strong>Explore structures</strong><small>See more than a static image</small></span>
        </div>
        <div className="hero-floating-card hero-floating-bottom">
          <span className="hero-card-mark"><BrainCircuit size={17} aria-hidden="true" /></span>
          <span><strong>Build understanding</strong><small>Connect form, function and ideas</small></span>
        </div>
      </div>
    </section>
  );
}
