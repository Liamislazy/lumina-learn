"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Sparkles, Trophy } from "lucide-react";
import { IMLCO_TOPIC_TITLE } from "@/lib/imlco-syllabus";

export function ImlcoEnrollCard() {
  const router = useRouter();
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEnroll() {
    if (enrolling) return;
    setError(null);
    setEnrolling(true);
    try {
      const res = await fetch("/api/imlco/seed", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.topicId) {
        setError(data?.error ?? "Unable to add the IMLC 2026 course.");
        setEnrolling(false);
        return;
      }
      router.push(`/topics/${data.topicId}?view=lab`);
      router.refresh();
    } catch {
      setError("Network error while adding course.");
      setEnrolling(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-2xl items-center px-4 py-16 sm:px-6">
      <div className="w-full overflow-hidden rounded-3xl border border-[#E4E4E7] bg-white shadow-sm">
        <div className="h-2 w-full bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-500" />
        <div className="p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
            <Trophy className="h-6 w-6" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Curated Competition Course
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#18181B]">
            {IMLCO_TOPIC_TITLE}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#52525B]">
            IMLC Prep now lives inside your <strong>Library</strong> as a complete
            course with 6 modules, 32 lessons, 12 offline problems, a 20-Q Final
            Sprint simulator, and 3 Visual ML Labs.
          </p>

          {error && (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={enrolling}
              onClick={handleEnroll}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {enrolling ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {enrolling
                  ? "Adding Course..."
                  : "Add Course to Library & Open (0 tokens)"}
              </span>
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#52525B] transition hover:border-zinc-300 hover:text-[#18181B]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Library</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
