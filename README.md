# Raisul — Portfolio

Personal portfolio site built with **Next.js 16**, **Tailwind CSS v4**, and **TypeScript**. Features a blog, developer tools hub, and mini games — all statically generated and deployed on Vercel.

## Features

- **Portfolio** — Hero, About, Skills, Projects, Experience, and Contact sections
- **Blog** — MDX-powered articles with search, tag filtering, syntax highlighting
- **Tools** — 6 browser-based developer utilities (JSON formatter, Regex tester, Color picker, Markdown previewer, Base64 encoder, Word counter)
- **Games** — 4 playable mini games (Snake, Minesweeper, Memory, Wordle clone)
- **Contact form** — API route with Zod validation and Resend email delivery
- **Dark/light mode** — System-aware with manual toggle via `next-themes`
- **SEO** — Open Graph tags, `sitemap.xml`, `robots.txt`, `generateMetadata` on all pages

## Tech Stack

| Layer      | Choice                                              |
| ---------- | --------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack)                  |
| Styling    | Tailwind CSS v4 (CSS-first config)                  |
| Language   | TypeScript                                          |
| Blog       | `next-mdx-remote` v6, gray-matter, rehype-highlight |
| Contact    | Resend SDK, react-hook-form, Zod                    |
| Fonts      | @fontsource-variable (self-hosted)                  |
| Deployment | Vercel                                              |

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill in environment variables
cp .env.local.example .env.local

# 3. Start the dev server (http://localhost:3000)
npm run dev
```

## Environment Variables

| Variable               | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Production URL used for sitemap & OG tags      |
| `RESEND_API_KEY`       | Resend API key for sending contact form emails |
| `CONTACT_EMAIL`        | Destination address for contact form messages  |

See `.env.local.example` for the template.

## Adding Blog Posts

Create a new `.mdx` file in `src/content/blog/` with frontmatter:

```mdx
---
title: "My Post Title"
date: "2026-04-02"
description: "A short summary."
tags: ["nextjs", "react"]
---

Your content here...
```

The post will be automatically picked up and statically generated.

## Project Structure

```
src/
├── app/                  # Next.js App Router pages
│   ├── blog/             # Blog index + [slug]
│   ├── tools/            # Tools index + [slug]
│   ├── games/            # Games index + [slug]
│   └── api/contact/      # Contact form API route
├── components/
│   ├── layout/           # Navbar, Footer
│   ├── sections/         # Home page sections
│   ├── blog/             # Blog client page
│   ├── tools/            # Tool components
│   └── games/            # Game components
├── content/blog/         # MDX blog posts
├── hooks/                # useInView (scroll animations)
├── lib/                  # blog.ts, tools.ts, games.ts, utils.ts
└── providers/            # ThemeProvider
```

## Deployment

Push to GitHub and connect the repo on [Vercel](https://vercel.com). Set the three environment variables in the Vercel project settings, then deploy.
