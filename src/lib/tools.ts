export type Tool = {
  slug: string;
  title: string;
  description: string;
  color: string;
  icon: string;
};

export const TOOLS: Tool[] = [
  {
    slug: "json-formatter",
    title: "JSON Formatter",
    description:
      "Validate, format, and minify JSON with syntax highlighting and error detection.",
    color: "#6c63ff",
    icon: "{ }",
  },
  {
    slug: "color-picker",
    title: "Color Picker",
    description:
      "Pick colors, generate palettes, and convert between HEX, RGB, and HSL.",
    color: "#ff6584",
    icon: "🎨",
  },
  {
    slug: "regex-tester",
    title: "Regex Tester",
    description:
      "Write and test regular expressions with live match highlighting.",
    color: "#43e97b",
    icon: ".*",
  },
  {
    slug: "markdown-previewer",
    title: "Markdown Previewer",
    description:
      "Write Markdown on the left, see the rendered output on the right in real time.",
    color: "#38f9d7",
    icon: "MD",
  },
  {
    slug: "base64",
    title: "Base64 Encoder/Decoder",
    description:
      "Encode any text to Base64 or decode Base64 strings back to plain text.",
    color: "#f7971e",
    icon: "64",
  },
  {
    slug: "word-counter",
    title: "Word Counter",
    description:
      "Count words, characters, sentences, and paragraphs in any text instantly.",
    color: "#a18cd1",
    icon: "Aa",
  },
  {
    slug: "cv-builder",
    title: "CV Builder",
    description:
      "Build an ATS-optimized, recruiter-winning CV with impact-driven bullets and PDF export.",
    color: "#ff6b6b",
    icon: "CV",
  },
];
