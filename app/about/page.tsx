import Link from "next/link";
import { ArrowRight, Box, Compass, Layers3, Scan } from "lucide-react";

const principles = [
  {
    icon: Scan,
    title: "Make the invisible visible",
    description: "Use spatial representations to make structures, relationships and processes easier to inspect than they are in a flat diagram.",
  },
  {
    icon: Compass,
    title: "Learn through exploration",
    description: "Give learners room to rotate, zoom, examine and ask better questions about the systems in front of them.",
  },
  {
    icon: Layers3,
    title: "Connect knowledge",
    description: "Bring models and structured learning together so visual discovery can lead to deeper conceptual understanding.",
  },
  {
    icon: Box,
    title: "Respect the underlying system",
    description: "Treat geometry, scale, scientific meaning and engineering context as essential parts of a useful visual experience.",
  },
];

export default function AboutPage() {
  return (
    <main className="about-page">
      <header className="about-hero">
        <p className="landing-kicker">ABOUT 3DINSIGHTS</p>
        <h1>Knowledge is easier to reason about when you can <span>see its structure.</span></h1>
        <p>
          3DInsights is a spatial knowledge platform built to make complex
          subjects more tangible. It brings interactive 3D models and guided
          learning into one place, helping people move from looking at an idea
          to examining how it works.
        </p>
      </header>

      <section className="about-content-grid" aria-label="What guides the platform">
        {principles.map(({ icon: Icon, title, description }) => (
          <article className="about-content-card" key={title}>
            <span className="about-principle-icon"><Icon size={20} aria-hidden="true" /></span>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>

      <section className="about-story">
        <p className="landing-kicker">WHERE IT STARTED</p>
        <h2>Built around a simple problem: some things are difficult to understand from a page.</h2>
        <p>
          3DInsights began with interactive 3D learning for science, technology
          and engineering. That remains a central purpose. The broader direction
          is to develop the platform into a place where people can discover
          spatial information, explore systems and organise visual knowledge
          into useful learning experiences.
        </p>
      </section>

      <section className="about-cta">
        <div>
          <h2>Start with something you want to understand.</h2>
          <p>Explore a model or follow a structured course.</p>
        </div>
        <div className="about-cta-actions">
          <Link href="/models" className="landing-button landing-button-light">Explore models <ArrowRight size={16} /></Link>
          <Link href="/courses" className="about-secondary-link">Browse courses</Link>
        </div>
      </section>
    </main>
  );
}
