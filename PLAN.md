# Portfolio Web App — Project Plan

## Tech Stack

| Layer             | Choice                              | Reason                                                |
| ----------------- | ----------------------------------- | ----------------------------------------------------- |
| Framework         | Next.js 14 (App Router, TypeScript) | RSC, file-based routing, API routes in one project    |
| Styling           | Tailwind CSS + shadcn/ui            | Utility-first, accessible components in your codebase |
| Animations        | Framer Motion                       | Smooth scroll/entry animations, page transitions      |
| Blog content      | MDX via contentlayer2               | Content in-repo, no CMS dependency                    |
| Email             | Resend API via `/api/contact` route | Server-side, no key exposure to client                |
| Games/Tools state | Zustand                             | Lightweight, no Redux overhead                        |
| Analytics         | Vercel Analytics                    | Zero config, free tier                                |
| Code quality      | ESLint + Prettier                   | Standard setup                                        |
| Deployment        | Vercel                              | CI/CD on push to main                                 |

---

## Sections

1. **Hero / About Me** — animated headline, particle/canvas background, social links
2. **Skills** — animated tech cards or radar chart
3. **Projects** — filterable card grid, tags, live/demo links
4. **Experience / Resume** — vertical timeline + downloadable PDF
5. **Blog** — MDX posts, reading time, ToC, syntax highlighting (Shiki)
6. **Contact** — form with Zod validation + serverless email (Resend)
7. **Web Tools Hub** (`/tools`) — JSON Formatter, Color Picker, Regex Tester, Markdown Previewer, Base64, Word Counter
8. **Mini Games Hub** (`/games`) — Snake, Minesweeper, Memory Card, Wordle clone

---

## Folder Structure

```
/app
  /blog/[slug]/page.tsx
  /tools/[slug]/page.tsx
  /games/[slug]/page.tsx
  /api/contact/route.ts
/components
  /sections/   ← Hero, About, Skills, Projects, Experience, Contact
  /tools/      ← JsonFormatter, ColorPicker, RegexTester…
  /games/      ← Snake, Minesweeper, MemoryCard, Wordle
  /ui/         ← shadcn + custom primitives
/content/blog/ ← .mdx files
/lib/          ← resend.ts, utils.ts
```

---

## Phases

### Phase 0 — Design System ✅

- [x] Define color palette (colorful/creative), typography, spacing scale
- [x] Plan component library (shadcn/ui base + custom)
- [x] Design tokens established in Tailwind config + CSS variables

### Phase 1 — Project Foundation ✅

- [x] Init Next.js 14 + TypeScript, Tailwind CSS, shadcn/ui, ESLint, Prettier
- [x] GitHub repo + Vercel project connected (auto-deploy on push to main)
- [x] Global layout: Navbar (smooth scroll, mobile menu), Footer
- [x] **Review checkpoint**

### Phase 2 — Core Portfolio Sections ✅

- [x] Hero + About Me — animated headline, particle bg, CTA, social links
- [x] Skills — animated skill bars with category tabs + tech badge cloud
- [x] Projects — filterable card grid with tags and demo links
- [x] Experience — alternating vertical timeline + resume PDF download link
- [x] **Review checkpoint**

### Phase 3 — Blog ✅

- [x] gray-matter + next-mdx-remote + reading-time pipeline
- [x] `/blog` index page (card list, tag filter, search)
- [x] `/blog/[slug]` post page (reading time, Shiki syntax highlighting, GFM tables)
- [x] 3 sample MDX posts created
- [x] **Review checkpoint**

### Phase 4 — Contact Form ✅

- [x] Form UI with react-hook-form + Zod validation
- [x] `/api/contact` serverless route via Resend SDK
- [x] Honeypot field for spam protection
- [x] `.env.local.example` template
- [x] **Review checkpoint**

### Phase 4 — Contact Form

- [ ] Form UI with react-hook-form + Zod validation
- [ ] `/api/contact` serverless route via Resend SDK
- [ ] Honeypot field for spam protection
- [ ] **Review checkpoint**

### Phase 5 — Web Tools Hub ✅

- [x] `/tools` index page
- [x] JSON Formatter / Validator
- [x] Color Picker + Palette + Harmony Generator
- [x] Regex Tester with live match highlighting
- [x] Markdown Previewer (split-pane, live render)
- [x] Base64 Encoder / Decoder
- [x] Character & Word Counter
- [x] **Review checkpoint**

### Phase 6 — Mini Games Hub

- [ ] `/games` index page
- [ ] Snake (canvas + requestAnimationFrame)
- [ ] Minesweeper
- [ ] Memory Card game
- [ ] Wordle clone
- [ ] **Review checkpoint**

### Phase 7 — Polish & Optimization

- [ ] Dark/Light mode toggle (next-themes)
- [ ] SEO: generateMetadata per page + Open Graph images (next/og)
- [ ] Responsive QA (mobile, tablet, desktop)
- [ ] Accessibility audit (ARIA, keyboard nav, focus states)
- [ ] Performance: next/image, lazy loading, bundle analysis
- [ ] **Review checkpoint**

### Phase 8 — Deployment & Launch

- [ ] Production deploy on Vercel
- [ ] Custom domain setup
- [ ] Vercel Analytics + Speed Insights enabled
- [ ] Post-launch smoke test (all sections, tools, games, contact form)
- [ ] **Review checkpoint — Live!**

---

## Key Decisions

- **App Router** over Pages Router — modern, supports React Server Components
- **MDX in-repo** — no external CMS needed for v1
- **Resend** over EmailJS — keeps API key server-side only
- **shadcn/ui** — components live in your codebase, fully customizable

## Out of Scope (v1)

- CMS (Contentful, Sanity)
- Database / comments system
- Authentication
- Internationalization (i18n)
