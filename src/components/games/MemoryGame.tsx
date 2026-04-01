"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

const EMOJI_PAIRS = [
  "🐶",
  "🐱",
  "🦊",
  "🐻",
  "🐼",
  "🦁",
  "🐸",
  "🦋",
  "🌸",
  "🍕",
  "🚀",
  "🎸",
  "🌈",
  "⚡",
  "🎯",
  "🏆",
];

type Card = { id: number; emoji: string; flipped: boolean; matched: boolean };

function buildDeck(): Card[] {
  const pairs = EMOJI_PAIRS.slice(0, 8);
  const all = [...pairs, ...pairs];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.map((emoji, id) => ({
    id,
    emoji,
    flipped: false,
    matched: false,
  }));
}

export default function MemoryGame() {
  const [cards, setCards] = useState<Card[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [active, setActive] = useState(false);
  const [won, setWon] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!active || won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active, won]);

  const reset = useCallback(() => {
    setCards(buildDeck());
    setFlipped([]);
    setMoves(0);
    setMatches(0);
    setSeconds(0);
    setActive(false);
    setWon(false);
    setLocked(false);
  }, []);

  const handleFlip = (id: number) => {
    if (locked || won) return;
    if (flipped.length === 2) return;
    if (flipped.includes(id)) return;
    if (cards[id].matched) return;

    if (!active) setActive(true);

    const next = [...flipped, id];
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, flipped: true } : c))
    );
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      setTimeout(() => {
        const [a, b] = next;
        if (cards[a].emoji === cards[b].emoji) {
          setCards((prev) =>
            prev.map((c) =>
              c.id === a || c.id === b ? { ...c, matched: true } : c
            )
          );
          const newMatches = matches + 1;
          setMatches(newMatches);
          if (newMatches === 8) setWon(true);
        } else {
          setCards((prev) =>
            prev.map((c) =>
              c.id === a || c.id === b ? { ...c, flipped: false } : c
            )
          );
        }
        setFlipped([]);
        setLocked(false);
      }, 800);
    }
  };

  const fmt = (s: number) =>
    `${Math.floor(s / 60)
      .toString()
      .padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Stats */}
      <div className="flex gap-6 text-sm">
        <span className="text-muted">
          Moves: <strong className="text-foreground">{moves}</strong>
        </span>
        <span className="text-muted">
          Matches: <strong className="text-foreground">{matches}/8</strong>
        </span>
        <span className="text-muted">
          Time: <strong className="text-foreground">{fmt(seconds)}</strong>
        </span>
      </div>

      {won && (
        <div className="bg-accent/20 text-accent flex items-center gap-3 rounded-xl px-6 py-3">
          <span className="font-display font-bold">
            You won! 🎉 {moves} moves in {fmt(seconds)}
          </span>
          <button
            onClick={reset}
            className="bg-surface text-foreground hover:bg-border rounded-full px-4 py-1 text-xs"
          >
            Play Again
          </button>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-4">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleFlip(card.id)}
            className={cn(
              "relative h-16 w-16 rounded-xl border text-2xl transition-all duration-300 select-none",
              card.matched
                ? "border-accent bg-accent/20 opacity-60"
                : card.flipped
                  ? "border-primary bg-primary/20"
                  : "border-border bg-surface hover:bg-surface-2 cursor-pointer hover:scale-105"
            )}
            disabled={card.flipped || card.matched || locked}
          >
            <span
              className={cn(
                "absolute inset-0 flex items-center justify-center transition-opacity duration-200",
                card.flipped || card.matched ? "opacity-100" : "opacity-0"
              )}
            >
              {card.emoji}
            </span>
            <span
              className={cn(
                "text-muted absolute inset-0 flex items-center justify-center text-sm font-bold transition-opacity duration-200",
                card.flipped || card.matched ? "opacity-0" : "opacity-100"
              )}
            >
              ?
            </span>
          </button>
        ))}
      </div>

      {!won && (
        <button
          onClick={reset}
          className="bg-surface text-muted hover:text-foreground hover:bg-border rounded-full px-6 py-2 text-sm transition"
        >
          New Game
        </button>
      )}
    </div>
  );
}
