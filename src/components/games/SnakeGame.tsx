"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";

const GRID = 20;
const CELL = 20;
const SIZE = GRID * CELL;
const TICK = 120;

type Point = { x: number; y: number };
type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";

const COLORS = {
  head: "#6c63ff",
  body: "#8b82ff",
  food: "#ff6584",
  grid: "rgba(255,255,255,0.03)",
  bg: "#13131a",
};

function rand(): Point {
  return {
    x: Math.floor(Math.random() * GRID),
    y: Math.floor(Math.random() * GRID),
  };
}

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    snake: [{ x: 10, y: 10 }] as Point[],
    dir: "RIGHT" as Dir,
    nextDir: "RIGHT" as Dir,
    food: rand(),
    score: 0,
    running: false,
    dead: false,
  });
  const [display, setDisplay] = useState({
    score: 0,
    dead: false,
    started: false,
  });
  const tickRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = stateRef.current;

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Grid lines
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(SIZE, i * CELL);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = COLORS.food;
    ctx.beginPath();
    ctx.arc(
      s.food.x * CELL + CELL / 2,
      s.food.y * CELL + CELL / 2,
      CELL / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Snake
    s.snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? COLORS.head : COLORS.body;
      ctx.beginPath();
      ctx.roundRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2, 4);
      ctx.fill();
    });
  }, []);

  const tick = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) return;

    s.dir = s.nextDir;
    const head = { ...s.snake[0] };
    if (s.dir === "UP") head.y--;
    else if (s.dir === "DOWN") head.y++;
    else if (s.dir === "LEFT") head.x--;
    else head.x++;

    // Collision
    if (
      head.x < 0 ||
      head.x >= GRID ||
      head.y < 0 ||
      head.y >= GRID ||
      s.snake.some((seg) => seg.x === head.x && seg.y === head.y)
    ) {
      s.running = false;
      s.dead = true;
      setDisplay((d) => ({ ...d, dead: true }));
      draw();
      return;
    }

    s.snake.unshift(head);
    if (head.x === s.food.x && head.y === s.food.y) {
      s.score++;
      s.food = rand();
      setDisplay((d) => ({ ...d, score: s.score }));
    } else {
      s.snake.pop();
    }

    draw();
    tickRef.current = setTimeout(tick, TICK);
  }, [draw]);

  const start = useCallback(() => {
    const s = stateRef.current;
    s.snake = [{ x: 10, y: 10 }];
    s.dir = "RIGHT";
    s.nextDir = "RIGHT";
    s.food = rand();
    s.score = 0;
    s.running = true;
    s.dead = false;
    setDisplay({ score: 0, dead: false, started: true });
    if (tickRef.current) clearTimeout(tickRef.current);
    tickRef.current = setTimeout(tick, TICK);
  }, [tick]);

  useEffect(() => {
    draw();
    const onKey = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (!s.running) return;
      const map: Record<string, Dir> = {
        ArrowUp: "UP",
        w: "UP",
        W: "UP",
        ArrowDown: "DOWN",
        s: "DOWN",
        S: "DOWN",
        ArrowLeft: "LEFT",
        a: "LEFT",
        A: "LEFT",
        ArrowRight: "RIGHT",
        d: "RIGHT",
        D: "RIGHT",
      };
      const d = map[e.key];
      if (!d) return;
      const opp: Record<Dir, Dir> = {
        UP: "DOWN",
        DOWN: "UP",
        LEFT: "RIGHT",
        RIGHT: "LEFT",
      };
      if (d !== opp[s.dir]) s.nextDir = d;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (tickRef.current) clearTimeout(tickRef.current);
    };
  }, [draw]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6 text-sm">
        <span className="text-muted">
          Score:{" "}
          <strong className="text-foreground font-display text-lg">
            {display.score}
          </strong>
        </span>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="border-border rounded-xl border"
          style={{ touchAction: "none" }}
        />

        {(!display.started || display.dead) && (
          <div className="bg-background/80 absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl backdrop-blur-sm">
            {display.dead && (
              <p className="font-display text-secondary text-xl font-bold">
                Game Over!
              </p>
            )}
            {display.dead && (
              <p className="text-muted text-sm">Score: {display.score}</p>
            )}
            <button
              onClick={start}
              className="bg-accent rounded-full px-8 py-3 font-semibold text-black transition hover:scale-105"
            >
              {display.dead ? "Play Again" : "Start Game"}
            </button>
          </div>
        )}
      </div>

      <p className="text-muted text-xs">Arrow keys or WASD to move</p>
    </div>
  );
}
