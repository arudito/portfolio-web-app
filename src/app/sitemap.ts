import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { TOOLS } from "@/lib/tools";
import { GAMES } from "@/lib/games";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://raisul.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();

  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const toolEntries: MetadataRoute.Sitemap = TOOLS.map((tool) => ({
    url: `${BASE}/tools/${tool.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const gameEntries: MetadataRoute.Sitemap = GAMES.map((game) => ({
    url: `${BASE}/games/${game.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    { url: BASE, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/tools`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/games`, changeFrequency: "monthly", priority: 0.7 },
    ...blogEntries,
    ...toolEntries,
    ...gameEntries,
  ];
}
