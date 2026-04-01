"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const SAMPLE = `# Hello World

Write some **Markdown** here and see the preview update in real time.

## Features

- *Italic* and **bold** text
- \`inline code\` and code blocks
- [Links](https://example.com)
- Tables and blockquotes

> This is a blockquote

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
console.log(greet("World"));
\`\`\`

| Column 1 | Column 2 |
|----------|----------|
| Cell A   | Cell B   |
`;

// Minimal Markdown-to-HTML parser (no external dep needed for preview)
function parseMarkdown(md: string): string {
  return (
    md
      // Code blocks
      .replace(
        /```(\w*)\n([\s\S]*?)```/g,
        (_, lang, code) =>
          `<pre class="md-pre"><code class="language-${lang}">${escHtml(code.trim())}</code></pre>`
      )
      // Headings
      .replace(/^##### (.+)$/gm, "<h5>$1</h5>")
      .replace(/^#### (.+)$/gm, "<h4>$1</h4>")
      .replace(/^### (.+)$/gm, "<h3>$1</h3>")
      .replace(/^## (.+)$/gm, "<h2>$1</h2>")
      .replace(/^# (.+)$/gm, "<h1>$1</h1>")
      // Blockquote
      .replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>")
      // HR
      .replace(/^---$/gm, "<hr/>")
      // Bold + italic
      .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      // Inline code
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      // Links
      .replace(
        /\[(.+?)\]\((.+?)\)/g,
        '<a href="$2" target="_blank" rel="noopener">$1</a>'
      )
      // Tables
      .replace(/^\|(.+)\|$/gm, (row) => {
        const cells = row.split("|").slice(1, -1);
        return `<tr>${cells.map((c) => `<td>${c.trim()}</td>`).join("")}</tr>`;
      })
      // Tables — wrap consecutive <tr> rows into a table
      .replace(/(<tr>[\s\S]*?<\/tr>\n?)+/g, (block) => {
        const rows = block
          .trim()
          .split("\n")
          .filter((r) => !r.match(/^<tr><td>[-: |]+<\/td><\/tr>$/));
        const [header, ...body] = rows;
        const th = header.replace(/<td>/g, "<th>").replace(/<\/td>/g, "</th>");
        return `<table><thead>${th}</thead><tbody>${body.join("")}</tbody></table>`;
      })
      // Unordered list
      .replace(/(^- .+$\n?)+/gm, (block) => {
        const items = block
          .trim()
          .split("\n")
          .map((l) => `<li>${l.replace(/^- /, "")}</li>`)
          .join("");
        return `<ul>${items}</ul>`;
      })
      // Ordered list
      .replace(/(^\d+\. .+$\n?)+/gm, (block) => {
        const items = block
          .trim()
          .split("\n")
          .map((l) => `<li>${l.replace(/^\d+\. /, "")}</li>`)
          .join("");
        return `<ol>${items}</ol>`;
      })
      // Paragraphs
      .replace(/^(?!<[a-z]).+$/gm, (line) =>
        line.trim() ? `<p>${line}</p>` : ""
      )
      .replace(/\n{2,}/g, "\n")
  );
}

function escHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function MarkdownPreviewer() {
  const [value, setValue] = useState(SAMPLE);

  return (
    <div className="space-y-4">
      <div className="grid h-[600px] gap-4 lg:grid-cols-2">
        {/* Editor */}
        <div className="flex flex-col">
          <div className="border-border bg-surface-2 text-muted mb-2 rounded-t-xl border-b px-4 py-2 text-xs font-medium">
            Markdown
          </div>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            spellCheck={false}
            className={cn(
              "border-border bg-surface flex-1 resize-none rounded-b-xl border border-t-0",
              "text-foreground p-4 font-mono text-sm leading-relaxed",
              "focus:ring-primary/40 focus:border-primary transition-colors focus:ring-2 focus:outline-none"
            )}
          />
        </div>

        {/* Preview */}
        <div className="flex flex-col">
          <div className="border-border bg-surface-2 text-muted mb-2 rounded-t-xl border-b px-4 py-2 text-xs font-medium">
            Preview
          </div>
          <div
            className="prose-blog border-border bg-surface flex-1 overflow-y-auto rounded-b-xl border border-t-0 p-4"
            dangerouslySetInnerHTML={{ __html: parseMarkdown(value) }}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setValue("")}
          className="border-border bg-surface-2 text-muted hover:text-foreground rounded-lg border px-4 py-2 text-sm transition"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
