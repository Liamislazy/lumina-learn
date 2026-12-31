"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Play,
  RotateCcw,
  Save,
  ShieldAlert,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  IMLCO_SPRINT_QUESTIONS,
  IMLCO_SPRINT_WARMUP_IDS,
  gradeSprintAnswer,
  type ImlcoSprintQuestion,
} from "@/lib/imlco-sprint";
import { IMLCO_PILLARS, type ImlcoAttempt } from "@/lib/imlco-syllabus";

interface FinalSprintSimProps {
  onAttemptSaved: (attempt: ImlcoAttempt) => void;
}

type SprintPhase = "briefing" | "active" | "results";
type SprintLength = "full" | "warmup";

interface AnswerRecord {
  questionId: string;
  rawAnswer: string | number | null;
  correct: boolean;
  timedOut: boolean;
  timeSpentSeconds: number;
}

export function FinalSprintSim({ onAttemptSaved }: FinalSprintSimProps) {
  const [phase, setPhase] = useState<SprintPhase>("briefing");
  const [modeLength, setModeLength] = useState<SprintLength>("warmup");
  const [strictLock, setStrictLock] = useState(true);

  const [deck, setDeck] = useState<ImlcoSprintQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [shortInput, setShortInput] = useState("");
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [openReviewId, setOpenReviewId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Use refs inside interval callback so timer expiry never triggers sync setState in useEffect
  const stateRef = useRef({
    deck,
    currentIdx,
    selectedMcq,
    shortInput,
    records,
    secondsLeft,
  });

  useEffect(() => {
    stateRef.current = {
      deck,
      currentIdx,
      selectedMcq,
      shortInput,
      records,
      secondsLeft,
    };
  }, [deck, currentIdx, selectedMcq, shortInput, records, secondsLeft]);

  const advanceQuestion = useCallback((timedOut: boolean) => {
    const snap = stateRef.current;
    const q = snap.deck[snap.currentIdx];
    if (!q) return;

    const rawAnswer =
      q.type === "mcq"
        ? snap.selectedMcq
        : snap.shortInput.trim() || null;
    const correct = gradeSprintAnswer(q, rawAnswer);
    const spent = timedOut
      ? q.timeLimitSeconds
      : Math.max(0, q.timeLimitSeconds - snap.secondsLeft);

    const nextRecords: AnswerRecord[] = [
      ...snap.records,
      {
        questionId: q.id,
        rawAnswer,
        correct,
        timedOut,
        timeSpentSeconds: spent,
      },
    ];
    setRecords(nextRecords);
    setSelectedMcq(null);
    setShortInput("");

    if (snap.currentIdx + 1 >= snap.deck.length) {
      setPhase("results");
    } else {
      const nextIdx = snap.currentIdx + 1;
      setCurrentIdx(nextIdx);
      setSecondsLeft(snap.deck[nextIdx].timeLimitSeconds);
    }
  }, []);

  // Store latest advanceQuestion in ref for interval
  const advanceRef = useRef(advanceQuestion);
  useEffect(() => {
    advanceRef.current = advanceQuestion;
  }, [advanceQuestion]);

  useEffect(() => {
    if (phase !== "active" || !strictLock) return;
    let fired = false;
    const id = setInterval(() => {
      const next = stateRef.current.secondsLeft - 1;
      if (next <= 0) {
        if (!fired) {
          fired = true;
          setSecondsLeft(0);
          advanceRef.current(true);
        }
      } else {
        stateRef.current.secondsLeft = next;
        setSecondsLeft(next);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [phase, strictLock, currentIdx]);

  function startSprint(length: SprintLength) {
    const selectedDeck =
      length === "full"
        ? IMLCO_SPRINT_QUESTIONS
        : IMLCO_SPRINT_QUESTIONS.filter((q) =>
            (IMLCO_SPRINT_WARMUP_IDS as readonly string[]).includes(q.id)
          );
    setModeLength(length);
    setDeck(selectedDeck);
    setCurrentIdx(0);
    setRecords([]);
    setSelectedMcq(null);
    setShortInput("");
    setSecondsLeft(selectedDeck[0]?.timeLimitSeconds ?? 60);
    setSavedMsg(null);
    setSaveError(null);
    setOpenReviewId(null);
    setPhase("active");
  }

  const results = useMemo(() => {
    if (deck.length === 0) return null;
    const byId = new Map(records.map((r) => [r.questionId, r]));
    let earnedPts = 0;
    let totalPts = 0;
    let totalTime = 0;
    const pillarMap = new Map<string, { earned: number; total: number }>();
    const weakSet = new Set<string>();
    const relatedSet = new Set<string>();

    for (const q of deck) {
      totalPts += q.points;
      const rec = byId.get(q.id);
      const got = rec?.correct ? q.points : 0;
      earnedPts += got;
      totalTime += rec?.timeSpentSeconds ?? 0;

      const cur = pillarMap.get(q.pillar) ?? { earned: 0, total: 0 };
      pillarMap.set(q.pillar, {
        earned: cur.earned + got,
        total: cur.total + q.points,
      });

      for (const c of q.relatedConcepts) {
        relatedSet.add(c);
        if (!rec?.correct) weakSet.add(c);
      }
    }

    const pct = totalPts > 0 ? Math.round((earnedPts / totalPts) * 100) : 0;
    const correctCount = records.filter((r) => r.correct).length;

    return {
      byId,
      earnedPts,
      totalPts,
      pct,
      correctCount,
      totalTime,
      pillarBreakdown: IMLCO_PILLARS.map((p) => {
        const entry = pillarMap.get(p.id);
        return {
          id: p.id,
          title: p.shortTitle,
          earned: entry?.earned ?? 0,
          total: entry?.total ?? 0,
        };
      }).filter((b) => b.total > 0),
      weakConcepts: Array.from(weakSet),
      relatedConcepts: Array.from(relatedSet),
    };
  }, [deck, records]);

  async function handleSaveToJournal() {
    if (!results || saving) return;
    setSaving(true);
    setSaveError(null);
    setSavedMsg(null);
    try {
      const title =
        modeLength === "full"
          ? `Final Sprint (20 Q) — ${results.earnedPts}/${results.totalPts} pts`
          : `Final Sprint Warmup (6 Q) — ${results.earnedPts}/${results.totalPts} pts`;
      const summary =
        results.weakConcepts.length > 0
          ? `Missed concepts: ${results.weakConcepts.slice(0, 6).join(", ")}`
          : "Perfect sprint — zero missed concepts!";

      const res = await fetch("/api/imlco/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pillar: "mixed",
          roundType: "final_timed",
          problemTitle: title,
          problemMarkdown: `Completed ${deck.length}-question IMLC Final Round sprint (${strictLock ? "strict lock-forward" : "untimed practice"}).`,
          userAnswer: `${results.correctCount}/${deck.length} correct (${results.earnedPts}/${results.totalPts} pts).`,
          score: results.pct,
          mistakeSummary: summary,
          timeSpentSeconds: results.totalTime,
          relatedConcepts: results.relatedConcepts,
          weakConcepts: results.weakConcepts,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveError(data?.error ?? "Unable to save sprint result.");
        return;
      }
      if (data?.attempt) {
        onAttemptSaved(data.attempt as ImlcoAttempt);
      }
      setSavedMsg("Saved to Mistake Journal & weak concepts queued for Active Recall.");
    } catch {
      setSaveError("Network error while saving sprint.");
    } finally {
      setSaving(false);
    }
  }

  // --- BRIEFING ---
  if (phase === "briefing") {
    return (
      <div className="space-y-5">
        <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700">
            <Trophy className="h-4 w-4" />
            <span>Authentic IMLC Final Round Simulation (0 AI tokens)</span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#18181B] sm:text-3xl">
            Speed Sprint Exam Simulator
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525B]">
            Mirrors the official IMLC Final Round rules: questions appear one by one with strict per-question clocks (60s for 1-pt MCQs, 90s for 2-pt short answers) and <strong>no going backward</strong>.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5 text-xs">
              <div className="font-semibold text-[#18181B]">1-pt Multiple Choice</div>
              <p className="mt-1 text-[#52525B]">
                12 conceptual speed questions · 60 seconds each
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5 text-xs">
              <div className="font-semibold text-[#18181B]">2-pt Short Answer</div>
              <p className="mt-1 text-[#52525B]">
                8 fast numeric/formula checks · 90 seconds each
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs">
              <div className="flex items-center gap-1 font-semibold text-amber-900">
                <Lock className="h-3.5 w-3.5" />
                Forward-Only Lock
              </div>
              <p className="mt-1 text-amber-950/80">
                Once submitted or timed out, you cannot revisit prior questions.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#18181B]">
              <input
                type="checkbox"
                checked={strictLock}
                onChange={(e) => setStrictLock(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              Strict timer &amp; auto-advance on timeout
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => startSprint("full")}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Play className="h-4 w-4" />
              Start Full 20-Question Final Sprint
            </button>
            <button
              type="button"
              onClick={() => startSprint("warmup")}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] transition hover:border-indigo-300 hover:text-indigo-700"
            >
              <Clock className="h-4 w-4" />
              Quick 6-Question Warmup (1 per Pillar)
            </button>
          </div>
        </section>
      </div>
    );
  }

  // --- ACTIVE EXAM ---
  if (phase === "active" && deck[currentIdx]) {
    const q = deck[currentIdx];
    const pillar = IMLCO_PILLARS.find((p) => p.id === q.pillar);
    const pctRemaining = Math.max(
      0,
      Math.min(100, (secondsLeft / q.timeLimitSeconds) * 100)
    );
    const canSubmit =
      q.type === "mcq" ? selectedMcq !== null : shortInput.trim().length > 0;

    return (
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 font-semibold text-white">
              Question {currentIdx + 1} / {deck.length}
            </span>
            <span className="rounded-full border border-[#E4E4E7] bg-[#FAF9F6] px-2.5 py-0.5 font-medium text-[#52525B]">
              {pillar?.shortTitle ?? q.pillar}
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
              {q.points} {q.points === 1 ? "pt" : "pts"} ·{" "}
              {q.type === "mcq" ? "MCQ" : "Short Answer"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-500">
              <Lock className="h-3 w-3" />
              Forward-only
            </span>
            {strictLock && (
              <span
                className={`rounded-xl border px-3 py-1 font-mono text-sm font-bold ${
                  secondsLeft <= 12
                    ? "border-rose-300 bg-rose-50 text-rose-700"
                    : "border-[#E4E4E7] bg-[#FAF9F6] text-[#18181B]"
                }`}
              >
                {secondsLeft}s
              </span>
            )}
          </div>
        </div>

        {/* Countdown Progress Bar */}
        {strictLock && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100">
            <div
              className={`h-full transition-all duration-500 ${
                secondsLeft <= 12 ? "bg-rose-500" : "bg-indigo-600"
              }`}
              style={{ width: `${pctRemaining}%` }}
            />
          </div>
        )}

        <div className="lumina-prose mt-6 text-base">
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
            {q.promptMarkdown}
          </ReactMarkdown>
        </div>

        {q.type === "mcq" && q.options ? (
          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, idx) => {
              const chosen = selectedMcq === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedMcq(idx)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                    chosen
                      ? "border-indigo-500 bg-indigo-50/70 font-semibold text-indigo-950"
                      : "border-[#E4E4E7] bg-[#FAF9F6] text-[#27272A] hover:border-zinc-300"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      chosen
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-zinc-300 bg-white text-zinc-500"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <div className="flex-1">
                    <ReactMarkdown
                      remarkPlugins={[remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                      components={{ p: ({ children }) => <>{children}</> }}
                    >
                      {opt}
                    </ReactMarkdown>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold text-[#52525B]">
              Single number or short expression
            </label>
            <input
              type="text"
              value={shortInput}
              onChange={(e) => setShortInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && canSubmit) {
                  e.preventDefault();
                  advanceQuestion(false);
                }
              }}
              placeholder={q.placeholder ?? "Type your answer"}
              className="w-full max-w-md rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-3 font-mono text-sm text-[#18181B] outline-none focus:border-indigo-500"
            />
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] pt-4">
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-300"
          >
            <Lock className="h-3.5 w-3.5" />
            Back Disabled
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => advanceQuestion(false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              <span>
                {currentIdx + 1 === deck.length
                  ? canSubmit
                    ? "Submit & Finish Sprint"
                    : "Skip & Finish"
                  : canSubmit
                  ? "Lock & Next Question"
                  : "Skip Question"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- RESULTS ---
  return (
    <div className="space-y-5">
      {results && (
        <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E4E7] pb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Final Sprint Complete
              </div>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#18181B]">
                {results.earnedPts} / {results.totalPts} points ({results.pct}%)
              </h2>
              <p className="mt-1 text-xs text-[#52525B]">
                {results.correctCount} of {deck.length} answered correctly ·{" "}
                {Math.floor(results.totalTime / 60)}m {results.totalTime % 60}s total time
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving || Boolean(savedMsg)}
                onClick={handleSaveToJournal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {savedMsg
                  ? "Saved to Journal"
                  : saving
                  ? "Saving..."
                  : "Save to Mistake Journal (0 tokens)"}
              </button>
              <button
                type="button"
                onClick={() => setPhase("briefing")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] hover:border-zinc-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Run Again
              </button>
            </div>
          </div>

          {savedMsg && (
            <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
              {savedMsg}
            </p>
          )}
          {saveError && (
            <p className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
              {saveError}
            </p>
          )}

          {/* Per-pillar breakdown */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.pillarBreakdown.map((b) => {
              const pPct = b.total > 0 ? Math.round((b.earned / b.total) * 100) : 0;
              return (
                <div
                  key={b.id}
                  className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-[#18181B]">{b.title}</span>
                    <span className="font-mono text-indigo-700">
                      {b.earned}/{b.total} pts
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200">
                    <div
                      className={`h-full rounded-full ${
                        pPct >= 80
                          ? "bg-emerald-500"
                          : pPct >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${pPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Question-by-question review */}
          <div className="mt-6 space-y-2.5">
            <h3 className="font-serif text-xl font-semibold text-[#18181B]">
              Question-by-Question Review
            </h3>
            {deck.map((q, idx) => {
              const rec = results.byId.get(q.id);
              const isOpen = openReviewId === q.id;
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenReviewId(isOpen ? null : q.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <div className="flex items-center gap-2.5 text-xs">
                      {rec?.correct ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : rec?.timedOut ? (
                        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                      )}
                      <span className="font-semibold text-[#18181B]">
                        Q{idx + 1} ({q.points} pt{q.points > 1 ? "s" : ""})
                      </span>
                      <span className="text-zinc-500">
                        {rec?.correct
                          ? "Correct"
                          : rec?.timedOut
                          ? "Timed out"
                          : "Missed"}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-zinc-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-zinc-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="space-y-3 border-t border-[#E4E4E7] bg-white p-4 text-xs">
                      <div className="lumina-prose text-xs">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {q.promptMarkdown}
                        </ReactMarkdown>
                      </div>
                      <div className="rounded-lg bg-zinc-50 px-3 py-2 text-[#52525B]">
                        <strong>Your answer: </strong>
                        {rec?.rawAnswer === null || rec?.rawAnswer === undefined
                          ? "(none)"
                          : q.type === "mcq" && q.options
                          ? String.fromCharCode(65 + Number(rec.rawAnswer))
                          : String(rec.rawAnswer)}
                      </div>
                      <div className="rounded-lg bg-emerald-50/80 px-3 py-2 text-emerald-950">
                        <div className="font-semibold">Official Solution</div>
                        <div className="mt-1">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                          >
                            {q.explanationMarkdown}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
