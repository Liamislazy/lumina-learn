# Lumina — Personal AI Learning Studio

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_17_RLS-3FCF8E?logo=supabase&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini_API-Interactions-4285F4?logo=google&logoColor=white)

A personal, single-owner web app to learn any subject deeply using a **Neural Knowledge Net**, **FSRS spaced repetition**, **Feynman Explain-It-Back**, a **60 FPS RPG focus arena**, and **custom interactive labs** (ML, Chess, and 3×3 Rubik's Cube) — paired with a streaming Gemini AI tutor.

---

## Showcase

### Neural Knowledge Net (`/graph`)
Force-directed concept graph with typed synapses (`Works Like`, `Builds On`, `Applied In`, `Contrasts With`, `Connects To`), cross-course transfer bridges, fastest learning paths, unbridged islands, and memory-decay halos.

![Neural Knowledge Net](./docs/screenshots/knowledge-net.png)

### Study Quest: Focus Arena (`/quest`)
Gamified 60 FPS HTML5 Canvas RPG study sessions with procedural Web Audio soundscapes, boss battles, Feynman spells, distraction banishing, relics, and persistent XP/Gold.

![Study Quest Focus Arena](./docs/screenshots/study-quest-arena.png)

### Interactive Chess Opening Labs (Caro-Kann & Queen's Gambit)
Chess.com-style green boards with custom Staunton SVG pieces, move-by-move line explorers, play-both-sides opening drills, and cross-course transfer bridges linking strategic pawn structures.

![Chess Queen's Gambit Opening Lab](./docs/screenshots/chess-opening-lab.png)

### 3×3 Rubik's Cube: Sub-60 CFOP Lab
Mathematically verified 3×3 permutation engine (`U/D/R/L/F/B/M/S/E` + wide moves), Isometric 3D SVG cube, Top-Layer OLL/PLL Collar Ring, 15 CFOP algorithms trainer, Free Sandbox, and WCA Sub-60 timer.

![3x3 Rubik's Cube CFOP Lab](./docs/screenshots/rubik-cube-lab.png)

### IMLC 2026 Visual ML Labs
Interactive machine learning simulations inside the IMLC 2026 prep course — including Gradient Descent & Overfitting, Scaled Dot-Product Attention & Softmax Saturation, and Class Imbalance & Confusion Matrix.

![IMLC 2026 Scaled Attention Lab](./docs/screenshots/imlco-ml-lab.png)

---

## Features & Architecture

- **Neural Knowledge Net (`/graph`) & FSRS Spaced Repetition (`/review`)**
  - Force-directed interactive neuron canvas showing concepts as glowing nodes and typed synapses (`Works Like`, `Builds On`, `Applied In`, `Contrasts With`, `Connects To`).
  - **Auto-Connect Synapses**, **Synthesize Bridge (AI)** transfer guides, **Distill Notes**, **Fastest Learning Path** highlighting, **Unbridged Islands**, inline editing, and memory-decay halos.
  - FSRS-inspired active-recall review deck with live interval previews, analogy hints pulled from your Knowledge Net, and keyboard shortcuts (`Space` reveal, `1–4` rate).
- **3-Pane Learning Studio (`/topics/[topicId]`)**
  - Collapsible roadmap, structured Markdown + KaTeX lessons, worked examples & Quick Checks, **Neural Bridges**, **Feynman Check** (with optional voice dictation), auto-saved **My Study Notes**, and a streaming AI tutor (`Explain`, `Socratic`, `ELI5`, `Quiz Me`).
- **Study Quest: Focus Arena (`/quest`)**
  - 60 FPS Canvas RPG battle arena backed by Supabase persistence (`quest_hero`, `quest_sessions`), procedural Web Audio ambience (Rain, Space, Lofi), boss encounters, recall strikes, Feynman Arcane Blast spells, distraction banishing, and collectible relics.
- **Curated Zero-Token Interactive Courses**
  - **IMLC 2026 — International Machine Learning Competition** — 6 pillars, 32 pre-written lessons, 32 neurons, 35 synapses, 3 Visual ML Labs, Derivation Trainer, Timed Final Sprint, and Paper Studio.
  - **Chess: Caro-Kann Defense (`1.e4 c6`) & Queen's Gambit (`1.d4 d5 2.c4`)** — 10 modules, 30 pre-written lessons, 36 neurons, cross-course pawn-structure bridges, Staunton SVG boards, Line Explorer, and interactive Opening Drills.
  - **3×3 Rubik's Cube: Sub-60 CFOP Mastery** — 5 modules, 15 pre-written lessons, 45 quiz questions, 18 neurons, 20 synapses, verified permutation engine (`R^4`–`l^4`, `Sexy^6`, `T-Perm^2`, `H-Perm^2`, `Ua^3`, `Sune^6`, plus all 15 algorithm roundtrips), 3D Isometric Cube + Top-Layer Collar Ring, Free Sandbox, and WCA Sub-60 Timer.
- **Private Single-Owner Security**
  - All Supabase Postgres tables are locked down with RLS enforced via `private.verify_owner_secret()`, comparing the SHA-256 hash of a server-only `x-lumina-secret` header (`LUMINA_OWNER_SECRET`) against `private.app_secret`. No login or signup screens needed for personal use.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4 (`Newsreader` + `Plus Jakarta Sans`)
- **Database:** Supabase (Postgres 17 + RLS + `private.verify_owner_secret()`)
- **AI:** Google Gemini API (`@google/genai` Interactions API)
- **Visualizations & Audio:** HTML5 2D Canvas, custom Isometric 3D & Staunton SVGs, KaTeX math rendering, procedural Web Audio API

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
3. Apply all SQL migrations in `supabase/migrations/` in order:
   - `0001_initial_schema.sql`
   - `0002_knowledge_graph.sql`
   - `0003_personal_single_owner.sql`
   - `0004_learning_loop_upgrades.sql`
   - `0005_imlco_prep.sql`
   - `0006_study_quest.sql`

   Then store the SHA-256 hash of `LUMINA_OWNER_SECRET` in `private.app_secret`.
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
