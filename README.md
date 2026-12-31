# Lumina — Learn Anything, Deeply

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_17_RLS-3FCF8E?logo=supabase&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini_API-Interactions-4285F4?logo=google&logoColor=white)

A personal, single-owner web platform for learning **any subject deeply** — combining custom AI roadmaps, a 3-pane Learning Studio, a force-directed **Neural Knowledge Net**, **FSRS spaced repetition**, **Feynman Explain-It-Back**, **inline Bonus Tasks & Theory Benchmarks**, and a streaming Gemini AI tutor.

---

## Core Platform Showcase

### Neural Knowledge Net (`/graph`)
Force-directed concept graph linking ideas across every subject you study with typed synapses (`Works Like`, `Builds On`, `Applied In`, `Contrasts With`, `Connects To`), cross-topic transfer bridges, fastest learning paths, unbridged islands, and memory-decay halos.

![Neural Knowledge Net](./docs/screenshots/knowledge-net.png)

### 3-Pane Learning Studio & Inline Bonus Tasks (`/topics/[topicId]`)
Every lesson pairs structured Markdown + KaTeX explanations, study notes, Feynman Explain-It-Back, and a streaming AI tutor with an optional **Bonus Task** card right below the lesson — either a concrete **Solve / Build** deliverable or an inline 5-question **Theory Check** tracking **Baseline → Latest** score gains and sparklines.

![Inline Bonus Tasks inside Learning Studio](./docs/screenshots/bonus-tasks.png)

---

## Core Platform Features

- **Custom Learning Roadmaps (`/dashboard`)** — Turn any topic or goal into a structured multi-module roadmap tailored to your level and preferred learning style.
- **3-Pane Learning Studio (`/topics/[topicId]`)** — Collapsible syllabus roadmap, Markdown + KaTeX lessons, worked examples & Quick Checks, **Neural Bridges**, **Feynman Check** (with optional voice dictation), auto-saved **My Study Notes**, and a streaming AI tutor (`Explain`, `Socratic`, `ELI5`, `Quiz Me`).
- **Neural Knowledge Net (`/graph`) & FSRS Spaced Repetition (`/review`)**
  - Interactive concept graph with **Auto-Connect Synapses**, **Synthesize Bridge (AI)** transfer guides, **Distill Notes**, **Fastest Learning Path** highlighting, and **Unbridged Islands**.
  - FSRS-inspired active-recall review deck with live interval previews, analogy hints from your Knowledge Net, and keyboard shortcuts (`Space` reveal, `1–4` rate).
- **Inline Bonus Tasks & Theory Checks (Inside Every Course & Lesson)**
  - Right below each lesson's notes sits an optional **Bonus Task** — a concrete mini-project, practice problem, or drill with checkable deliverables, solution notes, and artifact links.
  - Switch inline to **Theory Check** (or open a course's **Bonus Tasks** tab) for repeatable 5-question diagnostics showing **Baseline → Latest score deltas**, inline SVG sparklines, weak concepts, and light Knowledge Net reinforcement.
  - Optional explicit **"Draft with AI"** / **"Generate Fresh Test (AI)"** buttons only run when clicked.
- **Extensible Course Architecture** — Supports both AI-generated topics and zero-token pre-authored courses with optional interactive domain labs mounted directly inside the course header bar.
- **Private Single-Owner Security** — All Supabase Postgres tables are locked down with RLS enforced via `private.verify_owner_secret()`, comparing the SHA-256 hash of a server-only `x-lumina-secret` header (`LUMINA_OWNER_SECRET`) against `private.app_secret`.

---

## Example Courses (Personal Learning Tracks)

To demonstrate how Lumina adapts to theory-heavy STEM, strategic decision-making, and procedural skills, the repo includes a few **example courses** I'm currently studying — not hardcoded platform features. You can use Lumina for any subject you want.

<details>
<summary><strong>Example 1: Machine Learning Competition Prep (IMLC 2026)</strong></summary>

Theory-heavy STEM track with interactive simulations (Gradient Descent & Overfitting, Scaled Dot-Product Attention & Softmax Saturation, Class Imbalance & Confusion Matrix), faded derivations, and timed practice.

![Example IMLC Scaled Attention Lab](./docs/screenshots/imlco-ml-lab.png)
</details>

<details>
<summary><strong>Example 2: Chess Openings (Caro-Kann &amp; Queen's Gambit)</strong></summary>

Strategic study track with Staunton SVG boards, move-by-move line explorers, opening drills, and cross-course Knowledge Net bridges linking reversed pawn structures.

![Example Chess Opening Lab](./docs/screenshots/chess-opening-lab.png)
</details>

<details>
<summary><strong>Example 3: 3×3 Rubik's Cube (Sub-60 CFOP)</strong></summary>

Procedural skill track featuring a mathematically verified 3×3 permutation engine, Isometric 3D SVG cube, Top-Layer OLL/PLL Collar Ring, 15 CFOP algorithms trainer, Free Sandbox, and WCA Sub-60 timer.

![Example 3x3 Rubik's Cube Lab](./docs/screenshots/rubik-cube-lab.png)
</details>

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4 (`Newsreader` + `Plus Jakarta Sans`)
- **Database:** Supabase (Postgres 17 + RLS + `private.verify_owner_secret()`)
- **AI:** Google Gemini API (`@google/genai` Interactions API)
- **Visualizations:** HTML5 2D Canvas, inline SVGs & sparklines, and KaTeX math rendering

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and fill in your credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   GEMINI_API_KEY=your_gemini_api_key
   LUMINA_OWNER_SECRET=your_random_32_byte_hex_secret
   ```
   *(You can also configure a Gemini API key override in `/settings`, stored only in browser `localStorage`.)*
3. Apply the SQL migrations in `supabase/migrations/` in order:
   - `0001_initial_schema.sql`
   - `0002_knowledge_graph.sql`
   - `0003_personal_single_owner.sql`
   - `0004_learning_loop_upgrades.sql`
   - `0005_imlco_prep.sql`
   - `0007_workbench_proof.sql`

   Then store the SHA-256 hash of `LUMINA_OWNER_SECRET` in `private.app_secret`.
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
