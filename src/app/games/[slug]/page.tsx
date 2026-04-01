import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GAMES } from "@/lib/games";
import SnakeGame from "@/components/games/SnakeGame";
import MinesweeperGame from "@/components/games/MinesweeperGame";
import MemoryGame from "@/components/games/MemoryGame";
import WordleGame from "@/components/games/WordleGame";

const GAME_COMPONENTS: Record<string, React.ComponentType> = {
  snake: SnakeGame,
  minesweeper: MinesweeperGame,
  memory: MemoryGame,
  wordle: WordleGame,
};

export async function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = GAMES.find((g) => g.slug === slug);
  if (!game) return {};
  return { title: game.title, description: game.description };
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = GAMES.find((g) => g.slug === slug);
  if (!game) notFound();

  const GameComponent = GAME_COMPONENTS[slug];
  if (!GameComponent) notFound();

  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/games"
          className="text-muted hover:text-primary mb-6 inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </Link>

        <div className="mb-6 flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl"
            style={{
              background: `${game.color}20`,
              border: `1px solid ${game.color}40`,
            }}
          >
            {game.emoji}
          </div>
          <div>
            <h1 className="font-display text-foreground text-2xl font-bold">
              {game.title}
            </h1>
            <p className="text-muted text-sm">{game.controls}</p>
          </div>
        </div>

        <GameComponent />
      </div>
    </div>
  );
}
