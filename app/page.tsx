import Link from "next/link";
import { ArrowUpRight, BookOpen, Box, Layers3 } from "lucide-react";
import Hero from "./components/Hero";
import Featured from "./components/Featured";
import TopCategories from "./components/TopCategories";

const pathways = [
  {
    href: "/models",
    title: "Explore",
    description: "Inspect interactive 3D models and discover the structures behind complex subjects.",
    icon: Box,
    label: "Open the model library",
  },
  {
    href: "/courses",
    title: "Learn",
    description: "Follow structured learning content that connects explanations with visual material.",
    icon: BookOpen,
    label: "Browse courses",
  },
  {
    href: "/dashboard/courses/new-course",
    title: "Create",
    description: "Build and arrange your own course material with the course builder.",
    icon: Layers3,
    label: "Open course builder",
  },
];

function ProductPathways() {
  return (
    <section className="home-pathways" aria-labelledby="pathways-title">
      <p className="section-kicker">One platform, multiple ways to think</p>
      <h2 id="pathways-title" className="section-heading">
        Move from seeing a concept to understanding how it works.
      </h2>
      <p className="section-intro">
        Explore a model, learn the principles around it, or organise knowledge
        into a learning experience. Start with the workflow that matches your goal.
      </p>
      <div className="pathway-grid">
        {pathways.map(({ href, title, description, icon: Icon, label }) => (
          <Link href={href} key={title} className="pathway-card">
            <span className="pathway-icon"><Icon size={21} aria-hidden="true" /></span>
            <ArrowUpRight className="pathway-arrow" size={20} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{description}</p>
            <span className="sr-only">{label}</span>
          </Link>
        ))}
      </div>
      <div className="home-proof-strip" aria-label="Platform principles">
        <span><Box size={15} aria-hidden="true" /> Spatial-first learning</span>
        <span><Layers3 size={15} aria-hidden="true" /> Structured knowledge</span>
        <span><BookOpen size={15} aria-hidden="true" /> Built for exploration</span>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <ProductPathways />
      <TopCategories />
      <Featured />
    </>
  );
}
