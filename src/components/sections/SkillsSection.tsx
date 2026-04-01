"use client";

import { useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

const SKILL_CATEGORIES = [
  {
    label: "Frontend",
    color: "var(--primary)",
    skills: [
      { name: "React / Next.js", level: 95 },
      { name: "TypeScript", level: 92 },
      { name: "Tailwind CSS", level: 90 },
      { name: "Framer Motion", level: 78 },
      { name: "HTML / CSS", level: 97 },
    ],
  },
  {
    label: "Backend",
    color: "var(--secondary)",
    skills: [
      { name: "Node.js", level: 88 },
      { name: "REST APIs", level: 90 },
      { name: "PostgreSQL", level: 82 },
      { name: "GraphQL", level: 72 },
      { name: "Redis", level: 68 },
    ],
  },
  {
    label: "Tools & Cloud",
    color: "var(--accent)",
    skills: [
      { name: "Git / GitHub", level: 93 },
      { name: "Docker", level: 75 },
      { name: "Vercel / AWS", level: 80 },
      { name: "CI/CD Pipelines", level: 77 },
      { name: "Linux / CLI", level: 85 },
    ],
  },
];

const TECH_BADGES = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Tailwind CSS",
  "PostgreSQL",
  "Docker",
  "Git",
  "AWS",
  "Vercel",
  "GraphQL",
  "Redis",
  "Prisma",
  "Jest",
  "Figma",
];

function SkillBar({
  name,
  level,
  color,
  visible,
  delay,
}: {
  name: string;
  level: number;
  color: string;
  visible: boolean;
  delay: number;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-foreground font-medium">{name}</span>
        <span className="text-muted">{level}%</span>
      </div>
      <div className="bg-surface-2 h-2 w-full overflow-hidden rounded-full">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: visible ? `${level}%` : "0%",
            background: color,
            transitionDelay: `${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}

export default function SkillsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.1 });
  const [activeTab, setActiveTab] = useState(0);
  const active = SKILL_CATEGORIES[activeTab];

  return (
    <section id="skills" className="bg-surface py-24" ref={ref}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            "transition-all duration-700",
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}
        >
          <div className="mb-12 text-center">
            <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
              What I Work With
            </p>
            <h2 className="font-display text-foreground text-4xl font-bold">
              Skills & Technologies
            </h2>
          </div>

          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Skill bars */}
            <div>
              {/* Tabs */}
              <div className="mb-6 flex flex-wrap gap-2">
                {SKILL_CATEGORIES.map((cat, i) => (
                  <button
                    key={cat.label}
                    onClick={() => setActiveTab(i)}
                    className={cn(
                      "rounded-full px-5 py-2 text-sm font-medium transition-all duration-200",
                      activeTab === i
                        ? "text-white"
                        : "bg-surface-2 text-muted hover:text-foreground"
                    )}
                    style={activeTab === i ? { background: active.color } : {}}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {active.skills.map((skill, i) => (
                  <SkillBar
                    key={skill.name}
                    name={skill.name}
                    level={skill.level}
                    color={active.color}
                    visible={inView}
                    delay={i * 100}
                  />
                ))}
              </div>
            </div>

            {/* Tech badges */}
            <div>
              <h3 className="font-display text-foreground mb-6 text-lg font-semibold">
                Tech I&apos;ve Used
              </h3>
              <div className="flex flex-wrap gap-3">
                {TECH_BADGES.map((tech, i) => (
                  <span
                    key={tech}
                    className={cn(
                      "border-border bg-surface-2 rounded-full border px-4 py-1.5 text-sm font-medium",
                      "text-muted transition-all duration-300",
                      "hover:border-primary hover:text-primary hover:bg-primary/5 cursor-default",
                      inView
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0"
                    )}
                    style={{ transitionDelay: `${100 + i * 40}ms` }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
