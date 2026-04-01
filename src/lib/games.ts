export type Game = {
  slug: string;
  title: string;
  description: string;
  color: string;
  emoji: string;
  controls: string;
};

export const GAMES: Game[] = [
  {
    slug: "snake",
    title: "Snake",
    description:
      "Classic Snake — eat the food, don't hit the walls or yourself. How long can you last?",
    color: "#43e97b",
    emoji: "🐍",
    controls: "Arrow keys or WASD to move",
  },
  {
    slug: "minesweeper",
    title: "Minesweeper",
    description:
      "Reveal all safe cells without triggering a mine. Right-click to flag.",
    color: "#6c63ff",
    emoji: "💣",
    controls: "Click to reveal · Right-click to flag",
  },
  {
    slug: "memory",
    title: "Memory Cards",
    description:
      "Flip cards to find matching pairs. See how fast you can clear the board.",
    color: "#ff6584",
    emoji: "🃏",
    controls: "Click cards to flip",
  },
  {
    slug: "wordle",
    title: "Wordle Clone",
    description:
      "Guess the hidden 5-letter word in 6 attempts. Letters turn green, yellow, or gray.",
    color: "#38f9d7",
    emoji: "📝",
    controls: "Type letters · Enter to submit · Backspace to delete",
  },
];
