import { getAllPosts } from "@/lib/blog";
import BlogClientPage from "@/components/blog/BlogClientPage";

export const metadata = {
  title: "Blog",
  description:
    "Thoughts on web development, TypeScript, tooling, and building for the internet.",
};

export default function BlogPage() {
  const posts = getAllPosts();
  return <BlogClientPage posts={posts} />;
}
