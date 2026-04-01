import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-primary font-mono text-8xl font-bold opacity-20 select-none">
        404
      </p>
      <h1 className="font-display text-foreground mt-4 text-3xl font-bold">
        Page not found
      </h1>
      <p className="text-muted mt-3 max-w-sm">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/"
          className="bg-primary rounded-full px-6 py-2.5 font-semibold text-white transition hover:brightness-110"
        >
          Go home
        </Link>
        <Link
          href="/blog"
          className="border-border text-muted hover:text-foreground hover:border-primary rounded-full border px-6 py-2.5 text-sm transition"
        >
          Read blog
        </Link>
      </div>
    </div>
  );
}
