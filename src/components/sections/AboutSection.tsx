"use client";

import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";
import { Code2, Globe, Zap, Heart } from "lucide-react";

const highlights = [
  {
    icon: Code2,
    label: "Clean Code",
    desc: "Readable, maintainable, and well-structured.",
  },
  {
    icon: Globe,
    label: "Full-Stack",
    desc: "From database to UI — end to end.",
  },
  {
    icon: Zap,
    label: "Performance",
    desc: "Fast load times and smooth interactions.",
  },
  {
    icon: Heart,
    label: "Craft",
    desc: "Details matter. Always sweating the small stuff.",
  },
];

export default function AboutSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.15 });

  return (
    <section id="about" className="py-24" ref={ref}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            "grid gap-12 transition-all duration-700 lg:grid-cols-2 lg:gap-20",
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}
        >
          {/* Text */}
          <div className="flex flex-col justify-center">
            <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
              About Me
            </p>
            <h2 className="font-display text-foreground mb-6 text-4xl leading-tight font-bold">
              Turning ideas into{" "}
              <span
                style={{
                  background: "var(--gradient-hero)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                digital reality
              </span>
            </h2>
            <div className="text-muted space-y-4 text-base leading-relaxed">
              <p>
                I&apos;m a full-stack developer with a passion for building
                things that live on the internet. Whether it&apos;s a polished
                web app, a handy developer tool, or a playful mini game — I love
                it all.
              </p>
              <p>
                My stack revolves around{" "}
                <span className="text-primary font-medium">
                  TypeScript, React, Next.js
                </span>{" "}
                on the frontend and{" "}
                <span className="text-secondary font-medium">
                  Node.js, PostgreSQL, and various cloud services
                </span>{" "}
                on the backend. I care deeply about UX, performance, and
                accessibility.
              </p>
              <p>
                When I&apos;m not coding, I&apos;m probably exploring new tech,
                contributing to open source, or thinking about the next
                interesting project to build.
              </p>
            </div>
          </div>

          {/* Highlight cards */}
          <div className="grid grid-cols-2 content-start gap-4">
            {highlights.map(({ icon: Icon, label, desc }, i) => (
              <div
                key={label}
                className={cn(
                  "bg-surface border-border rounded-xl border p-5",
                  "hover:border-primary/50 hover:bg-surface-2 transition-all duration-500",
                  "hover:shadow-primary/10 hover:-translate-y-1 hover:shadow-lg",
                  inView
                    ? "translate-y-0 opacity-100"
                    : "translate-y-6 opacity-0"
                )}
                style={{ transitionDelay: `${150 + i * 80}ms` }}
              >
                <div className="bg-primary/10 mb-3 inline-flex rounded-lg p-2">
                  <Icon className="text-primary h-5 w-5" />
                </div>
                <h3 className="font-display text-foreground mb-1 font-semibold">
                  {label}
                </h3>
                <p className="text-muted text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
