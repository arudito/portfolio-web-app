"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";
import { ExternalLink, ArrowRight } from "lucide-react";

type Project = {
  title: string;
  description: string;
  tags: string[];
  color: string;
  demo?: string;
  source?: string;
  featured?: boolean;
};

const PROJECTS: Project[] = [
  {
    title: "Portfolio Web App",
    description:
      "This very portfolio — built with Next.js 16, Tailwind CSS, self-hosted fonts, dark/light mode, a particle canvas hero, animated sections, tools hub, and mini games.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    color: "var(--primary)",
    demo: "/",
    source: "https://github.com",
    featured: true,
  },
  {
    title: "Dev Tools Hub",
    description:
      "A collection of browser-based developer utilities: JSON formatter, regex tester, color picker, base64 encoder, markdown previewer, and more.",
    tags: ["React", "TypeScript", "Tailwind CSS"],
    color: "var(--secondary)",
    demo: "/tools",
    featured: true,
  },
  {
    title: "Mini Games Arcade",
    description:
      "A set of classic mini games reimagined in the browser: Snake, Minesweeper, Memory Cards, and a Wordle clone — all built with canvas or pure React.",
    tags: ["React", "Canvas API", "Zustand"],
    color: "var(--accent)",
    demo: "/games",
    featured: true,
  },
  {
    title: "REST API Boilerplate",
    description:
      "Production-ready Node.js + Express REST API with JWT auth, Postgres/Prisma, role-based access control, and Docker Compose setup.",
    tags: ["Node.js", "Express", "Prisma", "PostgreSQL", "Docker"],
    color: "#38f9d7",
    source: "https://github.com",
  },
  {
    title: "Real-Time Chat App",
    description:
      "Full-stack chat application with WebSocket rooms, presence indicators, message history, and a clean React UI.",
    tags: ["React", "Node.js", "Socket.io", "Redis"],
    color: "var(--primary)",
    source: "https://github.com",
  },
  {
    title: "CLI Productivity Tool",
    description:
      "A Node.js CLI tool for scaffolding projects, managing env files, and running custom scripts with an interactive prompt interface.",
    tags: ["Node.js", "TypeScript", "Inquirer.js"],
    color: "var(--secondary)",
    source: "https://github.com",
  },
];

const ALL_TAGS = [
  "All",
  ...Array.from(new Set(PROJECTS.flatMap((p) => p.tags))),
];

export default function ProjectsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.05 });
  const [activeTag, setActiveTag] = useState("All");

  const filtered =
    activeTag === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.tags.includes(activeTag));

  return (
    <section id="projects" className="py-24" ref={ref}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            "transition-all duration-700",
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}
        >
          <div className="mb-12 text-center">
            <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
              My Work
            </p>
            <h2 className="font-display text-foreground text-4xl font-bold">
              Projects
            </h2>
          </div>

          {/* Tag filter */}
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {ALL_TAGS.slice(0, 10).map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200",
                  activeTag === tag
                    ? "bg-primary text-white"
                    : "bg-surface-2 text-muted hover:text-foreground border-border border"
                )}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Project grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, i) => (
              <div
                key={project.title}
                className={cn(
                  "group border-border bg-surface relative rounded-2xl border p-6",
                  "transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
                  "flex flex-col",
                  inView
                    ? "translate-y-0 opacity-100"
                    : "translate-y-6 opacity-0"
                )}
                style={{
                  transitionDelay: `${i * 80}ms`,
                  boxShadow: undefined,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow =
                    `0 20px 40px ${project.color}20`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "";
                }}
              >
                {/* Color accent bar */}
                <div
                  className="mb-4 h-1 w-12 rounded-full transition-all duration-300 group-hover:w-20"
                  style={{ background: project.color }}
                />

                {project.featured && (
                  <span
                    className="mb-3 inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs font-medium"
                    style={{ borderColor: project.color, color: project.color }}
                  >
                    Featured
                  </span>
                )}

                <h3 className="font-display text-foreground mb-2 text-lg font-bold">
                  {project.title}
                </h3>
                <p className="text-muted mb-4 flex-1 text-sm leading-relaxed">
                  {project.description}
                </p>

                {/* Tags */}
                <div className="mb-5 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-surface-2 text-muted border-border rounded-full border px-2.5 py-0.5 text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Links */}
                <div className="flex gap-3">
                  {project.demo && (
                    <Link
                      href={project.demo}
                      className="flex items-center gap-1.5 text-sm font-medium transition-colors"
                      style={{ color: project.color }}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live Demo
                    </Link>
                  )}
                  {project.source && (
                    <a
                      href={project.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted hover:text-foreground flex items-center gap-1.5 text-sm font-medium transition-colors"
                    >
                      Source
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
