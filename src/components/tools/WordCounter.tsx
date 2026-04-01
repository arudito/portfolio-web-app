"use client";

import { useMemo } from "react";
import { useState } from "react";

const SAMPLE =
  "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.";

function countSentences(text: string): number {
  return (text.match(/[.!?]+/g) ?? []).length;
}

function countParagraphs(text: string): number {
  return (
    text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length ||
    (text.trim() ? 1 : 0)
  );
}

function avgWordLength(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "0";
  const total = words.reduce(
    (sum, w) => sum + w.replace(/[^a-zA-Z]/g, "").length,
    0
  );
  return (total / words.length).toFixed(1);
}

function readingTime(words: number): string {
  const mins = Math.ceil(words / 200);
  return mins < 1 ? "< 1 min" : `~${mins} min`;
}

export default function WordCounter() {
  const [text, setText] = useState(SAMPLE);

  const stats = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = countSentences(text);
    const paragraphs = countParagraphs(text);
    const lines = text.split("\n").length;
    return { words, chars, charsNoSpaces, sentences, paragraphs, lines };
  }, [text]);

  const tiles = [
    { label: "Words", value: stats.words, color: "var(--primary)" },
    { label: "Characters", value: stats.chars, color: "var(--secondary)" },
    {
      label: "Chars (no spaces)",
      value: stats.charsNoSpaces,
      color: "var(--accent)",
    },
    { label: "Sentences", value: stats.sentences, color: "#38f9d7" },
    { label: "Paragraphs", value: stats.paragraphs, color: "#f7971e" },
    { label: "Lines", value: stats.lines, color: "#a18cd1" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map(({ label, value, color }) => (
          <div
            key={label}
            className="border-border bg-surface rounded-xl border p-4 text-center"
            style={{ borderTopColor: color, borderTopWidth: 3 }}
          >
            <p className="font-display text-foreground text-2xl font-bold">
              {value.toLocaleString()}
            </p>
            <p className="text-muted mt-1 text-xs">{label}</p>
          </div>
        ))}
      </div>

      {/* Extra stats */}
      <div className="text-muted flex flex-wrap gap-4 text-sm">
        <span>
          Avg word length:{" "}
          <strong className="text-foreground">{avgWordLength(text)}</strong>
        </span>
        <span>
          Reading time:{" "}
          <strong className="text-foreground">
            {readingTime(stats.words)}
          </strong>
        </span>
      </div>

      {/* Textarea */}
      <textarea
        rows={12}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing or paste your text here…"
        className="border-border bg-surface text-foreground focus:ring-primary/40 focus:border-primary w-full resize-none rounded-xl border p-4 text-sm transition-colors focus:ring-2 focus:outline-none"
      />

      <div className="flex justify-end">
        <button
          onClick={() => setText("")}
          className="border-border bg-surface-2 text-muted hover:text-foreground rounded-lg border px-4 py-2 text-sm transition"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
