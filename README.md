# Lumina — Personal AI Learning Studio

A private, single-owner web app to learn any topic deeply using structured AI roadmaps, interactive lessons, an interconnected **Neural Knowledge Net**, **FSRS spaced repetition**, **Feynman Explain-It-Back**, and a streaming multi-mode AI tutor.

## Features

- **Custom Learning Roadmaps (`/dashboard`)** — Break any topic into structured modules and bite-sized lessons tailored to your level and learning style.
- **3-Pane Learning Studio (`/topics/[topicId]`)** — Collapsible roadmap, AI-generated Markdown lessons with worked examples & quick checks, **Neural Bridges** to concepts you already know, **Feynman Check** (with optional voice dictation), auto-saved **My Study Notes**, and a streaming AI tutor (`Explain`, `Socratic`, `ELI5`, `Quiz Me`).
- **Neural Knowledge Net (`/graph`)** — Force-directed interactive neuron canvas showing concepts as glowing nodes and typed synapses (`Works Like`, `Builds On`, `Applied In`, `Contrasts With`, `Connects To`). Includes **Auto-Connect Synapses**, **Synthesize Bridge (AI)** transfer guides, **Distill Notes**, **Fastest Learning Path** highlighting, **Unbridged Islands**, inline editing, and memory-decay halos.
- **Active Recall Review (`/review`)** — FSRS-inspired spaced-repetition deck with live interval previews, analogy hints from your Knowledge Net, and keyboard shortcuts (`Space` reveal, `1–4` rate).
- **Private Single-Owner Storage** — All Supabase tables are protected by RLS requiring a server-only `x-lumina-secret` header (`LUMINA_OWNER_SECRET`). No login or signup screens.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4 (`Newsreader` + `Plus Jakarta Sans`)
- **Database:** Supabase (Postgres 17 + RLS + `private.verify_owner_secret()`)
- **AI:** Google Gemini API (`@google/genai` Interactions API with `gemini-helium`)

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
   *(You can also add your Gemini API key directly in `/settings` as a browser-local override.)*
3. Apply the SQL migrations inside `supabase/migrations/` (`0001_initial_schema.sql` through `0004_learning_loop_upgrades.sql`) and store the SHA-256 hash of `LUMINA_OWNER_SECRET` in `private.app_secret`.
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
