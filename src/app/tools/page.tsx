import Link from "next/link";
import { TOOLS } from "@/lib/tools";

export const metadata = {
  title: "Tools",
  description: "A collection of free browser-based developer utilities.",
};

export default function ToolsPage() {
  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
            Utilities
          </p>
          <h1 className="font-display text-foreground mb-4 text-4xl font-bold sm:text-5xl">
            Web Tools
          </h1>
          <p className="text-muted mx-auto max-w-xl text-base">
            Free browser-based developer tools. No installs, no sign-up —
            everything runs in your browser.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group border-border bg-surface hover:border-primary/40 hover:shadow-primary/5 flex flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl font-mono text-lg font-bold text-white"
                style={{ background: tool.color }}
              >
                {tool.icon}
              </div>
              <h2 className="font-display text-foreground group-hover:text-primary mb-2 font-bold transition-colors">
                {tool.title}
              </h2>
              <p className="text-muted text-sm leading-relaxed">
                {tool.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
