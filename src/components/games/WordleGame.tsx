"use client";

import { useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

const WORDS = [
  "REACT",
  "SWIFT",
  "REMIX",
  "FLASK",
  "GRANT",
  "STACK",
  "PROXY",
  "QUERY",
  "BUILD",
  "CLONE",
  "DEBUG",
  "FETCH",
  "HOOKS",
  "INDEX",
  "LAYER",
  "MERGE",
  "PARSE",
  "QUEUE",
  "ROUTE",
  "STORE",
  "TOKEN",
  "UNION",
  "VITE",
  "ASYNC",
  "CACHE",
  "CHUNK",
  "CONST",
  "DEFER",
  "EMPTY",
  "FRAME",
];

const WORD = () => WORDS[Math.floor(Math.random() * WORDS.length)];
const MAX = 6;
const LEN = 5;

type TileState = "empty" | "absent" | "present" | "correct";

type Row = { letter: string; state: TileState }[];

const QWERTY = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

export default function WordleGame() {
  const [answer, setAnswer] = useState(() => WORD());
  const [rows, setRows] = useState<Row[]>([]);
  const [current, setCurrent] = useState("");
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [shake, setShake] = useState(false);
  const [usedKeys, setUsedKeys] = useState<Record<string, TileState>>({});

  const submit = useCallback(() => {
    if (current.length !== LEN) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    const guess = current.toUpperCase();
    const row: Row = Array.from({ length: LEN }, (_, i) => ({
      letter: guess[i],
      state: "absent" as TileState,
    }));

    // Mark corrects first
    const ansArr = answer.split("");
    const remaining: (string | null)[] = [...ansArr];
    for (let i = 0; i < LEN; i++) {
      if (guess[i] === answer[i]) {
        row[i].state = "correct";
        remaining[i] = null;
      }
    }
    // Mark presents
    for (let i = 0; i < LEN; i++) {
      if (row[i].state === "correct") continue;
      const idx = remaining.indexOf(guess[i]);
      if (idx !== -1) {
        row[i].state = "present";
        remaining[idx] = null;
      }
    }

    const newRows = [...rows, row];
    setRows(newRows);
    setCurrent("");

    // Update key colors
    setUsedKeys((prev) => {
      const next = { ...prev };
      const priority: TileState[] = ["correct", "present", "absent"];
      row.forEach(({ letter, state }) => {
        if (
          !next[letter] ||
          priority.indexOf(state) < priority.indexOf(next[letter])
        ) {
          next[letter] = state;
        }
      });
      return next;
    });

    if (guess === answer) setStatus("won");
    else if (newRows.length === MAX) setStatus("lost");
  }, [current, answer, rows]);

  const onKey = useCallback(
    (key: string) => {
      if (status !== "playing") return;
      if (key === "ENTER") {
        submit();
        return;
      }
      if (key === "BACKSPACE" || key === "⌫") {
        setCurrent((c) => c.slice(0, -1));
        return;
      }
      if (/^[A-Z]$/.test(key) && current.length < LEN)
        setCurrent((c) => c + key);
    },
    [status, current, submit]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (k === "ENTER" || k === "BACKSPACE" || /^[A-Z]$/.test(k)) onKey(k);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey]);

  const reset = () => {
    setAnswer(WORD());
    setRows([]);
    setCurrent("");
    setStatus("playing");
    setUsedKeys({});
  };

  const tileColor: Record<TileState, string> = {
    empty: "bg-surface border-border text-foreground",
    absent: "bg-surface-2 border-surface-2 text-muted",
    present: "bg-yellow-500 border-yellow-500 text-black",
    correct: "bg-accent border-accent text-black",
  };

  const keyColor: Record<TileState, string> = {
    empty: "bg-surface-2 text-foreground hover:bg-border",
    absent: "bg-surface-2 text-muted opacity-40",
    present: "bg-yellow-500 text-black",
    correct: "bg-accent text-black",
  };

  return (
    <div className="flex flex-col items-center gap-4 pb-4">
      {/* Grid */}
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: MAX }, (_, ri) => {
          const row = rows[ri];
          const isCurrent = ri === rows.length && status === "playing";

          return (
            <div
              key={ri}
              className={cn(
                "flex gap-1.5",
                isCurrent && shake && "animate-[shake_0.3s_ease]"
              )}
            >
              {Array.from({ length: LEN }, (_, ci) => {
                const letter = row
                  ? row[ci].letter
                  : isCurrent
                    ? (current[ci] ?? "")
                    : "";
                const state: TileState = row ? row[ci].state : "empty";

                return (
                  <div
                    key={ci}
                    className={cn(
                      "font-display flex h-14 w-14 items-center justify-center rounded-lg border-2 text-xl font-bold uppercase transition-colors duration-300",
                      tileColor[state],
                      isCurrent && letter && "border-primary"
                    )}
                  >
                    {letter}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Status */}
      {status !== "playing" && (
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl px-6 py-3",
            status === "won"
              ? "bg-accent/20 text-accent"
              : "bg-secondary/20 text-secondary"
          )}
        >
          <span className="font-display font-bold">
            {status === "won"
              ? `Solved in ${rows.length} ${rows.length === 1 ? "try" : "tries"}! 🎉`
              : `Answer: ${answer}`}
          </span>
          <button
            onClick={reset}
            className="bg-surface text-foreground hover:bg-border rounded-full px-4 py-1 text-xs"
          >
            New Game
          </button>
        </div>
      )}

      {/* Keyboard */}
      <div className="mt-2 flex flex-col items-center gap-1.5">
        {QWERTY.map((row, ri) => (
          <div key={ri} className="flex gap-1">
            {ri === 2 && (
              <button
                onClick={() => onKey("ENTER")}
                className="bg-primary rounded px-3 py-4 text-xs font-bold text-white transition hover:brightness-110"
              >
                ENTER
              </button>
            )}
            {row.split("").map((k) => (
              <button
                key={k}
                onClick={() => onKey(k)}
                className={cn(
                  "h-14 w-10 rounded text-sm font-bold transition",
                  keyColor[usedKeys[k] ?? "empty"]
                )}
              >
                {k}
              </button>
            ))}
            {ri === 2 && (
              <button
                onClick={() => onKey("⌫")}
                className="bg-surface-2 text-foreground hover:bg-border rounded px-3 py-4 text-xs font-bold transition"
              >
                ⌫
              </button>
            )}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
