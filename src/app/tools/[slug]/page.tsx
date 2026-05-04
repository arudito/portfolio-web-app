import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import JsonFormatter from "@/components/tools/JsonFormatter";
import ColorPicker from "@/components/tools/ColorPicker";
import RegexTester from "@/components/tools/RegexTester";
import MarkdownPreviewer from "@/components/tools/MarkdownPreviewer";
import Base64Tool from "@/components/tools/Base64Tool";
import WordCounter from "@/components/tools/WordCounter";
import CVBuilder from "@/components/tools/CVBuilder";

const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  "json-formatter": JsonFormatter,
  "color-picker": ColorPicker,
  "regex-tester": RegexTester,
  "markdown-previewer": MarkdownPreviewer,
  base64: Base64Tool,
  "word-counter": WordCounter,
  "cv-builder": CVBuilder,
};

export async function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) return {};
  return { title: tool.title, description: tool.description };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) notFound();

  const ToolComponent = TOOL_COMPONENTS[slug];
  if (!ToolComponent) notFound();

  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/tools"
          className="text-muted hover:text-primary mb-6 inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Tools
        </Link>

        <div className="mb-8 flex items-center gap-4">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl font-mono text-lg font-bold text-white"
            style={{ background: tool.color }}
          >
            {tool.icon}
          </div>
          <div>
            <h1 className="font-display text-foreground text-2xl font-bold">
              {tool.title}
            </h1>
            <p className="text-muted text-sm">{tool.description}</p>
          </div>
        </div>

        <ToolComponent />
      </div>
    </div>
  );
}
