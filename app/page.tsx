"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  Box,
  Compass,
  Layers3,
  Move3D,
  Scan,
  Sparkles,
} from "lucide-react";
import { courses } from "@/app/data/db";

const ModelViewer = dynamic(
  () => import("@/app/courses/components/content/ThreeDModelViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="landing-viewer-loading" role="status">
        <span className="landing-loader-orbit" />
        <span>Preparing interactive model…</span>
      </div>
    ),
  },
);

const demonstrations = [
  { name: "V8 engine", subject: "MECHANICAL SYSTEMS", url: "/models/enginev8/scene.gltf", icon: Move3D },
  { name: "Human anatomy", subject: "BIOLOGY", url: "/models/digestive1/scene.gltf", icon: Scan },
  { name: "Atomic structure", subject: "CHEMISTRY", url: "/models/atom/scene.gltf", icon: Atom },
];

const pathways = [
  {
    number: "01",
    title: "Explore",
    description: "Move around a 3D model. Inspect its form, parts and spatial relationships.",
    href: "/models",
    label: "Open the model library",
    icon: Compass,
  },
  {
    number: "02",
    title: "Learn",
    description: "Connect what you see to the concepts, principles and processes behind it.",
    href: "/courses",
    label: "Browse learning content",
    icon: BookOpen,
  },
  {
    number: "03",
    title: "Workspace",
    description: "Access your course area and manage your learning space.",
    href: "/dashboard",
    label: "Open your workspace",
    icon: Layers3,
  },
];

export default function Home() {
  const [activeDemo, setActiveDemo] = useState(0);
  const demo = demonstrations[activeDemo];
  const featuredCourses = courses.slice(0, 3);

  return (
    <div className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <div className="landing-eyebrow">
            <span className="landing-eyebrow-mark"><Sparkles size={13} /></span>
            SPATIAL KNOWLEDGE PLATFORM
          </div>
          <h1 id="landing-title">
            Understand the world <span>in three dimensions.</span>
          </h1>
          <p className="landing-hero-description">
            Explore interactive 3D models, connect them to real concepts, and
            learn how complex systems are structured. Turn abstract ideas into
            things you can see, inspect and understand.
          </p>
          <div className="landing-hero-actions">
            <Link href="/models" className="landing-button landing-button-primary">
              Explore 3D models <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/courses" className="landing-button landing-button-secondary">
              Browse courses
            </Link>
          </div>
          <div className="landing-hero-note">
            <span className="landing-note-icon"><Move3D size={17} /></span>
            <span><strong>Not just images.</strong> Interactive objects you can inspect from every angle.</span>
          </div>
        </div>

        <div className="landing-demo-shell">
          <div className="landing-demo-topbar">
            <div className="landing-demo-status"><span /> LIVE 3D EXPLORATION</div>
            <span className="landing-demo-index">{String(activeDemo + 1).padStart(2, "0")} / 03</span>
          </div>
          <div className="landing-demo-heading">
            <div><span>{demo.subject}</span><h2>{demo.name}</h2></div>
            <span className="landing-demo-badge"><Box size={14} /> INTERACTIVE</span>
          </div>
          <div className="landing-hero-viewer">
            <ModelViewer model={{ url: demo.url }} />
          </div>
          <div className="landing-demo-bottom">
            <div className="landing-demo-switcher" aria-label="Choose a demonstration model">
              {demonstrations.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setActiveDemo(index)}
                    aria-pressed={activeDemo === index}
                    className={activeDemo === index ? "is-active" : ""}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
            <span className="landing-demo-hint"><Move3D size={13} /> Drag to rotate</span>
          </div>
        </div>
      </section>

      <section className="landing-intro-strip" aria-label="Platform focus">
        <span>SEE THE STRUCTURE</span><i />
        <span>UNDERSTAND THE SYSTEM</span><i />
        <span>CONNECT IDEAS TO REALITY</span>
      </section>

      <section className="landing-pathways section-container" aria-labelledby="pathways-title">
        <div className="landing-section-heading">
          <div>
            <p className="landing-kicker">A different way to work with knowledge</p>
            <h2 id="pathways-title">From first look to deeper understanding.</h2>
          </div>
          <p>One connected experience for exploring visual knowledge, learning the underlying ideas and creating structured material.</p>
        </div>
        <div className="landing-pathway-grid">
          {pathways.map(({ number, title, description, href, label, icon: Icon }) => (
            <Link href={href} key={title} className="landing-pathway-card">
              <div className="landing-pathway-card-top">
                <span>{number}</span>
                <span className="landing-pathway-icon"><Icon size={20} aria-hidden="true" /></span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="landing-pathway-link">{label}<ArrowUpRight size={16} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </section>

      {featuredCourses.length > 0 && (
        <section className="landing-learning-section" aria-labelledby="learning-title">
          <div className="section-container">
            <div className="landing-section-heading landing-learning-heading">
              <div>
                <p className="landing-kicker">Go beyond the model</p>
                <h2 id="learning-title">Build understanding, step by step.</h2>
              </div>
              <Link href="/courses" className="landing-text-link">View all courses <ArrowRight size={16} /></Link>
            </div>
            <div className="landing-course-grid">
              {featuredCourses.map((course) => (
                <Link href={`/courses/${course.id}`} className="landing-course-card" key={course.id}>
                  <div className="landing-course-image">
                    <Image src={course.image} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" />
                  </div>
                  <div className="landing-course-content">
                    <span>{course.level}</span>
                    <h3>{course.name}</h3>
                    <div><span>{course.duration}</span><span>₦{course.price}</span></div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="landing-final-cta section-container">
        <div className="landing-cta-mark"><Box size={23} aria-hidden="true" /></div>
        <div>
          <p className="landing-kicker">Start with what interests you</p>
          <h2>There is more to understand than a flat picture can show.</h2>
          <p>Choose a model, explore its structure and follow the questions that come from looking closer.</p>
        </div>
        <Link href="/models" className="landing-button landing-button-light">Start exploring <ArrowRight size={17} /></Link>
      </section>
    </div>
  );
}
