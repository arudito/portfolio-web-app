"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

const FLAG_OPTIONS = [
  { flag: "g", label: "global", description: "Find all matches" },
  { flag: "i", label: "case insensitive", description: "Ignore case" },
  { flag: "m", label: "multiline", description: "^ and $ match line breaks" },
  { flag: "s", label: "dot all", description: ". matches newlines" },
];

export default function RegexTester() {
  const [pattern, setPattern] = useState("[A-Z][a-z]+");
  const [flags, setFlags] = useState<string[]>(["g"]);
  const [testText, setTestText] = useState(
    "Hello World! My name is Raisul. I love TypeScript and React."
  );
  const [error, setError] = useState("");

  const toggleFlag = (f: string) =>
    setFlags((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
    );

  const { matches, highlighted } = useMemo(() => {
    if (!pattern) {
      setError("");
      return { matches: [], highlighted: testText };
    }
    try {
      const re = new RegExp(pattern, flags.join(""));
      setError("");
      const allMatches = [
        ...testText.matchAll(
          new RegExp(pattern, "g" + flags.filter((f) => f !== "g").join(""))
        ),
      ];

      // Build highlighted HTML
      let result = "";
      let last = 0;
      const colors = ["#6c63ff", "#ff6584", "#43e97b", "#38f9d7", "#f7971e"];
      allMatches.forEach((m, i) => {
        if (m.index === undefined) return;
        result +=
          escapeHtml(testText.slice(last, m.index)) +
          `<mark style="background:${colors[i % colors.length]}33;color:${colors[i % colors.length]};border-radius:3px;padding:0 2px;">${escapeHtml(m[0])}</mark>`;
        last = m.index + m[0].length;
      });
      result += escapeHtml(testText.slice(last));

      void re; // suppress unused warning
      return { matches: allMatches, highlighted: result };
    } catch (e) {
      setError((e as Error).message);
      return { matches: [], highlighted: escapeHtml(testText) };
    }
  }, [pattern, flags, testText]);

  return (
    <div className="space-y-5">
      {/* Pattern input */}
      <div className="space-y-2">
        <label className="text-foreground text-sm font-medium">
          Regular Expression
        </label>
        <div className="border-border bg-surface focus-within:ring-primary/40 focus-within:border-primary flex items-center overflow-hidden rounded-xl border focus-within:ring-2">
          <span className="text-muted px-3 font-mono text-lg select-none">
            /
          </span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            spellCheck={false}
            className={cn(
              "text-foreground flex-1 bg-transparent py-3 font-mono text-sm focus:outline-none",
              error && "text-secondary"
            )}
            placeholder="Enter regex pattern…"
          />
          <span className="text-muted px-3 font-mono text-lg select-none">
            /{flags.join("")}
          </span>
        </div>
        {error && (
          <div className="border-secondary/30 bg-secondary/5 text-secondary flex items-center gap-2 rounded-lg border px-3 py-2 text-xs">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </div>
        )}
      </div>

      {/* Flags */}
      <div className="flex flex-wrap gap-2">
        {FLAG_OPTIONS.map(({ flag, label }) => (
          <button
            key={flag}
            onClick={() => toggleFlag(flag)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition",
              flags.includes(flag)
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-surface-2 text-muted hover:text-foreground"
            )}
            title={label}
          >
            {flag} — {label}
          </button>
        ))}
      </div>

      {/* Test text */}
      <div className="space-y-2">
        <label className="text-foreground text-sm font-medium">
          Test String
        </label>
        <textarea
          rows={4}
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          spellCheck={false}
          className="border-border bg-surface text-foreground focus:ring-primary/40 focus:border-primary w-full resize-none rounded-xl border p-4 font-mono text-sm transition-colors focus:ring-2 focus:outline-none"
        />
      </div>

      {/* Highlighted result */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-foreground text-sm font-medium">
            Match Preview
          </label>
          <span className="text-muted text-xs">
            {matches.length} match{matches.length !== 1 ? "es" : ""}
          </span>
        </div>
        <div
          className="border-border bg-surface text-foreground min-h-24 rounded-xl border p-4 font-mono text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </div>

      {/* Match list */}
      {matches.length > 0 && (
        <div className="space-y-2">
          <label className="text-foreground text-sm font-medium">Matches</label>
          <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
            {matches.map((m, i) => (
              <div
                key={i}
                className="border-border bg-surface flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
              >
                <span className="text-muted mr-3 font-mono text-xs">
                  #{i + 1}
                </span>
                <code className="text-foreground flex-1 font-mono">{m[0]}</code>
                <span className="text-muted ml-3 text-xs">index {m.index}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
