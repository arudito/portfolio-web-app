"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Lock, Eye, EyeOff } from "lucide-react";

const LEARN_PIN = process.env.NEXT_PUBLIC_LEARN_PIN || "1234";

export default function PinGate({ children }: { children: React.ReactNode }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    if (sessionStorage.getItem("learn_unlocked") === "true") {
      setUnlocked(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === LEARN_PIN) {
      setUnlocked(true);
      sessionStorage.setItem("learn_unlocked", "true");
      setError(false);
    } else {
      setError(true);
      setPin("");
    }
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <div className="border-primary h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
      </div>
    );
  }

  if (unlocked) return <>{children}</>;

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="border-border bg-surface w-full max-w-sm rounded-2xl border p-8 text-center shadow-xl">
        <div className="bg-primary/10 border-primary/20 mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border">
          <Lock className="text-primary h-8 w-8" />
        </div>
        <h1 className="font-display text-foreground mb-2 text-2xl font-bold">
          Learning Companion
        </h1>
        <p className="text-muted mb-6 text-sm">
          Enter your PIN to access your personal learning space.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPin ? "text" : "password"}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError(false);
              }}
              placeholder="Enter PIN"
              className={cn(
                "bg-surface-2 border-border text-foreground placeholder:text-muted focus:border-primary w-full rounded-xl border px-4 py-3 pr-12 text-center text-lg tracking-widest transition-colors outline-none",
                error && "border-secondary"
              )}
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPin(!showPin)}
              className="text-muted hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transition-colors"
            >
              {showPin ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          {error && (
            <p className="text-secondary text-sm">Incorrect PIN. Try again.</p>
          )}
          <button
            type="submit"
            className="bg-primary hover:bg-primary-hover w-full rounded-xl px-4 py-3 font-medium text-white transition-colors"
          >
            Unlock
          </button>
        </form>
      </div>
    </div>
  );
}
