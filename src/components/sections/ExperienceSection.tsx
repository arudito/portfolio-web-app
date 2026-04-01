"use client";

import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";
import { Briefcase, GraduationCap, Download } from "lucide-react";

type TimelineItem = {
  type: "work" | "education";
  title: string;
  org: string;
  period: string;
  description: string;
  tags?: string[];
};

const TIMELINE: TimelineItem[] = [
  {
    type: "work",
    title: "Senior Full-Stack Developer",
    org: "Tech Company Inc.",
    period: "2023 — Present",
    description:
      "Lead development of customer-facing web applications with React and Node.js. Drove performance improvements reducing load times by 40%. Mentored junior developers and established frontend best practices.",
    tags: ["React", "Node.js", "TypeScript", "AWS"],
  },
  {
    type: "work",
    title: "Full-Stack Developer",
    org: "Startup Studio",
    period: "2021 — 2023",
    description:
      "Built and maintained multiple SaaS products from scratch. Designed REST APIs, integrated third-party services, and contributed to CI/CD pipeline setup using GitHub Actions and Docker.",
    tags: ["Next.js", "PostgreSQL", "Docker", "GraphQL"],
  },
  {
    type: "work",
    title: "Frontend Developer",
    org: "Digital Agency",
    period: "2019 — 2021",
    description:
      "Developed responsive, cross-browser web interfaces for clients across finance, health, and e-commerce verticals. Worked closely with designers to implement pixel-perfect UIs.",
    tags: ["React", "CSS", "JavaScript", "Figma"],
  },
  {
    type: "education",
    title: "B.Sc. Computer Science",
    org: "University of Technology",
    period: "2015 — 2019",
    description:
      "Graduated with honours. Focused on software engineering, algorithms, and distributed systems. Final project: real-time collaborative code editor.",
    tags: ["Algorithms", "Distributed Systems", "Software Engineering"],
  },
];

export default function ExperienceSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.05 });

  return (
    <section id="experience" className="bg-surface py-24" ref={ref}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            "transition-all duration-700",
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}
        >
          <div className="mb-12 text-center">
            <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
              My Journey
            </p>
            <h2 className="font-display text-foreground text-4xl font-bold">
              Experience
            </h2>
          </div>

          {/* Resume download */}
          <div className="mb-10 flex justify-center">
            <a
              href="/resume.pdf"
              download
              className={cn(
                "border-border flex items-center gap-2 rounded-full border px-6 py-2.5",
                "text-muted text-sm font-medium transition-all duration-200",
                "hover:border-primary hover:text-primary hover:bg-primary/5"
              )}
            >
              <Download className="h-4 w-4" />
              Download Resume (PDF)
            </a>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical line */}
            <div className="bg-border absolute top-0 bottom-0 left-5 w-px md:left-1/2" />

            <div className="space-y-10">
              {TIMELINE.map((item, i) => {
                const isWork = item.type === "work";
                const isLeft = i % 2 === 0; // alternate sides on desktop

                return (
                  <div
                    key={`${item.org}-${item.period}`}
                    className={cn(
                      "relative flex gap-6 md:gap-0",
                      "transition-all duration-500",
                      inView
                        ? "translate-y-0 opacity-100"
                        : "translate-y-6 opacity-0",
                      isLeft ? "md:flex-row" : "md:flex-row-reverse"
                    )}
                    style={{ transitionDelay: `${150 + i * 120}ms` }}
                  >
                    {/* Icon dot — mobile: left-aligned. desktop: center */}
                    <div className="relative z-10 flex-shrink-0 md:absolute md:top-5 md:left-1/2 md:-translate-x-1/2">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full border-2",
                          isWork
                            ? "border-primary bg-primary/10"
                            : "border-accent bg-accent/10"
                        )}
                      >
                        {isWork ? (
                          <Briefcase className="text-primary h-4 w-4" />
                        ) : (
                          <GraduationCap className="text-accent h-4 w-4" />
                        )}
                      </div>
                    </div>

                    {/* Card */}
                    <div
                      className={cn(
                        "flex-1 md:w-[calc(50%-2.5rem)]",
                        isLeft ? "md:mr-auto md:pr-10" : "md:ml-auto md:pl-10"
                      )}
                    >
                      <div className="border-border bg-surface-2 hover:border-primary/40 hover:shadow-primary/5 rounded-xl border p-5 transition-all duration-200 hover:shadow-lg">
                        <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-display text-foreground font-bold">
                            {item.title}
                          </h3>
                          <span className="text-muted shrink-0 text-xs">
                            {item.period}
                          </span>
                        </div>
                        <p
                          className="mb-3 text-sm font-medium"
                          style={{
                            color: isWork ? "var(--primary)" : "var(--accent)",
                          }}
                        >
                          {item.org}
                        </p>
                        <p className="text-muted mb-4 text-sm leading-relaxed">
                          {item.description}
                        </p>
                        {item.tags && (
                          <div className="flex flex-wrap gap-1.5">
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="bg-surface text-muted border-border rounded-full border px-2.5 py-0.5 text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
