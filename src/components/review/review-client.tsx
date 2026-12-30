"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Eye,
  Lightbulb,
  Loader2,
  Network,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  EDGE_RELATION_META,
  KNOWLEDGE_CATEGORY_LABELS,
  type ReviewCardView,
} from "@/types/learning";
import {
  RATING_META,
  previewReviewIntervals,
  type ReviewRating,
} from "@/lib/fsrs";

interface ReviewClientProps {
  initialCards: ReviewCardView[];
  totalNodes: number;
  initialAvgStabilityDays: number;
}

const RATINGS: ReviewRating[] = [1, 2, 3, 4];

const TONE_CLASS: Record<"rose" | "amber" | "emerald" | "sky", string> = {
  rose: "border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100",
  amber: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
  sky: "border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100",
};

export function ReviewClient({
  initialCards,
  totalNodes,
  initialAvgStabilityDays,
}: ReviewClientProps) {
  const [queue, setQueue] = useState<ReviewCardView[]>(initialCards);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const current = queue[0] ?? null;
  const sessionTotal = reviewedCount + queue.length;
  const progressPct =
    sessionTotal > 0 ? Math.round((reviewedCount / sessionTotal) * 100) : 100;

  const intervals = useMemo(() => {
    if (!current) return null;
    return previewReviewIntervals({
      stability_days: current.stability_days,
      difficulty: current.difficulty,
      mastery: current.mastery,
      review_count: current.review_count,
      last_reviewed_at: current.last_reviewed_at,
      next_review_at: current.next_review_at,
    });
  }, [current]);

  const handleRate = useCallback(
    async (rating: ReviewRating) => {
      if (!current || submitting) return;
      setSubmitting(true);
      setError(null);

      try {
        const res = await fetch("/api/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nodeId: current.id, rating }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data?.error ?? "Could not save review.");
          return;
        }

        setLastFeedback(
          `"${current.label}" scheduled in ${data.intervalLabel ?? "soon"}.`
        );
        setReviewedCount((prev) => prev + 1);
        setRevealed(false);
        setShowHint(false);

        if (rating === 1) {
          // Put forgotten cards back at the end of this session for reinforcement
          setQueue((prev) => [
            ...prev.slice(1),
            {
              ...current,
              stability_days: Number(data.node?.stability_days ?? 0.25),
              difficulty: Number(data.node?.difficulty ?? current.difficulty),
              mastery: Number(data.node?.mastery ?? 0.2),
              review_count: current.review_count + 1,
            },
          ]);
        } else {
          setQueue((prev) => prev.slice(1));
        }
      } catch {
        setError("Network error while saving your recall rating.");
      } finally {
        setSubmitting(false);
      }
    },
    [current, submitting]
  );

  // Desktop keyboard shortcuts: Space to reveal, 1-4 to rate
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!current || submitting) return;

      if (e.code === "Space" && !revealed) {
        e.preventDefault();
        setRevealed(true);
        return;
      }
      if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        void handleRate(Number(e.key) as ReviewRating);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, revealed, submitting, handleRate]);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-20 pt-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#18181B]">
            Active Recall Review
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            FSRS-scheduled memory checks across your Knowledge Net.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-medium text-[#52525B]">
          <Brain className="h-3.5 w-3.5 text-indigo-600" />
          Avg stability: <strong>{initialAvgStabilityDays}d</strong>
        </span>
      </div>

      {/* Progress */}
      {sessionTotal > 0 && (
        <div className="mb-6">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#52525B]">
            <span>
              {reviewedCount} reviewed · {queue.length} due
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {lastFeedback && current && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-medium text-emerald-800">
          {lastFeedback}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Zero / Completed State */}
      {!current ? (
        <div className="rounded-3xl border border-[#E4E4E7] bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            {totalNodes === 0 ? (
              <Network className="h-7 w-7" />
            ) : (
              <CheckCircle2 className="h-7 w-7" />
            )}
          </div>
          <h2 className="mt-5 font-serif text-2xl font-semibold text-[#18181B]">
            {totalNodes === 0
              ? "Your review deck is empty"
              : reviewedCount > 0
              ? "Session complete!"
              : "All caught up for now"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#52525B]">
            {totalNodes === 0
              ? "Generate your first lesson or add concepts to your Knowledge Net—Lumina will automatically schedule spaced recall checks."
              : `Your ${totalNodes} ${
                  totalNodes === 1 ? "neuron is" : "neurons are"
                } holding an average memory stability of ${initialAvgStabilityDays} days. Come back when the next concept is ready to reinforce!`}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/graph"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <Network className="h-4 w-4" />
              Open Knowledge Net
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#18181B] transition hover:bg-zinc-50"
            >
              <span>Back to Library</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#E4E4E7] bg-white shadow-sm">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] bg-[#FAF9F6] px-6 py-3.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                {KNOWLEDGE_CATEGORY_LABELS[current.category]}
              </span>
              {current.topic_title && (
                <span className="font-medium text-[#52525B]">
                  {current.topic_title}
                </span>
              )}
            </div>
            <span className="text-zinc-500">
              {Math.round(current.mastery * 100)}% mastery · {current.review_count}{" "}
              {current.review_count === 1 ? "review" : "reviews"}
            </span>
          </div>

          {/* Front Prompt */}
          <div className="px-6 py-10 text-center sm:px-10">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-600">
              Explain from memory
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#18181B] sm:text-4xl">
              {current.label}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-xs text-[#52525B]">
              Try summarizing the core mechanism, why it matters, and one example
              before revealing the answer.
            </p>

            {/* Analogy Hint */}
            {current.analogies.length > 0 && !revealed && (
              <div className="mx-auto mt-5 max-w-md">
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>
                    {showHint ? "Hide analogy hint" : "Hint from similar knowledge"}
                  </span>
                </button>
                {showHint && (
                  <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3 text-left text-xs text-amber-950">
                    <span className="font-semibold">Think about: </span>
                    {current.analogies[0].targetLabel} (
                    {EDGE_RELATION_META[current.analogies[0].relation]?.label ??
                      "linked"}
                    )
                    {current.analogies[0].bridgeExplanation && (
                      <p className="mt-1 text-[11px] text-amber-900/80">
                        {current.analogies[0].bridgeExplanation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {!revealed ? (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#18181B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800"
                >
                  <Eye className="h-4 w-4" />
                  <span>Reveal Answer</span>
                  <kbd className="ml-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-medium">
                    Space
                  </kbd>
                </button>
              </div>
            ) : (
              <div className="mt-8 space-y-5 text-left">
                <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6] p-5">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-600">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Core Mental Model</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#27272A]">
                    {current.summary ||
                      "No summary saved yet—open this neuron in Knowledge Net to add your own concise mental model."}
                  </p>
                </div>

                {current.analogies.length > 0 && (
                  <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                      <Zap className="h-3.5 w-3.5" />
                      <span>Linked Knowledge</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-amber-950">
                      {current.analogies.map((a, idx) => (
                        <li key={`${a.targetLabel}-${idx}`}>
                          <strong>{a.targetLabel}</strong>{" "}
                          <span className="text-amber-700">
                            ({EDGE_RELATION_META[a.relation]?.label ?? a.relation})
                          </span>
                          {a.bridgeExplanation ? ` — ${a.bridgeExplanation}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Rating Buttons */}
                <div className="pt-2">
                  <p className="mb-2.5 text-center text-xs font-medium text-[#52525B]">
                    How effortlessly did you recall it?
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {RATINGS.map((r) => {
                      const meta = RATING_META[r];
                      return (
                        <button
                          key={r}
                          type="button"
                          disabled={submitting}
                          onClick={() => void handleRate(r)}
                          className={`flex flex-col items-center rounded-xl border px-3 py-3 transition disabled:opacity-50 ${TONE_CLASS[meta.tone]}`}
                        >
                          <span className="text-sm font-semibold">{meta.label}</span>
                          <span className="mt-0.5 text-[11px] opacity-80">
                            {submitting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              intervals?.[r]
                            )}
                          </span>
                          <span className="mt-1 rounded bg-black/5 px-1.5 py-0.5 text-[9px] font-semibold">
                            Key {meta.key}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
