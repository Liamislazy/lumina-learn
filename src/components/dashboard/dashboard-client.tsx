"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Clock,
  Crown,
  KeyRound,
  Layers,
  Loader2,
  Network,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
} from "lucide-react";
import type { LearningLevel, TopicWithProgress } from "@/types/learning";
import { getAccent } from "@/lib/accent";
import { getAiRequestHeaders, useStoredGeminiKey } from "@/lib/client-key";
import { IMLCO_TOPIC_TITLE } from "@/lib/imlco-syllabus";
import { CARO_KANN_TOPIC_TITLE } from "@/lib/caro-kann-course";
import { QUEENS_GAMBIT_TOPIC_TITLE } from "@/lib/queens-gambit-course";
import { RUBIK_TOPIC_TITLE } from "@/lib/rubik-course";

const TOPIC_SUGGESTIONS = [
  "Distributed Systems",
  "Music Theory & Harmony",
  "Bayesian Statistics",
  "Conversational Japanese",
  "Personal Finance & Investing",
  "Cognitive Psychology",
];

const LEVEL_OPTIONS: Array<{ value: LearningLevel; label: string; desc: string }> = [
  { value: "beginner", label: "Beginner", desc: "Start from zero" },
  { value: "intermediate", label: "Intermediate", desc: "Know the basics" },
  { value: "advanced", label: "Advanced", desc: "Deep nuance" },
];

interface DashboardClientProps {
  displayName: string | null;
  initialTopics: TopicWithProgress[];
  initialTopicQuery?: string;
  hasServerKey: boolean;
  neuronCount?: number;
  synapseCount?: number;
  dueReviewCount?: number;
}

export function DashboardClient({
  displayName,
  initialTopics,
  initialTopicQuery = "",
  hasServerKey,
  neuronCount = 0,
  synapseCount = 0,
  dueReviewCount = 0,
}: DashboardClientProps) {
  const router = useRouter();
  const [topics, setTopics] = useState<TopicWithProgress[]>(initialTopics);
  const [topicInput, setTopicInput] = useState(initialTopicQuery);
  const [goalInput, setGoalInput] = useState("");
  const [level, setLevel] = useState<LearningLevel>("beginner");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storedLocalKey = useStoredGeminiKey();
  const [missingKeyOverride, setMissingKeyOverride] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [enrollingImlco, setEnrollingImlco] = useState(false);
  const [enrollingChess, setEnrollingChess] = useState(false);
  const [enrollingQueensGambit, setEnrollingQueensGambit] = useState(false);
  const [enrollingRubik, setEnrollingRubik] = useState(false);

  const hasImlcoCourse = topics.some((t) => t.title === IMLCO_TOPIC_TITLE);
  const hasCaroKannCourse = topics.some((t) => t.title === CARO_KANN_TOPIC_TITLE);
  const hasQueensGambitCourse = topics.some(
    (t) => t.title === QUEENS_GAMBIT_TOPIC_TITLE
  );
  const hasRubikCourse = topics.some((t) => t.title === RUBIK_TOPIC_TITLE);

  async function handleEnrollRubik() {
    if (enrollingRubik) return;
    setError(null);
    setEnrollingRubik(true);
    try {
      const res = await fetch("/api/courses/rubik/seed", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.topicId) {
        setError(data?.error ?? "Could not add the 3x3 Rubik's Cube course.");
        setEnrollingRubik(false);
        return;
      }
      router.push(`/topics/${data.topicId}`);
      router.refresh();
    } catch {
      setError("Network error while adding the 3x3 Rubik's Cube course.");
      setEnrollingRubik(false);
    }
  }

  async function handleEnrollQueensGambit() {
    if (enrollingQueensGambit) return;
    setError(null);
    setEnrollingQueensGambit(true);
    try {
      const res = await fetch("/api/courses/queens-gambit/seed", {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.topicId) {
        setError(data?.error ?? "Could not add the Queen's Gambit course.");
        setEnrollingQueensGambit(false);
        return;
      }
      router.push(`/topics/${data.topicId}`);
      router.refresh();
    } catch {
      setError("Network error while adding the Queen's Gambit course.");
      setEnrollingQueensGambit(false);
    }
  }

  async function handleEnrollCaroKann() {
    if (enrollingChess) return;
    setError(null);
    setEnrollingChess(true);
    try {
      const res = await fetch("/api/courses/caro-kann/seed", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.topicId) {
        setError(data?.error ?? "Could not add the Caro-Kann chess course.");
        setEnrollingChess(false);
        return;
      }
      router.push(`/topics/${data.topicId}`);
      router.refresh();
    } catch {
      setError("Network error while adding the Caro-Kann chess course.");
      setEnrollingChess(false);
    }
  }

  async function handleEnrollImlco() {
    if (enrollingImlco) return;
    setError(null);
    setEnrollingImlco(true);
    try {
      const res = await fetch("/api/imlco/seed", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.topicId) {
        setError(data?.error ?? "Could not add the IMLC 2026 course.");
        setEnrollingImlco(false);
        return;
      }
      router.push(`/topics/${data.topicId}`);
      router.refresh();
    } catch {
      setError("Network error while adding the IMLC 2026 course.");
      setEnrollingImlco(false);
    }
  }

  const needsApiKey = (!hasServerKey && !storedLocalKey) || missingKeyOverride;

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = topicInput.trim();
    if (!trimmed) {
      setError("Enter a topic you want to learn.");
      return;
    }

    setError(null);
    setGenerating(true);

    try {
      const res = await fetch("/api/roadmaps/generate", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          topic: trimmed,
          goal: goalInput.trim(),
          level,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.code === "MISSING_API_KEY") {
          setMissingKeyOverride(true);
        }
        setError(data?.error ?? "Could not generate your roadmap.");
        setGenerating(false);
        return;
      }

      if (data?.topicId) {
        router.push(`/topics/${data.topicId}`);
        router.refresh();
      } else {
        setError("Roadmap created, but no topic ID was returned.");
        setGenerating(false);
      }
    } catch {
      setError("Network error while generating your roadmap. Please try again.");
      setGenerating(false);
    }
  }

  async function handleDelete(topicId: string) {
    setDeletingId(topicId);
    try {
      const res = await fetch(`/api/topics/${topicId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error ?? "Failed to delete learning path.");
        return;
      }
      setTopics((prev) => prev.filter((t) => t.id !== topicId));
      setConfirmDeleteId(null);
    } catch {
      setError("Network error while deleting topic.");
    } finally {
      setDeletingId(null);
    }
  }

  const completedLessonsTotal = topics.reduce(
    (sum, t) => sum + t.completed_lessons,
    0
  );
  const completedPathsTotal = topics.filter((t) => t.status === "completed").length;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Greeting */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
            {displayName ? `Welcome back, ${displayName}` : "Your Learning Studio"}
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Design a new learning path or jump back into an active roadmap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#52525B]">
          <Link
            href="/quest"
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50/80 px-3 py-1 text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
          >
            <Swords className="h-3.5 w-3.5" />
            <span>Study Quest</span>
          </Link>

          <Link
            href="/graph"
            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100"
          >
            <Network className="h-3.5 w-3.5" />
            <span>
              Knowledge Net: <strong>{neuronCount}</strong> neurons ·{" "}
              <strong>{synapseCount}</strong> synapses
            </span>
          </Link>

          <Link
            href="/review"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 transition ${
              dueReviewCount > 0
                ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>
              {dueReviewCount > 0
                ? `${dueReviewCount} due for review`
                : "Review caught up"}
            </span>
          </Link>

          {topics.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3 py-1">
              <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
              {completedLessonsTotal} lessons mastered
            </span>
          )}
          {completedPathsTotal > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {completedPathsTotal} completed
            </span>
          )}
        </div>
      </div>

      {/* API Key notice */}
      {needsApiKey && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Connect your Gemini API key to generate roadmaps &amp; lessons
              </p>
              <p className="mt-0.5 text-xs text-amber-800">
                Set <code className="rounded bg-amber-100 px-1 py-0.5">GEMINI_API_KEY</code> in{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5">.env.local</code>, or add a
                browser-local key in Settings.
              </p>
            </div>
          </div>
          <Link
            href="/settings"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-950"
          >
            Open Settings
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Generator Card */}
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <h2 className="font-serif text-xl font-semibold text-[#18181B]">
            Start Learning Anything
          </h2>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="topic"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#52525B]"
              >
                Topic or Skill
              </label>
              <input
                id="topic"
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                disabled={generating}
                placeholder="e.g., Quantum Computing, Jazz Improvisation, Rust..."
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#18181B] placeholder:text-zinc-400 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="goal"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#52525B]"
              >
                Your Goal <span className="font-normal normal-case text-zinc-400">(optional)</span>
              </label>
              <input
                id="goal"
                type="text"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                disabled={generating}
                placeholder="e.g., Build a real project, pass an interview, understand papers"
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#18181B] placeholder:text-zinc-400 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-400">Ideas:</span>
            {TOPIC_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={generating}
                onClick={() => setTopicInput(suggestion)}
                className="rounded-full border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#52525B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-4 border-t border-[#E4E4E7] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                Level
              </span>
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={generating}
                  onClick={() => setLevel(opt.value)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    level === opt.value
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                      : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300 hover:text-[#18181B]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={generating || !topicInput.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Crafting your roadmap...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Learning Path</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p>{error}</p>
            </div>
          )}
        </form>
      </section>

      {/* Learning Paths Grid */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-[#18181B]">
            Your Learning Paths
          </h2>
          <span className="text-xs font-medium text-zinc-500">
            {topics.length} {topics.length === 1 ? "path" : "paths"}
          </span>
        </div>

        {topics.length === 0 ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#18181B]">
                No custom roadmaps yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#52525B]">
                Pick any subject above and Lumina will build a tailored curriculum,
                or add the curated competition course below.
              </p>
            </div>

            {!hasImlcoCourse && (
              <article className="overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-white via-white to-amber-50/50 shadow-xs">
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-500" />
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      <Trophy className="h-3 w-3" />
                      <span>Curated Course · 0 AI tokens</span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#18181B]">
                      {IMLCO_TOPIC_TITLE}
                    </h3>
                    <p className="mt-1 text-sm text-[#52525B]">
                      6 modules · 32 lessons · 12 offline problems · 20-Q Final Sprint · 3 Visual ML Labs
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={enrollingImlco}
                    onClick={handleEnrollImlco}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {enrollingImlco ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>{enrollingImlco ? "Adding Course..." : "Add Course to Library"}</span>
                  </button>
                </div>
              </article>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => {
              const accent = getAccent(topic.accent_color);
              const isImlco = topic.title === IMLCO_TOPIC_TITLE;
              const isCaroKann = topic.title === CARO_KANN_TOPIC_TITLE;
              const isQueensGambit = topic.title === QUEENS_GAMBIT_TOPIC_TITLE;
              const isRubik = topic.title === RUBIK_TOPIC_TITLE;
              const pct =
                topic.total_lessons > 0
                  ? Math.round((topic.completed_lessons / topic.total_lessons) * 100)
                  : 0;
              const continueHref = topic.next_lesson_id
                ? `/topics/${topic.id}?lesson=${topic.next_lesson_id}`
                : `/topics/${topic.id}`;

              return (
                <article
                  key={topic.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-xs transition hover:border-zinc-300 hover:shadow-md"
                >
                  <div className={`h-1.5 w-full ${accent.bar}`} />

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${accent.badge}`}
                        >
                          {topic.level}
                        </span>
                        {isImlco && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            <Trophy className="h-2.5 w-2.5" />
                            Official Course
                          </span>
                        )}
                        {isCaroKann && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                            <Crown className="h-2.5 w-2.5" />
                            Interactive Course
                          </span>
                        )}
                        {isQueensGambit && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            <Crown className="h-2.5 w-2.5" />
                            Interactive Course
                          </span>
                        )}
                        {isRubik && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                            <Box className="h-2.5 w-2.5" />
                            3D Cube Course
                          </span>
                        )}
                      </div>

                      {confirmDeleteId === topic.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === topic.id}
                            onClick={() => handleDelete(topic.id)}
                            className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                          >
                            {deletingId === topic.id ? "..." : "Delete"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-[#E4E4E7] px-2 py-1 text-[11px] font-medium text-[#52525B] hover:bg-zinc-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(topic.id)}
                          aria-label={`Delete ${topic.title}`}
                          className="rounded-lg p-1.5 text-zinc-400 opacity-70 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <Link href={continueHref} className="mt-3 block">
                      <h3 className="font-serif text-xl font-semibold leading-snug text-[#18181B] transition group-hover:text-indigo-700">
                        {topic.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#52525B]">
                        {topic.summary || topic.goal}
                      </p>
                    </Link>

                    <div className="mt-auto pt-5">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-[#52525B]">
                          {topic.completed_lessons} / {topic.total_lessons} lessons
                        </span>
                        <span className="font-semibold text-[#18181B]">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        {isImlco ? (
                          <Link
                            href={`/topics/${topic.id}?view=lab`}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100"
                          >
                            <Trophy className="h-3 w-3" />
                            <span>Competition Lab</span>
                          </Link>
                        ) : isCaroKann || isQueensGambit ? (
                          <Link
                            href={`/topics/${topic.id}?view=lab`}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              isQueensGambit
                                ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            }`}
                          >
                            <Crown className="h-3 w-3" />
                            <span>Interactive Board</span>
                          </Link>
                        ) : isRubik ? (
                          <Link
                            href={`/topics/${topic.id}?view=lab`}
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800 transition hover:bg-sky-100"
                          >
                            <Box className="h-3 w-3" />
                            <span>Cube Lab &amp; Timer</span>
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                            <Clock className="h-3.5 w-3.5" />
                            ~{Number(topic.estimated_hours).toFixed(1).replace(/\.0$/, "")}h
                          </span>
                        )}

                        <Link
                          href={continueHref}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                        >
                          {topic.status === "completed"
                            ? "Review Path"
                            : topic.completed_lessons > 0
                            ? "Continue"
                            : "Start Learning"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {!hasImlcoCourse && (
              <article className="flex flex-col overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-white via-white to-amber-50/60 shadow-xs transition hover:border-amber-300 hover:shadow-md">
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-500" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      <Trophy className="h-3 w-3" />
                      Curated Course
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700">
                      0 AI tokens
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-[#18181B]">
                    {IMLCO_TOPIC_TITLE}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52525B]">
                    6 modules · 32 lessons · Problem Trainer · 20-Q Final Sprint · 3 Visual ML Labs
                  </p>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      disabled={enrollingImlco}
                      onClick={handleEnrollImlco}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {enrollingImlco ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {enrollingImlco ? "Adding Course..." : "Add Course to Library"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            )}

            {!hasCaroKannCourse && (
              <article className="flex flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-white via-white to-emerald-50/60 shadow-xs transition hover:border-emerald-300 hover:shadow-md">
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-teal-400" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      <Crown className="h-3 w-3" />
                      Curated Chess Course
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700">
                      0 API tokens
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-[#18181B]">
                    {CARO_KANN_TOPIC_TITLE}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52525B]">
                    5 modules · 15 full pre-written lessons · 45 quiz Qs · 8 interactive board lines
                  </p>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      disabled={enrollingChess}
                      onClick={handleEnrollCaroKann}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {enrollingChess ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Crown className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {enrollingChess ? "Adding Course..." : "Add Course to Library"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            )}

            {!hasQueensGambitCourse && (
              <article className="flex flex-col overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-white via-white to-amber-50/60 shadow-xs transition hover:border-amber-300 hover:shadow-md">
                <div className="h-1.5 w-full bg-gradient-to-r from-amber-700 via-amber-500 to-yellow-400" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      <Crown className="h-3 w-3" />
                      Curated Chess Course
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700">
                      0 API tokens
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-[#18181B]">
                    {QUEENS_GAMBIT_TOPIC_TITLE}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52525B]">
                    5 modules · 15 full pre-written lessons · 45 quiz Qs · 8 White drill lines + Caro-Kann bridges
                  </p>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      disabled={enrollingQueensGambit}
                      onClick={handleEnrollQueensGambit}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-800 disabled:opacity-60"
                    >
                      {enrollingQueensGambit ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Crown className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {enrollingQueensGambit
                          ? "Adding Course..."
                          : "Add Course to Library"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            )}

            {!hasRubikCourse && (
              <article className="flex flex-col overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-br from-white via-white to-sky-50/60 shadow-xs transition hover:border-sky-300 hover:shadow-md">
                <div className="h-1.5 w-full bg-gradient-to-r from-sky-700 via-sky-500 to-cyan-400" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800">
                      <Box className="h-3 w-3" />
                      Curated Speedcubing Course
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700">
                      0 API tokens
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-[#18181B]">
                    {RUBIK_TOPIC_TITLE}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52525B]">
                    5 modules · 15 lessons · 15 CFOP algs · 3D Isometric Cube Lab &amp; WCA Sub-60 Timer
                  </p>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      disabled={enrollingRubik}
                      onClick={handleEnrollRubik}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-800 disabled:opacity-60"
                    >
                      {enrollingRubik ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Box className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {enrollingRubik
                          ? "Adding Course..."
                          : "Add Course to Library"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
