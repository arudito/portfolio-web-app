"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle, AlertCircle, Copy, Check } from "lucide-react";

export default function JsonFormatter() {
  const [input, setInput] = useState(
    '{\n  "name": "Raisul",\n  "role": "Developer"\n}'
  );
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [indent, setIndent] = useState(2);

  const format = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, indent));
      setError("");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const minify = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError("");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={format}
          className="bg-primary hover:bg-primary-hover rounded-lg px-5 py-2 text-sm font-semibold text-white transition"
        >
          Format
        </button>
        <button
          onClick={minify}
          className="border-border bg-surface-2 text-muted hover:text-foreground rounded-lg border px-5 py-2 text-sm font-semibold transition"
        >
          Minify
        </button>
        <div className="text-muted flex items-center gap-2 text-sm">
          <span>Indent:</span>
          {[2, 4].map((n) => (
            <button
              key={n}
              onClick={() => setIndent(n)}
              className={cn(
                "rounded border px-3 py-1 transition",
                indent === n
                  ? "border-primary text-primary bg-primary/10"
                  : "border-border text-muted hover:text-foreground"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Input */}
        <div className="space-y-2">
          <label className="text-muted text-sm font-medium">Input</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className={cn(
              "bg-surface text-foreground h-72 w-full resize-none rounded-xl border p-4 font-mono text-sm",
              "focus:ring-primary/40 focus:border-primary focus:ring-2 focus:outline-none",
              "transition-colors",
              error ? "border-secondary" : "border-border"
            )}
          />
          {error && (
            <div className="border-secondary/30 bg-secondary/5 text-secondary flex items-start gap-2 rounded-lg border px-3 py-2 text-xs">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-muted text-sm font-medium">Output</label>
            {output && (
              <button
                onClick={copy}
                className="text-muted hover:text-primary flex items-center gap-1 text-xs transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="text-accent h-3.5 w-3.5" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            )}
          </div>
          <pre className="border-border bg-surface text-foreground h-72 overflow-auto rounded-xl border p-4 font-mono text-sm">
            {output ? (
              <code>{output}</code>
            ) : (
              <span className="text-muted">Output will appear here…</span>
            )}
          </pre>
          {output && (
            <div className="text-accent flex items-center gap-1.5 text-xs">
              <CheckCircle className="h-3.5 w-3.5" /> Valid JSON
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
