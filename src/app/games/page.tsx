import Link from "next/link";
import { GAMES } from "@/lib/games";

export const metadata = {
  title: "Games",
  description: "A collection of playable browser mini games.",
};

export default function GamesPage() {
  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
            Play
          </p>
          <h1 className="font-display text-foreground mb-4 text-4xl font-bold sm:text-5xl">
            Mini Games
          </h1>
          <p className="text-muted mx-auto max-w-xl text-base">
            Classic games reimagined in the browser. No installs, no sign-ups —
            just play.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {GAMES.map((game) => (
            <Link
              key={game.slug}
              href={`/games/${game.slug}`}
              className="group border-border bg-surface hover:border-primary/40 hover:shadow-primary/5 flex flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                style={{
                  background: `${game.color}20`,
                  border: `1px solid ${game.color}40`,
                }}
              >
                {game.emoji}
              </div>
              <h2 className="font-display text-foreground group-hover:text-primary mb-2 text-lg font-bold transition-colors">
                {game.title}
              </h2>
              <p className="text-muted mb-4 flex-1 text-sm leading-relaxed">
                {game.description}
              </p>
              <p className="text-muted border-border border-t pt-3 text-xs">
                {game.controls}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
