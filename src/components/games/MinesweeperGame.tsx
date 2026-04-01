"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";

type Difficulty = "easy" | "medium" | "hard";

const CONFIGS: Record<
  Difficulty,
  { rows: number; cols: number; mines: number }
> = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
};

type CellState = {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
};

function buildGrid(
  rows: number,
  cols: number,
  mines: number,
  firstR: number,
  firstC: number
): CellState[][] {
  const grid: CellState[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );

  // Place mines, avoiding 3x3 around first click
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (grid[r][c].mine) continue;
    if (Math.abs(r - firstR) <= 1 && Math.abs(c - firstC) <= 1) continue;
    grid[r][c].mine = true;
    placed++;
  }

  // Compute adjacency
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].mine)
            count++;
        }
      }
      grid[r][c].adjacent = count;
    }
  }
  return grid;
}

function flood(
  grid: CellState[][],
  r: number,
  c: number,
  rows: number,
  cols: number
) {
  const cell = grid[r][c];
  if (cell.revealed || cell.flagged || cell.mine) return;
  cell.revealed = true;
  if (cell.adjacent === 0) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols)
          flood(grid, nr, nc, rows, cols);
      }
    }
  }
}

const NUM_COLORS = [
  "",
  "#6c63ff",
  "#43e97b",
  "#ff6584",
  "#38f9d7",
  "#f7971e",
  "#00c9ff",
  "#black",
  "#gray",
];

export default function MinesweeperGame() {
  const [diff, setDiff] = useState<Difficulty>("easy");
  const [grid, setGrid] = useState<CellState[][] | null>(null);
  const [status, setStatus] = useState<"idle" | "playing" | "won" | "dead">(
    "idle"
  );
  const [flagCount, setFlagCount] = useState(0);

  const cfg = CONFIGS[diff];

  const reveal = useCallback(
    (r: number, c: number) => {
      setGrid((prev) => {
        if (!prev) return prev;
        const cell = prev[r][c];
        if (cell.revealed || cell.flagged) return prev;

        const next = prev.map((row) => row.map((cell) => ({ ...cell })));

        if (next[r][c].mine) {
          // Reveal all mines
          next.forEach((row) =>
            row.forEach((cell) => {
              if (cell.mine) cell.revealed = true;
            })
          );
          setStatus("dead");
          return next;
        }

        flood(next, r, c, cfg.rows, cfg.cols);

        // Win check
        const allSafe = next.every((row) =>
          row.every((cell) => cell.mine || cell.revealed)
        );
        if (allSafe) setStatus("won");

        return next;
      });
    },
    [cfg.rows, cfg.cols]
  );

  const handleClick = (r: number, c: number) => {
    if (status === "won" || status === "dead") return;
    if (!grid) {
      // First click — build grid
      const g = buildGrid(cfg.rows, cfg.cols, cfg.mines, r, c);
      flood(g, r, c, cfg.rows, cfg.cols);
      setStatus("playing");
      setGrid(g);
      return;
    }
    if (status === "playing") reveal(r, c);
  };

  const handleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (!grid || status !== "playing") return;
    setGrid((prev) => {
      if (!prev) return prev;
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      const cell = next[r][c];
      if (cell.revealed) return prev;
      cell.flagged = !cell.flagged;
      setFlagCount((fc) => fc + (cell.flagged ? 1 : -1));
      return next;
    });
  };

  const reset = () => {
    setGrid(null);
    setStatus("idle");
    setFlagCount(0);
  };

  const cellSize =
    diff === "hard"
      ? "w-6 h-6 text-[9px]"
      : diff === "medium"
        ? "w-7 h-7 text-xs"
        : "w-9 h-9 text-sm";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
          <button
            key={d}
            onClick={() => {
              setDiff(d);
              reset();
            }}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition",
              diff === d
                ? "bg-primary text-white"
                : "bg-surface text-muted hover:text-foreground"
            )}
          >
            {d.charAt(0).toUpperCase() + d.slice(1)}
          </button>
        ))}
        <span className="text-muted ml-2 text-sm">
          🚩 {flagCount}/{cfg.mines}
        </span>
      </div>

      {/* Status banner */}
      {(status === "won" || status === "dead") && (
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl px-6 py-3",
            status === "won"
              ? "bg-accent/20 text-accent"
              : "bg-secondary/20 text-secondary"
          )}
        >
          <span className="font-display font-bold">
            {status === "won" ? "You win! 🎉" : "Boom! 💣"}
          </span>
          <button
            onClick={reset}
            className="bg-surface text-foreground hover:bg-border rounded-full px-4 py-1 text-xs"
          >
            New Game
          </button>
        </div>
      )}

      {/* Grid */}
      <div
        className="border-border overflow-auto rounded-xl border p-2"
        style={{ maxWidth: "100%" }}
      >
        <div
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `repeat(${cfg.cols}, auto)` }}
        >
          {(
            grid ??
            Array.from({ length: cfg.rows }, () =>
              Array.from({ length: cfg.cols }, () => ({
                mine: false,
                revealed: false,
                flagged: false,
                adjacent: 0,
              }))
            )
          ).map((row, r) =>
            row.map((cell, c) => {
              let bg = "bg-surface hover:bg-surface-2 cursor-pointer";
              let content: React.ReactNode = null;

              if (cell.revealed) {
                bg = cell.mine ? "bg-red-600" : "bg-surface-2";
                if (cell.mine) content = "💣";
                else if (cell.adjacent > 0) {
                  content = (
                    <span
                      style={{ color: NUM_COLORS[cell.adjacent] }}
                      className="font-bold"
                    >
                      {cell.adjacent}
                    </span>
                  );
                }
              } else if (cell.flagged) {
                content = "🚩";
              }

              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleClick(r, c)}
                  onContextMenu={(e) => handleFlag(e, r, c)}
                  className={cn(
                    cellSize,
                    "border-border flex items-center justify-center rounded border transition-colors select-none",
                    bg
                  )}
                >
                  {content}
                </button>
              );
            })
          )}
        </div>
      </div>

      <p className="text-muted text-xs">
        Left-click to reveal · Right-click to flag
      </p>
    </div>
  );
}
