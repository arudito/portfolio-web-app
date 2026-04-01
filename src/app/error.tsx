"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-secondary font-mono text-8xl font-bold opacity-20 select-none">
        500
      </p>
      <h1 className="font-display text-foreground mt-4 text-3xl font-bold">
        Something went wrong
      </h1>
      <p className="text-muted mt-3 max-w-sm">
        An unexpected error occurred. Try refreshing the page or go back home.
      </p>
      <div className="mt-8 flex gap-4">
        <button
          onClick={reset}
          className="bg-primary rounded-full px-6 py-2.5 font-semibold text-white transition hover:brightness-110"
        >
          Try again
        </button>
        <Link
          href="/"
          className="border-border text-muted hover:text-foreground hover:border-primary rounded-full border px-6 py-2.5 text-sm transition"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
