import Link from "next/link";
import { ArrowUpRight, BookOpen, Box, Compass, Layers3 } from "lucide-react";
import Logo from "./Logo";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { href: "/models", label: "3D model library" },
      { href: "/courses", label: "Courses" },
    ],
  },
  {
    title: "Your space",
    links: [
      { href: "/dashboard", label: "Workspace" },
      { href: "/dashboard/courses", label: "Manage courses" },
    ],
  },
  {
    title: "3DInsights",
    links: [
      { href: "/about", label: "About the platform" },
      { href: "/login", label: "Sign in" },
      { href: "/register", label: "Create an account" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div className="site-footer-brand">
          <Link href="/" aria-label="3DInsights home"><Logo /></Link>
          <p>
            A spatial knowledge platform for exploring interactive models,
            connecting ideas and understanding how things work.
          </p>
          <Link href="/models" className="site-footer-explore">
            Start exploring <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {footerGroups.map((group) => (
          <div className="site-footer-group" key={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} 3DInsights</span>
        <span className="site-footer-principle">
          <Box size={14} aria-hidden="true" /> See it. Explore it. Understand it.
        </span>
      </div>
    </footer>
  );
}
