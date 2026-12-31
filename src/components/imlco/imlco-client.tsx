"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Lightbulb,
  Loader2,
  Network,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Target,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import {
  IMLCO_BOOKS,
  IMLCO_PILLARS,
  IMLCO_SAMPLE_PAPERS,
  IMLCO_STARTER_PROBLEMS,
  IMLCO_TOTAL_CONCEPTS,
  type ImlcoAttempt,
  type ImlcoPillarId,
  type ImlcoRoundType,
} from "@/lib/imlco-syllabus";
import { getAccent } from "@/lib/accent";
import { getAiRequestHeaders } from "@/lib/client-key";
import { InlineMathText } from "@/components/inline-math";
import { VisualLabs } from "./visual-labs";
import { FinalSprintSim } from "./final-sprint-sim";
import { FadedDerivation } from "./faded-derivation";
import { FormulaCheatsheet } from "./formula-cheatsheet";
import type {
  GeneratedImlcoProblem,
  ImlcoGradeResult,
  ImlcoPaperBreakdown,
  LearningLevel,
} from "@/types/learning";

export interface ImlcoConceptStatus {
  nodeId: string | null;
  lessonId: string | null;
  mastery: number;
  seeded: boolean;
}

interface ImlcoClientProps {
  initialTopicId: string | null;
  initialConceptStatus: Record<string, ImlcoConceptStatus>;
  initialAttempts: ImlcoAttempt[];
  embedded?: boolean;
  onJumpToLesson?: (lessonId: string) => void;
}

type ActiveTab = "syllabus" | "trainer" | "sprint" | "labs" | "paper" | "mistakes";

const ROUND_LABELS: Record<ImlcoRoundType, string> = {
  qualification: "Qualification",
  derivation: "Hand Derivation",
  final_timed: "Final Timed",
  prefinal_paper: "Pre-Final Paper",
};

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ImlcoClient({
  initialTopicId,
  initialConceptStatus,
  initialAttempts,
  embedded = false,
  onJumpToLesson,
}: ImlcoClientProps) {
  const [tab, setTab] = useState<ActiveTab>("syllabus");
  const [topicId, setTopicId] = useState<string | null>(initialTopicId);
  const [conceptStatus, setConceptStatus] = useState<Record<string, ImlcoConceptStatus>>(
    initialConceptStatus
  );
  const [attempts, setAttempts] = useState<ImlcoAttempt[]>(initialAttempts);

  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [showBooks, setShowBooks] = useState(false);

  // Trainer state
  const [trainerMode, setTrainerMode] = useState<"problem" | "derivation">("problem");
  const [bankFilter, setBankFilter] = useState<ImlcoPillarId | "all">("all");
  const [selectedPillar, setSelectedPillar] = useState<ImlcoPillarId>("fundamentals");
  const [roundType, setRoundType] = useState<ImlcoRoundType>("qualification");
  const [difficulty, setDifficulty] = useState<LearningLevel>("intermediate");
  const [activeProblem, setActiveProblem] = useState<GeneratedImlcoProblem>(
    IMLCO_STARTER_PROBLEMS[0]
  );
  const [isAiProblem, setIsAiProblem] = useState(false);
  const [generatingProblem, setGeneratingProblem] = useState(false);
  const [trainerError, setTrainerError] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [showLatexPreview, setShowLatexPreview] = useState(false);
  const [selfGradeOpen, setSelfGradeOpen] = useState(false);
  const [selfScore, setSelfScore] = useState(70);
  const [selfNote, setSelfNote] = useState("");
  const [selfSaving, setSelfSaving] = useState(false);
  const [selfSavedMsg, setSelfSavedMsg] = useState<string | null>(null);
  const [grading, setGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState<ImlcoGradeResult | null>(null);

  // Countdown timer
  const [timerPresetMin, setTimerPresetMin] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Paper Studio state
  const [paperTitle, setPaperTitle] = useState("");
  const [paperText, setPaperText] = useState("");
  const [wirePaper, setWirePaper] = useState(true);
  const [analyzingPaper, setAnalyzingPaper] = useState(false);
  const [paperError, setPaperError] = useState<string | null>(null);
  const [paperBreakdown, setPaperBreakdown] =
    useState<ImlcoPaperBreakdown | null>(null);
  const [paperWiredCount, setPaperWiredCount] = useState<number | null>(null);
  const [openPaperAnswers, setOpenPaperAnswers] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const readinessStats = useMemo(() => {
    const byPillar = IMLCO_PILLARS.map((p) => {
      let pSum = 0;
      let pSeeded = 0;
      for (const c of p.concepts) {
        const st = conceptStatus[c.label];
        if (st?.seeded) {
          pSeeded++;
        }
        pSum += st?.mastery ?? 0;
      }
      const pct = Math.round((pSum / p.concepts.length) * 100);
      return {
        id: p.id,
        title: p.title,
        shortTitle: p.shortTitle,
        pct,
        seeded: pSeeded,
        total: p.concepts.length,
        sum: pSum,
      };
    });

    const seededCount = byPillar.reduce((acc, b) => acc + b.seeded, 0);
    const totalMastery = byPillar.reduce((acc, b) => acc + b.sum, 0);
    const overallPct = Math.round((totalMastery / IMLCO_TOTAL_CONCEPTS) * 100);
    const weakest = [...byPillar].sort((a, b) => a.pct - b.pct)[0];
    return { overallPct, seededCount, byPillar, weakest };
  }, [conceptStatus]);

  function loadProblem(problem: GeneratedImlcoProblem, fromAi: boolean) {
    setActiveProblem(problem);
    setIsAiProblem(fromAi);
    setRevealedHints(0);
    setShowSolution(false);
    setUserAnswer("");
    setGradeResult(null);
    setTrainerError(null);
    setSelfGradeOpen(false);
    setSelfSavedMsg(null);
    setSelfNote("");
    setTrainerMode("problem");
    const mins = problem.estimated_minutes || 15;
    setTimerPresetMin(mins);
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
  }

  async function handleSeedSyllabus() {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const res = await fetch("/api/imlco/seed", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSeedMessage(data?.error ?? "Could not seed syllabus.");
        return;
      }
      if (data.topicId) setTopicId(data.topicId);
      setSeedMessage(
        data.createdTopic
          ? `Created IMLC 2026 Roadmap + ${data.nodesSeeded} neurons & ${data.edgesSeeded} synapses!`
          : `Synced! Added ${data.nodesSeeded} new neurons & ${data.edgesSeeded} new synapses.`
      );
      setConceptStatus((prev) => {
        const next = { ...prev };
        for (const p of IMLCO_PILLARS) {
          for (const c of p.concepts) {
            if (!next[c.label]) {
              next[c.label] = {
                nodeId: null,
                lessonId: null,
                mastery: 0.3,
                seeded: true,
              };
            } else {
              next[c.label] = { ...next[c.label], seeded: true };
            }
          }
        }
        return next;
      });
    } catch {
      setSeedMessage("Network error while seeding syllabus.");
    } finally {
      setSeeding(false);
    }
  }

  async function handleGenerateAiProblem() {
    setGeneratingProblem(true);
    setTrainerError(null);
    try {
      const res = await fetch("/api/imlco/problem", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          pillar: selectedPillar,
          roundType,
          difficulty,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTrainerError(data?.error ?? "Unable to generate a fresh problem.");
        return;
      }
      if (data.problem) {
        loadProblem(data.problem as GeneratedImlcoProblem, true);
      }
    } catch {
      setTrainerError("Network error while generating problem.");
    } finally {
      setGeneratingProblem(false);
    }
  }

  async function handleGradeAnswer() {
    if (userAnswer.trim().length < 5) {
      setTrainerError("Write your derivation or reasoning before grading.");
      return;
    }
    setGrading(true);
    setTrainerError(null);
    setTimerRunning(false);
    const elapsed = Math.max(0, timerPresetMin * 60 - secondsLeft);

    try {
      const res = await fetch("/api/imlco/grade", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          pillar: activeProblem.pillar,
          roundType: activeProblem.round_type,
          problemTitle: activeProblem.title,
          problemMarkdown: activeProblem.problem_markdown,
          referenceSolution: activeProblem.reference_solution_markdown,
          userAnswer: userAnswer.trim(),
          timeSpentSeconds: elapsed,
          relatedConcepts: activeProblem.key_concepts,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTrainerError(data?.error ?? "Unable to grade your solution.");
        return;
      }
      setGradeResult(data.grade as ImlcoGradeResult);
      if (data.attempt) {
        setAttempts((prev) => [data.attempt as ImlcoAttempt, ...prev]);
      }
      // Update local concept mastery indicators
      const delta =
        data.grade.score >= 80 ? 0.18 : data.grade.score < 70 ? -0.1 : 0;
      if (delta !== 0) {
        setConceptStatus((prev) => {
          const next = { ...prev };
          for (const label of activeProblem.key_concepts) {
            const curr = next[label];
            if (curr) {
              next[label] = {
                ...curr,
                mastery: Math.max(0.15, Math.min(1, curr.mastery + delta)),
              };
            }
          }
          return next;
        });
      }
    } catch {
      setTrainerError("Network error while grading.");
    } finally {
      setGrading(false);
    }
  }

  async function handleAnalyzePaper(e: React.FormEvent) {
    e.preventDefault();
    if (paperText.trim().length < 80) {
      setPaperError("Paste at least the abstract or key method section (80+ chars).");
      return;
    }
    setAnalyzingPaper(true);
    setPaperError(null);
    setPaperBreakdown(null);
    setPaperWiredCount(null);
    setOpenPaperAnswers({});

    try {
      const res = await fetch("/api/imlco/paper", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          title: paperTitle.trim(),
          text: paperText.trim(),
          wireToGraph: wirePaper,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPaperError(data?.error ?? "Could not analyze paper.");
        return;
      }
      setPaperBreakdown(data.breakdown as ImlcoPaperBreakdown);
      if (typeof data.wiredEdges === "number") {
        setPaperWiredCount(data.wiredEdges);
      }
    } catch {
      setPaperError("Network error while analyzing paper.");
    } finally {
      setAnalyzingPaper(false);
    }
  }

  function applyTimerPreset(mins: number) {
    setTimerPresetMin(mins);
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
  }

  const Wrapper = embedded ? "div" : "main";

  return (
    <Wrapper
      className={
        embedded
          ? "mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8"
          : "mx-auto w-full max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8"
      }
    >
      {/* Header Banner */}
      <section className="overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-[#151A2E] via-[#1E2442] to-[#2A2356] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/30 bg-white/10 px-3 py-1 text-[11px] font-semibold text-indigo-100">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>IMLC 2026 Competition Prep Studio</span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Train for the International ML Competition
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-100/85">
              Grounded in the official 6-pillar syllabus from{" "}
              <a
                href="https://imlco.org/en/training"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline decoration-indigo-300/70 underline-offset-2 hover:text-white"
              >
                imlco.org/en/training
                <ExternalLink className="h-3 w-3" />
              </a>
              —hand derivations, timed exam pacing, Pre-Final research paper
              breakdowns, and mistake journaling wired straight into your Knowledge Net.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {embedded && readinessStats.seededCount >= IMLCO_TOTAL_CONCEPTS ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {IMLCO_TOTAL_CONCEPTS}/{IMLCO_TOTAL_CONCEPTS} Concepts Wired to Knowledge Net
                </span>
              ) : (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedSyllabus}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-[#18181B] shadow-sm transition hover:bg-amber-300 disabled:opacity-60"
                >
                  {seeding ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {topicId
                      ? "Sync Official Syllabus (0 tokens)"
                      : "Seed Official Syllabus & 35 Synapses (0 tokens)"}
                  </span>
                </button>
              )}

              {topicId && !embedded && (
                <Link
                  href={`/topics/${topicId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Open IMLC Roadmap
                </Link>
              )}

              <Link
                href="/graph"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <Network className="h-3.5 w-3.5" />
                Knowledge Net
              </Link>
            </div>

            {seedMessage && (
              <p className="mt-3 text-xs font-medium text-emerald-300">
                {seedMessage}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-row gap-3 lg:flex-col lg:items-end">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-center backdrop-blur-sm">
              <div className="text-[11px] font-medium uppercase tracking-wider text-indigo-200">
                Readiness
              </div>
              <div className="mt-0.5 font-serif text-3xl font-semibold text-white">
                {readinessStats.overallPct}%
              </div>
              <div className="text-[10px] text-indigo-200/80">
                {readinessStats.seededCount}/{IMLCO_TOTAL_CONCEPTS} in Knowledge Net
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-2.5 text-center backdrop-blur-sm">
              <div className="text-[10px] text-indigo-200">Logged Attempts</div>
              <div className="font-semibold text-white">{attempts.length}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-2xl border border-[#E4E4E7] bg-white p-1.5 shadow-2xs">
        {(
          [
            { id: "syllabus", label: "Syllabus & Readiness", icon: Target },
            {
              id: "trainer",
              label: `Problem Trainer (${IMLCO_STARTER_PROBLEMS.length} Offline + AI)`,
              icon: Clock,
            },
            { id: "sprint", label: "Final Sprint (20 Q)", icon: Zap },
            { id: "labs", label: "Visual ML Labs (3)", icon: Activity },
            { id: "paper", label: "Pre-Final Paper Studio", icon: FileText },
            {
              id: "mistakes",
              label: `Mistake Journal (${attempts.length})`,
              icon: AlertTriangle,
            },
          ] as Array<{ id: ActiveTab; label: string; icon: typeof Target }>
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-[#52525B] hover:bg-zinc-100 hover:text-[#18181B]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Syllabus & Readiness */}
      {tab === "syllabus" && (
        <div className="mt-6 space-y-6">
          {readinessStats.weakest && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-3.5 text-xs text-amber-950">
              <div>
                <span className="font-semibold">Focus recommendation: </span>
                Your lowest pillar is{" "}
                <strong>{readinessStats.weakest.title}</strong> (
                {readinessStats.weakest.pct}% readiness). Drill a problem or study
                its core derivations first.
              </div>
              <button
                type="button"
                onClick={() => {
                  const targetPillar = readinessStats.weakest.id;
                  setSelectedPillar(targetPillar);
                  const starter = IMLCO_STARTER_PROBLEMS.find(
                    (p) => p.pillar === targetPillar
                  );
                  if (starter) loadProblem(starter, false);
                  setTab("trainer");
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-700 px-3 py-1.5 font-semibold text-white hover:bg-amber-800"
              >
                Drill {readinessStats.weakest.shortTitle}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {IMLCO_PILLARS.map((pillar) => {
              const accent = getAccent(pillar.accentColor);
              const stats = readinessStats.byPillar.find((b) => b.id === pillar.id);
              const pct = stats?.pct ?? 0;

              return (
                <article
                  key={pillar.id}
                  className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-xs"
                >
                  <div className={`h-1.5 w-full ${accent.bar}`} />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                          {pillar.title}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                          {pillar.description}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${accent.badge}`}
                      >
                        {pct}%
                      </span>
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <ul className="mt-4 space-y-2">
                      {pillar.concepts.map((concept) => {
                        const st = conceptStatus[concept.label];
                        const mPct = Math.round((st?.mastery ?? 0) * 100);
                        return (
                          <li
                            key={concept.label}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-[#18181B]">
                                  {concept.label}
                                </span>
                                {concept.formula && (
                                  <span className="text-[11px] text-indigo-800">
                                    <ReactMarkdown
                                      remarkPlugins={[remarkMath]}
                                      rehypePlugins={[rehypeKatex]}
                                    >
                                      {`$${concept.formula}$`}
                                    </ReactMarkdown>
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-semibold ${
                                  mPct >= 80
                                    ? "text-emerald-700"
                                    : st?.seeded
                                    ? "text-indigo-700"
                                    : "text-zinc-400"
                                }`}
                              >
                                {st?.seeded ? `${mPct}%` : "Not seeded"}
                              </span>
                              {topicId && st?.lessonId && (
                                onJumpToLesson ? (
                                  <button
                                    type="button"
                                    onClick={() => onJumpToLesson(st.lessonId!)}
                                    className="rounded-md border border-[#E4E4E7] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#18181B] hover:border-indigo-300 hover:text-indigo-700"
                                  >
                                    Study
                                  </button>
                                ) : (
                                  <Link
                                    href={`/topics/${topicId}?lesson=${st.lessonId}`}
                                    className="rounded-md border border-[#E4E4E7] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#18181B] hover:border-indigo-300 hover:text-indigo-700"
                                  >
                                    Study
                                  </Link>
                                )
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPillar(pillar.id);
                          const starter = IMLCO_STARTER_PROBLEMS.find(
                            (p) => p.pillar === pillar.id
                          );
                          if (starter) loadProblem(starter, false);
                          setTab("trainer");
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        Practice {pillar.shortTitle}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Formula Cheat-Sheet & Division Benchmarks */}
          <FormulaCheatsheet />

          {/* Official Recommended Books */}
          <section className="rounded-2xl border border-[#E4E4E7] bg-white">
            <button
              type="button"
              onClick={() => setShowBooks((prev) => !prev)}
              className="flex w-full items-center justify-between px-6 py-4 text-left"
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-indigo-600" />
                <h2 className="font-serif text-lg font-semibold text-[#18181B]">
                  Official IMLC Recommended Textbooks
                </h2>
              </div>
              {showBooks ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {showBooks && (
              <div className="grid grid-cols-1 gap-5 border-t border-[#E4E4E7] p-6 md:grid-cols-2">
                {IMLCO_BOOKS.map((group) => (
                  <div key={group.category}>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                      {group.category}
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#27272A]">
                      {group.books.map((book) => (
                        <li key={book.title}>
                          <span className="font-semibold">{book.title}</span> —{" "}
                          <span className="text-[#52525B]">
                            {book.authors} ({book.publisher})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Problem & Derivation Trainer */}
      {tab === "trainer" && (
        <div className="mt-6 space-y-5">
          {/* Mode Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTrainerMode("problem")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                trainerMode === "problem"
                  ? "border-indigo-500 bg-indigo-50 text-indigo-800 shadow-2xs"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Timed Problem ({IMLCO_STARTER_PROBLEMS.length} Offline + AI)</span>
            </button>
            <button
              type="button"
              onClick={() => setTrainerMode("derivation")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                trainerMode === "derivation"
                  ? "border-indigo-500 bg-indigo-50 text-indigo-800 shadow-2xs"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Faded Derivation Warmup (6 Guided)</span>
            </button>
          </div>

          {trainerMode === "derivation" ? (
            <FadedDerivation initialPillar={selectedPillar} />
          ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls & Offline Bank */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
              <h2 className="font-serif text-lg font-semibold text-[#18181B]">
                Offline Starter Bank (0 tokens)
              </h2>
              <p className="mt-0.5 text-[11px] text-[#52525B]">
                {IMLCO_STARTER_PROBLEMS.length} hand-crafted IMLC-style problems (2 per pillar) with hints &amp; solutions.
              </p>

              {/* Pillar Filter Pills */}
              <div className="mt-3 flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setBankFilter("all")}
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition ${
                    bankFilter === "all"
                      ? "border-indigo-500 bg-indigo-600 text-white"
                      : "border-[#E4E4E7] bg-[#FAF9F6] text-zinc-600 hover:border-zinc-300"
                  }`}
                >
                  All ({IMLCO_STARTER_PROBLEMS.length})
                </button>
                {IMLCO_PILLARS.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setBankFilter(pl.id)}
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition ${
                      bankFilter === pl.id
                        ? "border-indigo-500 bg-indigo-600 text-white"
                        : "border-[#E4E4E7] bg-[#FAF9F6] text-zinc-600 hover:border-zinc-300"
                    }`}
                  >
                    {pl.shortTitle}
                  </button>
                ))}
              </div>

              <div className="mt-3 max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
                {IMLCO_STARTER_PROBLEMS.filter(
                  (p) => bankFilter === "all" || p.pillar === bankFilter
                ).map((p) => {
                  const active = activeProblem.title === p.title && !isAiProblem;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => loadProblem(p, false)}
                      className={`block w-full rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? "border-indigo-500 bg-indigo-50/70 text-indigo-950"
                          : "border-[#E4E4E7] bg-[#FAF9F6] text-[#27272A] hover:border-zinc-300"
                      }`}
                    >
                      <div className="text-xs font-semibold">
                        <InlineMathText text={p.title} />
                      </div>
                      <div className="mt-0.5 text-[10px] text-zinc-500">
                        {IMLCO_PILLARS.find((x) => x.id === p.pillar)?.shortTitle} ·{" "}
                        {ROUND_LABELS[p.round_type]} · {p.estimated_minutes}m
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
              <h2 className="font-serif text-lg font-semibold text-[#18181B]">
                Generate Fresh Problem (AI)
              </h2>
              <p className="mt-0.5 text-[11px] text-[#52525B]">
                Targets your lowest-mastery concepts inside the selected pillar.
              </p>

              <div className="mt-3 space-y-2.5 text-xs">
                <div>
                  <label className="mb-1 block font-semibold text-[#52525B]">
                    Pillar
                  </label>
                  <select
                    value={selectedPillar}
                    onChange={(e) =>
                      setSelectedPillar(e.target.value as ImlcoPillarId)
                    }
                    className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2"
                  >
                    {IMLCO_PILLARS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block font-semibold text-[#52525B]">
                      Round Style
                    </label>
                    <select
                      value={roundType}
                      onChange={(e) =>
                        setRoundType(e.target.value as ImlcoRoundType)
                      }
                      className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-2.5 py-2"
                    >
                      <option value="qualification">Qualification</option>
                      <option value="derivation">Hand Derivation</option>
                      <option value="final_timed">Final Timed</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#52525B]">
                      Difficulty
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) =>
                        setDifficulty(e.target.value as LearningLevel)
                      }
                      className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-2.5 py-2"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={generatingProblem}
                  onClick={handleGenerateAiProblem}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {generatingProblem ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {generatingProblem ? "Authoring Problem..." : "Generate AI Problem"}
                  </span>
                </button>
              </div>
            </div>
          </aside>

          {/* Active Problem Card */}
          <section className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                      {ROUND_LABELS[activeProblem.round_type]}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium capitalize text-zinc-700">
                      {activeProblem.difficulty}
                    </span>
                    <span className="text-zinc-400">
                      {isAiProblem ? "AI Generated" : "Offline Starter"}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#18181B]">
                    <InlineMathText text={activeProblem.title} />
                  </h2>
                </div>

                {/* Exam Timer */}
                <div className="flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2">
                  <span
                    className={`font-mono text-sm font-bold ${
                      secondsLeft <= 60 ? "text-rose-600" : "text-[#18181B]"
                    }`}
                  >
                    {formatClock(secondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((prev) => !prev)}
                    aria-label={timerRunning ? "Pause timer" : "Start timer"}
                    className="rounded-lg bg-white p-1 text-[#18181B] ring-1 ring-[#E4E4E7] hover:bg-zinc-100"
                  >
                    {timerRunning ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTimerPreset(timerPresetMin)}
                    aria-label="Reset timer"
                    className="rounded-lg bg-white p-1 text-zinc-500 ring-1 ring-[#E4E4E7] hover:bg-zinc-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <div className="hidden items-center gap-1 pl-1 sm:flex">
                    {[15, 25, 45].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => applyTimerPreset(m)}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          timerPresetMin === m
                            ? "bg-indigo-600 text-white"
                            : "text-zinc-500 hover:bg-zinc-200"
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lumina-prose mt-5">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {activeProblem.problem_markdown}
                </ReactMarkdown>
              </div>

              {/* Progressive Hints */}
              {activeProblem.hints.length > 0 && (
                <div className="mt-5 space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedHints((prev) =>
                        Math.min(activeProblem.hints.length, prev + 1)
                      )
                    }
                    disabled={revealedHints >= activeProblem.hints.length}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>
                      {revealedHints >= activeProblem.hints.length
                        ? "All hints revealed"
                        : `Reveal Hint (${revealedHints}/${activeProblem.hints.length})`}
                    </span>
                  </button>

                  {activeProblem.hints.slice(0, revealedHints).map((hint, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-amber-200/80 bg-amber-50/50 px-3.5 py-2.5 text-xs text-amber-950"
                    >
                      <strong>Hint {idx + 1}: </strong>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {hint}
                      </ReactMarkdown>
                    </div>
                  ))}
                </div>
              )}

              {/* Answer Scratchpad */}
              <div className="mt-6 border-t border-[#E4E4E7] pt-5">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                    Your Solution &amp; Derivation
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowLatexPreview((prev) => !prev)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      showLatexPreview
                        ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                        : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300"
                    }`}
                  >
                    {showLatexPreview ? "Hide LaTeX Preview" : "Live LaTeX Preview"}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Show your steps using $...$ or $$...$$ LaTeX..."
                  className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#18181B] focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
                />

                {showLatexPreview && (
                  <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/30 p-4">
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
                      Live Math Preview
                    </div>
                    {userAnswer.trim() ? (
                      <div className="lumina-prose text-sm">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {userAnswer}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-400">
                        Type math like <code>$\sigma&apos;(z) = \sigma(z)(1-\sigma(z))$</code> above to preview it live.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSolution((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-semibold text-[#52525B] hover:border-zinc-300 hover:text-[#18181B]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>
                        {showSolution
                          ? "Hide Official Solution"
                          : "Reveal Official Solution (0 tokens)"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelfGradeOpen((prev) => !prev);
                        setSelfSavedMsg(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Self-Grade &amp; Save (0 tokens)</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={grading || userAnswer.trim().length < 5}
                    onClick={handleGradeAnswer}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#18181B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {grading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {grading ? "Grading..." : "Grade My Derivation (AI)"}
                    </span>
                  </button>
                </div>

                {selfGradeOpen && (
                  <div className="mt-3 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-emerald-950">
                        Offline Self-Grade Score: <strong className="font-mono">{selfScore}/100</strong>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={selfScore}
                        onChange={(e) => setSelfScore(Number(e.target.value))}
                        className="w-44 accent-emerald-600"
                      />
                    </div>
                    <input
                      type="text"
                      value={selfNote}
                      onChange={(e) => setSelfNote(e.target.value)}
                      placeholder="Short takeaway or mistake note (optional)..."
                      className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-emerald-900/80">
                        Scores below 70 queue related concepts for FSRS Active Recall.
                      </span>
                      <button
                        type="button"
                        disabled={selfSaving}
                        onClick={async () => {
                          setSelfSaving(true);
                          setTrainerError(null);
                          setSelfSavedMsg(null);
                          try {
                            const spent = Math.max(0, timerPresetMin * 60 - secondsLeft);
                            const res = await fetch("/api/imlco/attempt", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                pillar: activeProblem.pillar,
                                roundType: activeProblem.round_type,
                                problemTitle: activeProblem.title,
                                problemMarkdown: activeProblem.problem_markdown,
                                userAnswer: userAnswer.trim() || "(self-graded on paper)",
                                score: selfScore,
                                mistakeSummary: selfNote.trim(),
                                timeSpentSeconds: spent,
                                relatedConcepts: activeProblem.key_concepts,
                                weakConcepts:
                                  selfScore < 70 ? activeProblem.key_concepts : [],
                              }),
                            });
                            const data = await res.json().catch(() => ({}));
                            if (!res.ok) {
                              setTrainerError(data?.error ?? "Unable to save self-grade.");
                              return;
                            }
                            if (data?.attempt) {
                              setAttempts((prev) => [data.attempt as ImlcoAttempt, ...prev]);
                            }
                            setSelfSavedMsg("Logged to Mistake Journal (0 tokens used).");
                          } catch {
                            setTrainerError("Network error while saving self-grade.");
                          } finally {
                            setSelfSaving(false);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {selfSaving ? "Saving..." : "Save to Journal"}
                      </button>
                    </div>
                    {selfSavedMsg && (
                      <p className="font-medium text-emerald-800">{selfSavedMsg}</p>
                    )}
                  </div>
                )}

                {trainerError && (
                  <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                    {trainerError}
                  </div>
                )}
              </div>

              {/* AI Grading Feedback */}
              {gradeResult && (
                <div className="mt-6 space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif text-lg font-semibold text-[#18181B]">
                      Grading Feedback
                    </span>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-sm font-bold ${
                        gradeResult.score >= 80
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : gradeResult.score >= 55
                          ? "border-amber-200 bg-amber-50 text-amber-800"
                          : "border-rose-200 bg-rose-50 text-rose-800"
                      }`}
                    >
                      {gradeResult.score} / 100
                    </span>
                  </div>
                  <p className="font-medium text-[#27272A]">
                    {gradeResult.verdict}
                  </p>

                  {gradeResult.correct_steps.length > 0 && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                      <div className="mb-1 flex items-center gap-1 font-semibold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Correct Steps
                      </div>
                      <ul className="list-disc space-y-1 pl-4 text-emerald-950">
                        {gradeResult.correct_steps.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {gradeResult.mistake_steps.length > 0 && (
                    <div className="space-y-2">
                      {gradeResult.mistake_steps.map((m, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-rose-950"
                        >
                          <div className="flex items-center gap-1 font-semibold">
                            <XCircle className="h-3.5 w-3.5 text-rose-600" />
                            {m.step}
                          </div>
                          <p className="mt-0.5">{m.issue}</p>
                          <p className="mt-1 font-medium text-emerald-900">
                            Fix: {m.correction}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="rounded-xl border border-white bg-white p-3 text-[#27272A]">
                    <strong>Key Takeaway (saved to Mistake Journal): </strong>
                    {gradeResult.key_takeaway}
                  </div>
                </div>
              )}

              {/* Official Solution */}
              {showSolution && (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Official Step-by-Step Solution</span>
                  </div>
                  <div className="lumina-prose">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                    >
                      {activeProblem.reference_solution_markdown}
                    </ReactMarkdown>
                  </div>

                  {activeProblem.common_traps.length > 0 && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950">
                      <div className="font-semibold">Common Exam Traps</div>
                      <ul className="mt-1 list-disc space-y-1 pl-4">
                        {activeProblem.common_traps.map((trap, i) => (
                          <li key={i}>
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm, remarkMath]}
                              rehypePlugins={[rehypeKatex]}
                            >
                              {trap}
                            </ReactMarkdown>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
          )}
        </div>
      )}

      {/* TAB: Final Round Speed Sprint Simulator */}
      {tab === "sprint" && (
        <div className="mt-6">
          <FinalSprintSim
            onAttemptSaved={(attempt) =>
              setAttempts((prev) => [attempt, ...prev])
            }
          />
        </div>
      )}

      {/* TAB: Interactive Visual ML Laboratories */}
      {tab === "labs" && (
        <div className="mt-6">
          <VisualLabs />
        </div>
      )}

      {/* TAB 3: Pre-Final Research Paper Studio */}
      {tab === "paper" && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={handleAnalyzePaper}
            className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#18181B]">
              Pre-Final Research Paper Studio
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              The IMLC Pre-Final Round tests you on a recent ML research paper. Paste
              its abstract, method, and results to build an exam-ready study sheet
              with hidden assumptions and supervised-exam questions.
            </p>

            {/* Classic Paper Samples */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#52525B]">
                Load classic paper excerpt (0 tokens):
              </span>
              {IMLCO_SAMPLE_PAPERS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    setPaperTitle(sp.title);
                    setPaperText(sp.text);
                    setPaperError(null);
                  }}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  {sp.title.split(":")[0].split(" (")[0]} ({sp.year})
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={paperTitle}
                onChange={(e) => setPaperTitle(e.target.value)}
                placeholder="Paper title (e.g., LoRA: Low-Rank Adaptation of Large Language Models)"
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
              />
              <textarea
                rows={7}
                required
                value={paperText}
                onChange={(e) => setPaperText(e.target.value)}
                placeholder="Paste abstract, method, equations, and experimental findings (80+ chars)..."
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-3 text-xs leading-relaxed focus:border-indigo-400 focus:bg-white focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#52525B]">
                  <input
                    type="checkbox"
                    checked={wirePaper}
                    onChange={(e) => setWirePaper(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-indigo-600"
                  />
                  <span>Wire this paper as a neuron linked to IMLC syllabus concepts</span>
                </label>

                <button
                  type="submit"
                  disabled={analyzingPaper || paperText.trim().length < 80}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {analyzingPaper ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {analyzingPaper
                      ? "Building Study Sheet..."
                      : "Analyze Paper for Exam"}
                  </span>
                </button>
              </div>

              {paperError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                  {paperError}
                </div>
              )}
            </div>
          </form>

          {paperBreakdown && (
            <div className="space-y-5 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E4E7] pb-4">
                <h3 className="font-serif text-2xl font-semibold text-[#18181B]">
                  {paperBreakdown.paper_title}
                </h3>
                {paperWiredCount !== null && paperWiredCount > 0 && (
                  <Link
                    href="/graph"
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                  >
                    <Network className="h-3.5 w-3.5" />
                    Wired {paperWiredCount} syllabus links
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-indigo-700">
                    Core Problem
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#27272A]">
                    {paperBreakdown.core_problem}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                    Experimental Setup &amp; Findings
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#27272A]">
                    {paperBreakdown.experimental_setup}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-serif text-lg font-semibold text-[#18181B]">
                  Method &amp; Equations
                </h4>
                <div className="lumina-prose mt-2">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {paperBreakdown.key_method_markdown}
                  </ReactMarkdown>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-amber-900">
                  Hidden Assumptions &amp; Failure Modes
                </h4>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-amber-950">
                  {paperBreakdown.assumptions_and_failure_modes.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              {paperBreakdown.syllabus_links.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-[#52525B]">
                    Connections to IMLC Syllabus
                  </h4>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {paperBreakdown.syllabus_links.map((s, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs"
                      >
                        <div className="font-semibold text-indigo-700">
                          {s.concept_label} ({s.relation})
                        </div>
                        <p className="mt-0.5 text-[#52525B]">{s.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-serif text-xl font-semibold text-[#18181B]">
                  Mock Pre-Final Exam Questions
                </h4>
                <div className="mt-3 space-y-3">
                  {paperBreakdown.exam_questions.map((q, i) => {
                    const isOpen = Boolean(openPaperAnswers[i]);
                    return (
                      <div
                        key={i}
                        className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-4 text-xs"
                      >
                        <p className="font-semibold text-[#18181B]">
                          Q{i + 1}. {q.question}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenPaperAnswers((prev) => ({
                              ...prev,
                              [i]: !prev[i],
                            }))
                          }
                          className="mt-2 inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                          <Eye className="h-3 w-3" />
                          {isOpen ? "Hide Model Answer" : "Reveal Model Answer"}
                        </button>
                        {isOpen && (
                          <div className="mt-3 space-y-2 border-t border-[#E4E4E7] pt-3">
                            <p className="leading-relaxed text-[#27272A]">
                              {q.model_answer}
                            </p>
                            <div className="text-[11px] text-[#52525B]">
                              <strong>Key points examiners look for: </strong>
                              {q.expected_key_points.join(" · ")}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Mistake Journal */}
      {tab === "mistakes" && (
        <div className="mt-6">
          {attempts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-14 text-center">
              <AlertTriangle className="mx-auto h-7 w-7 text-amber-500" />
              <h2 className="mt-3 font-serif text-xl font-semibold text-[#18181B]">
                No graded attempts yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-[#52525B]">
                Solve a problem in the Problem Trainer and click{" "}
                <strong>Grade My Derivation (AI)</strong>—every mistake is logged
                here and weak concepts are pushed straight into your{" "}
                <Link href="/review" className="text-indigo-600 underline">
                  Active Recall queue
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {attempts.map((a) => (
                <article
                  key={a.id}
                  className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                          {ROUND_LABELS[a.round_type] ?? a.round_type}
                        </span>
                        <span className="text-zinc-400">
                          {formatClock(a.time_spent_seconds)} spent
                        </span>
                      </div>
                      <h3 className="mt-1 font-serif text-lg font-semibold text-[#18181B]">
                        <InlineMathText text={a.problem_title} />
                      </h3>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-0.5 text-sm font-bold ${
                        a.score >= 80
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : a.score >= 55
                          ? "border-amber-200 bg-amber-50 text-amber-800"
                          : "border-rose-200 bg-rose-50 text-rose-800"
                      }`}
                    >
                      {a.score}/100
                    </span>
                  </div>

                  {a.mistake_summary && (
                    <p className="mt-2.5 rounded-xl bg-amber-50/70 px-3.5 py-2 text-xs leading-relaxed text-amber-950">
                      <strong>Takeaway: </strong>
                      {a.mistake_summary}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </Wrapper>
  );
}
