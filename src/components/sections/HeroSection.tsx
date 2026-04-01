"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";
import { cn } from "@/lib/utils";

// Lightweight particle canvas — no extra dependency
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      alpha: number;
      color: string;
    }[] = [];

    const COLORS = ["#6c63ff", "#ff6584", "#43e97b", "#38f9d7"];
    const COUNT = 60;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    const init = () => {
      particles.length = 0;
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: Math.random() * 2 + 1,
          alpha: Math.random() * 0.5 + 0.1,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Draw lines between close particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = "#6c63ff";
            ctx.globalAlpha = (1 - dist / 100) * 0.15;
            ctx.lineWidth = 0.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };

    resize();
    init();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      init();
    });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

const TYPED_ROLES = [
  "Full-Stack Developer",
  "UI/UX Enthusiast",
  "Open Source Contributor",
  "Game Builder",
];

function TypedRole() {
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      const el = spanRef.current;
      if (!el) return;
      const current = TYPED_ROLES[roleIdx];

      if (!deleting) {
        el.textContent = current.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
          deleting = true;
          timeout = setTimeout(tick, 1800);
          return;
        }
      } else {
        el.textContent = current.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % TYPED_ROLES.length;
        }
      }
      timeout = setTimeout(tick, deleting ? 40 : 70);
    };

    timeout = setTimeout(tick, 500);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <span className="text-primary font-display" ref={spanRef}>
      Full-Stack Developer
    </span>
  );
}

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center justify-center overflow-hidden"
    >
      <ParticleCanvas />

      {/* Gradient backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(108,99,255,0.12) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
        <p className="text-muted mb-4 text-sm font-medium tracking-widest uppercase">
          Welcome to my portfolio
        </p>

        <h1 className="font-display mb-4 text-5xl leading-tight font-bold sm:text-6xl lg:text-7xl">
          <span className="text-foreground">Hey, I&apos;m </span>
          <span
            className="inline-block"
            style={{
              background: "var(--gradient-hero)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Raisul
          </span>
        </h1>

        <h2 className="text-muted mb-8 text-xl sm:text-2xl">
          <TypedRole />
          <span className="animate-pulse">|</span>
        </h2>

        <p className="text-muted mx-auto mb-10 max-w-2xl text-base leading-relaxed sm:text-lg">
          I craft interactive web experiences, build useful developer tools, and
          throw in the occasional mini game for fun. Let&apos;s build something
          awesome together.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/#projects"
            className={cn(
              "flex items-center gap-2 rounded-full px-8 py-3 font-semibold",
              "text-white transition-all duration-200",
              "hover:scale-105 hover:shadow-lg",
              "hover:shadow-primary/30"
            )}
            style={{ background: "var(--primary)" }}
          >
            View My Work
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/#contact"
            className={cn(
              "flex items-center gap-2 rounded-full border px-8 py-3 font-semibold",
              "border-border text-foreground transition-all duration-200",
              "hover:border-primary hover:text-primary hover:scale-105"
            )}
          >
            Get In Touch
            <Send className="h-4 w-4" />
          </Link>
        </div>

        {/* Scroll cue */}
        <div className="mt-20 flex justify-center">
          <div className="border-border flex h-10 w-6 items-start justify-center rounded-full border-2 p-1">
            <div className="bg-primary h-2 w-1 animate-bounce rounded-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
