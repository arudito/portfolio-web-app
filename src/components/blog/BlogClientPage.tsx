"use client";

import Link from "next/link";
import { useState } from "react";
import { Clock, Tag, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PostMeta } from "@/lib/blog";

function BlogCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "group border-border bg-surface flex flex-col rounded-2xl border p-6",
        "hover:border-primary/40 transition-all duration-300 hover:-translate-y-1",
        "hover:shadow-primary/5 hover:shadow-xl"
      )}
    >
      {/* Color bar */}
      <div
        className="mb-4 h-1 w-10 rounded-full transition-all duration-300 group-hover:w-16"
        style={{ background: post.coverColor ?? "var(--primary)" }}
      />

      <h2 className="font-display text-foreground group-hover:text-primary mb-2 text-lg leading-snug font-bold transition-colors">
        {post.title}
      </h2>

      <p className="text-muted mb-4 flex-1 text-sm leading-relaxed">
        {post.summary}
      </p>

      {/* Tags */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {post.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="bg-surface-2 border-border text-muted flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs"
          >
            <Tag className="h-2.5 w-2.5" />
            {tag}
          </span>
        ))}
      </div>

      {/* Meta */}
      <div className="text-muted flex items-center justify-between text-xs">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {post.readingTime}
        </span>
        <span>
          {new Date(post.date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>

      <div className="text-primary mt-4 flex items-center gap-1 text-sm font-medium opacity-0 transition-opacity group-hover:opacity-100">
        Read post <ArrowRight className="h-3.5 w-3.5" />
      </div>
    </Link>
  );
}

export default function BlogClientPage({ posts }: { posts: PostMeta[] }) {
  const allTags = ["All", ...Array.from(new Set(posts.flatMap((p) => p.tags)))];
  const [activeTag, setActiveTag] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = posts.filter((p) => {
    const matchesTag = activeTag === "All" || p.tags.includes(activeTag);
    const matchesSearch =
      search === "" ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.summary.toLowerCase().includes(search.toLowerCase());
    return matchesTag && matchesSearch;
  });

  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
            Writing
          </p>
          <h1 className="font-display text-foreground mb-4 text-4xl font-bold sm:text-5xl">
            Blog
          </h1>
          <p className="text-muted mx-auto max-w-xl text-base">
            Thoughts on web development, TypeScript, tooling, and building
            things for the internet.
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search posts…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "border-border bg-surface w-full max-w-md rounded-lg border px-4 py-2.5 text-sm",
              "text-foreground placeholder:text-muted",
              "focus:ring-primary/50 focus:border-primary focus:ring-2 focus:outline-none",
              "transition-colors"
            )}
          />
        </div>

        {/* Tag filters */}
        <div className="mb-8 flex flex-wrap gap-2">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200",
                activeTag === tag
                  ? "bg-primary text-white"
                  : "bg-surface-2 text-muted hover:text-foreground border-border border"
              )}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Posts grid */}
        {filtered.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <p className="text-muted py-16 text-center">
            No posts match your search.
          </p>
        )}
      </div>
    </div>
  );
}
