"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Copy, Check, AlertCircle } from "lucide-react";

function useCopy() {
  const [copied, setCopied] = useState("");
  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  };
  return { copied, copy };
}

export default function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("Hello, World!");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const { copied, copy } = useCopy();

  const process = () => {
    setError("");
    try {
      if (mode === "encode") {
        setOutput(btoa(unescape(encodeURIComponent(input))));
      } else {
        setOutput(decodeURIComponent(escape(atob(input.trim()))));
      }
    } catch {
      setError(
        mode === "decode" ? "Invalid Base64 input." : "Encoding failed."
      );
      setOutput("");
    }
  };

  return (
    <div className="space-y-5">
      {/* Mode toggle */}
      <div className="flex gap-2">
        {(["encode", "decode"] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setOutput("");
              setError("");
            }}
            className={cn(
              "rounded-full px-6 py-2.5 text-sm font-semibold transition",
              mode === m
                ? "bg-primary text-white"
                : "border-border bg-surface-2 text-muted hover:text-foreground border"
            )}
          >
            {m === "encode" ? "Encode →" : "← Decode"}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="space-y-2">
        <label className="text-foreground text-sm font-medium">
          {mode === "encode" ? "Plain Text" : "Base64 String"}
        </label>
        <textarea
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          placeholder={
            mode === "encode"
              ? "Enter text to encode…"
              : "Enter Base64 to decode…"
          }
          className={cn(
            "border-border bg-surface text-foreground w-full resize-none rounded-xl border p-4 font-mono text-sm",
            "focus:ring-primary/40 focus:border-primary transition-colors focus:ring-2 focus:outline-none"
          )}
        />
      </div>

      <button
        onClick={process}
        className="bg-primary hover:bg-primary-hover rounded-lg px-6 py-2.5 text-sm font-semibold text-white transition"
      >
        {mode === "encode" ? "Encode to Base64" : "Decode from Base64"}
      </button>

      {error && (
        <div className="border-secondary/30 bg-secondary/5 text-secondary flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Output */}
      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-foreground text-sm font-medium">
              {mode === "encode" ? "Base64 Output" : "Decoded Text"}
            </label>
            <button
              onClick={() => copy(output, "out")}
              className="text-muted hover:text-primary flex items-center gap-1.5 text-xs transition-colors"
            >
              {copied === "out" ? (
                <>
                  <Check className="text-accent h-3.5 w-3.5" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy
                </>
              )}
            </button>
          </div>
          <textarea
            readOnly
            rows={5}
            value={output}
            className="border-border bg-surface text-foreground w-full resize-none rounded-xl border p-4 font-mono text-sm focus:outline-none"
          />
          <p className="text-muted text-xs">{output.length} characters</p>
        </div>
      )}
    </div>
  );
}
