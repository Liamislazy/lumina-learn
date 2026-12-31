"use client";

import { useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  KeyRound,
  Lightbulb,
  Loader2,
  Network,
  RefreshCw,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from "lucide-react";
import {
  EDGE_RELATION_META,
  type Lesson,
  type LessonBridgeView,
} from "@/types/learning";
import { FeynmanCheck } from "./feynman-check";
import { LessonNotes } from "./lesson-notes";
import { LessonBonusTask } from "./lesson-bonus-task";
import { InlineMathText } from "@/components/inline-math";
import type {
  DiagnosticAttemptRecord,
  DiagnosticBenchmark,
  WorkbenchProjectRecord,
} from "@/lib/workbench-catalog";

interface LessonViewerProps {
  lesson: Lesson | null;
  moduleTitle: string;
  bridges?: LessonBridgeView[];
  loading: boolean;
  error: string | null;
  missingKey: boolean;
  updatingStatus: boolean;
  prevLesson: Lesson | null;
  nextLesson: Lesson | null;
  onGenerate: (force?: boolean) => void;
  onToggleComplete: () => void;
  onNavigateLesson: (lessonId: string) => void;
  onAskTutorAnalogy?: (bridge: LessonBridgeView) => void;
  onAskTutorQuestion?: (prompt: string) => void;
  onNotesSaved?: (lessonId: string, notes: string) => void;
  topicTitle?: string;
  lessonIndex?: number;
  bonusProject?: WorkbenchProjectRecord | null;
  courseBenchmarks?: DiagnosticBenchmark[];
  bonusAttempts?: DiagnosticAttemptRecord[];
  onBonusProjectSaved?: (project: WorkbenchProjectRecord) => void;
  onBonusAttemptSaved?: (attempt: DiagnosticAttemptRecord) => void;
  onOpenAllBonusTasks?: () => void;
}

export function LessonViewer({
  lesson,
  moduleTitle,
  bridges = [],
  loading,
  error,
  missingKey,
  updatingStatus,
  prevLesson,
  nextLesson,
  onGenerate,
  onToggleComplete,
  onNavigateLesson,
  onAskTutorAnalogy,
  onAskTutorQuestion,
  onNotesSaved,
  topicTitle = "",
  lessonIndex = 0,
  bonusProject = null,
  courseBenchmarks = [],
  bonusAttempts = [],
  onBonusProjectSaved,
  onBonusAttemptSaved,
  onOpenAllBonusTasks,
}: LessonViewerProps) {
  const [conceptsOpen, setConceptsOpen] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  if (!lesson) {
    return (
      <div className="flex flex-1 items-center justify-center p-10 text-center text-sm text-[#52525B]">
        Select a lesson from the roadmap to start learning.
      </div>
    );
  }

  const isCompleted = lesson.status === "completed";
  const keyConcepts = Array.isArray(lesson.key_concepts) ? lesson.key_concepts : [];
  const checkQuestions = Array.isArray(lesson.check_questions)
    ? lesson.check_questions
    : [];

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="mx-auto max-w-3xl px-5 py-8 sm:px-10 sm:py-10">
        {/* Lesson Header */}
        <div className="mb-6 border-b border-[#E4E4E7] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#52525B]">
            <span className="uppercase tracking-wider text-indigo-600">
              {moduleTitle}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-zinc-600">
              <Clock className="h-3.5 w-3.5" />
              {lesson.estimated_minutes} min
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#18181B] sm:text-4xl">
            {lesson.title}
          </h1>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-sm text-indigo-950">
            <Target className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div>
              <span className="font-semibold">Goal: </span>
              {lesson.objective}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={updatingStatus}
              onClick={onToggleComplete}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-60 ${
                isCompleted
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "bg-[#18181B] text-white hover:bg-zinc-800"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
            </button>

            {lesson.content_markdown && !loading && (
              <button
                type="button"
                onClick={() => onGenerate(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-medium text-[#52525B] transition hover:border-zinc-300 hover:text-[#18181B]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Regenerate Lesson</span>
              </button>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="space-y-5 py-4">
            <div className="flex items-center gap-2.5 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-sm font-medium text-indigo-800">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Crafting your personalized lesson and quick checks...</span>
            </div>
            <div className="space-y-3 animate-pulse">
              <div className="h-5 w-2/5 rounded bg-zinc-200" />
              <div className="h-4 w-full rounded bg-zinc-100" />
              <div className="h-4 w-11/12 rounded bg-zinc-100" />
              <div className="h-4 w-4/5 rounded bg-zinc-100" />
              <div className="mt-6 h-5 w-1/3 rounded bg-zinc-200" />
              <div className="h-4 w-full rounded bg-zinc-100" />
              <div className="h-4 w-5/6 rounded bg-zinc-100" />
              <div className="h-24 w-full rounded-xl bg-zinc-100" />
            </div>
          </div>
        )}

        {/* Error / Missing Key State */}
        {!loading && error && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex items-start gap-3">
              {missingKey ? (
                <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              ) : (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              )}
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-amber-950">
                  {missingKey
                    ? "Gemini API key required"
                    : "Couldn't generate this lesson"}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-amber-900">
                  {error}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {missingKey && (
                    <Link
                      href="/settings"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-950"
                    >
                      Add Key in Settings
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => onGenerate(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State (before generation) */}
        {!loading && !error && !lesson.content_markdown && (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-[#FAF9F6] px-6 py-12 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-indigo-600" />
            <h3 className="mt-3 font-serif text-xl font-semibold text-[#18181B]">
              Ready to learn this chapter?
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#52525B]">
              Generate a tailored lesson with mental models, worked examples, key
              concepts, and comprehension checks.
            </p>
            <button
              type="button"
              onClick={() => onGenerate(false)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Sparkles className="h-4 w-4" />
              Generate Lesson
            </button>
          </div>
        )}

        {/* Rendered Lesson Content */}
        {!loading && lesson.content_markdown && (
          <>
            <article className="lumina-prose">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {lesson.content_markdown}
              </ReactMarkdown>
            </article>

            {/* Neural Bridges: Transfer Learning */}
            {bridges.length > 0 && (
              <section className="mt-10 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/40 p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
                      <Network className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h2 className="font-serif text-lg font-semibold leading-tight text-[#18181B]">
                        Neural Bridges — Learn Faster from What You Know
                      </h2>
                      <p className="text-[11px] text-[#52525B]">
                        Synapses linking this lesson to related ideas in your Knowledge Net.
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/graph?focus=${bridges[0].targetNodeId}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    Explore in Knowledge Net
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {bridges.map((bridge) => {
                    const meta =
                      EDGE_RELATION_META[bridge.relation] ??
                      EDGE_RELATION_META.related;
                    return (
                      <div
                        key={bridge.edgeId}
                        className="flex flex-col rounded-xl border border-[#E4E4E7] bg-white p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeLight}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-[10px] font-semibold text-zinc-400">
                            {Math.round(bridge.targetMastery * 100)}% mastery
                          </span>
                        </div>

                        <div className="mt-2 text-xs font-semibold text-[#18181B]">
                          {bridge.localLabel}{" "}
                          <span className="font-normal text-zinc-400">↔</span>{" "}
                          <Link
                            href={`/graph?focus=${bridge.targetNodeId}`}
                            className="text-indigo-700 hover:underline"
                          >
                            {bridge.targetLabel}
                          </Link>
                        </div>
                        {bridge.targetTopicTitle && (
                          <div className="text-[10px] font-medium text-zinc-400">
                            from {bridge.targetTopicTitle}
                          </div>
                        )}

                        {bridge.bridgeExplanation && (
                          <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                            {bridge.bridgeExplanation}
                          </p>
                        )}

                        {onAskTutorAnalogy && (
                          <button
                            type="button"
                            onClick={() => onAskTutorAnalogy(bridge)}
                            className="mt-auto inline-flex items-center gap-1 pt-2.5 text-[11px] font-semibold text-amber-700 hover:text-amber-900"
                          >
                            <Zap className="h-3 w-3" />
                            <span>Explain via this analogy</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Key Concepts */}
            {keyConcepts.length > 0 && (
              <section className="mt-10 rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6]">
                <button
                  type="button"
                  onClick={() => setConceptsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left"
                >
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-amber-600" />
                    <h2 className="font-serif text-lg font-semibold text-[#18181B]">
                      Key Concepts ({keyConcepts.length})
                    </h2>
                  </div>
                  {conceptsOpen ? (
                    <ChevronUp className="h-4 w-4 text-zinc-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-zinc-400" />
                  )}
                </button>

                {conceptsOpen && (
                  <div className="grid grid-cols-1 gap-3 border-t border-[#E4E4E7] p-5 sm:grid-cols-2">
                    {keyConcepts.map((kc, idx) => (
                      <div
                        key={`${kc.term}-${idx}`}
                        className="rounded-xl border border-[#E4E4E7] bg-white p-3.5"
                      >
                        <div className="text-sm font-semibold text-indigo-700">
                          <InlineMathText text={kc.term} />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                          <InlineMathText text={kc.explanation} />
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Quick Check Quiz */}
            {checkQuestions.length > 0 && (
              <section className="mt-8 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                      Quick Check
                    </h2>
                    <p className="mt-0.5 text-xs text-[#52525B]">
                      Test your understanding before moving to the next lesson.
                    </p>
                  </div>
                  {(() => {
                    let answered = 0;
                    let correct = 0;
                    checkQuestions.forEach((cq, idx) => {
                      const pick = selectedAnswers[`${lesson.id}-${idx}`];
                      if (pick !== undefined) {
                        answered++;
                        if (pick === cq.correctIndex) correct++;
                      }
                    });
                    if (answered === 0) return null;
                    const allRight =
                      answered === checkQuestions.length &&
                      correct === checkQuestions.length;
                    return (
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            allRight
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-indigo-200 bg-indigo-50 text-indigo-800"
                          }`}
                        >
                          {correct} / {checkQuestions.length} correct
                        </span>
                        {allRight && !isCompleted && (
                          <button
                            type="button"
                            disabled={updatingStatus}
                            onClick={onToggleComplete}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Complete
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="space-y-6">
                  {checkQuestions.map((q, qIdx) => {
                    const qKey = `${lesson.id}-${qIdx}`;
                    const picked = selectedAnswers[qKey];
                    const hasAnswered = picked !== undefined;
                    const isRight = picked === q.correctIndex;

                    return (
                      <div
                        key={qKey}
                        className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-4"
                      >
                        <p className="text-sm font-semibold text-[#18181B]">
                          {qIdx + 1}. <InlineMathText text={q.question} />
                        </p>

                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = picked === optIdx;
                            const correctChoice = optIdx === q.correctIndex;

                            let optionClass =
                              "border-[#E4E4E7] bg-white text-[#27272A] hover:border-indigo-300";
                            if (hasAnswered) {
                              if (correctChoice) {
                                optionClass =
                                  "border-emerald-400 bg-emerald-50 text-emerald-950";
                              } else if (selected && !correctChoice) {
                                optionClass =
                                  "border-rose-400 bg-rose-50 text-rose-950";
                              } else {
                                optionClass =
                                  "border-[#E4E4E7] bg-white/60 text-zinc-400";
                              }
                            }

                            return (
                              <button
                                key={`${qKey}-${optIdx}`}
                                type="button"
                                onClick={() =>
                                  setSelectedAnswers((prev) => ({
                                    ...prev,
                                    [qKey]: optIdx,
                                  }))
                                }
                                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${optionClass}`}
                              >
                                <span>
                                  <InlineMathText text={opt} />
                                </span>
                                {hasAnswered && correctChoice && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                )}
                                {hasAnswered && selected && !correctChoice && (
                                  <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {hasAnswered && (
                          <div
                            className={`mt-3 space-y-2 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                              isRight
                                ? "bg-emerald-100/70 text-emerald-900"
                                : "bg-amber-100/70 text-amber-950"
                            }`}
                          >
                            <div>
                              <span className="font-semibold">
                                {isRight ? "Spot on! " : "Not quite — "}
                              </span>
                              <InlineMathText text={q.explanation} />
                            </div>
                            {!isRight && onAskTutorQuestion && (
                              <button
                                type="button"
                                onClick={() =>
                                  onAskTutorQuestion(
                                    `I missed this Quick Check question on "${lesson.title}": "${q.question}" — I picked "${q.options[picked]}" instead of "${q.options[q.correctIndex]}". Can you explain why the right answer works and clear up my misconception?`
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-300 hover:bg-white"
                              >
                                <Zap className="h-3 w-3" />
                                Ask Tutor why
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
            {/* Feynman Explain-It-Back */}
            <FeynmanCheck
              key={`feynman-${lesson.id}`}
              conceptLabel={lesson.title}
              conceptSummary={lesson.objective}
              lessonContext={lesson.content_markdown}
              topicId={lesson.topic_id}
            />

            {/* Per-Lesson Study Notes */}
            <LessonNotes
              key={`notes-${lesson.id}`}
              lessonId={lesson.id}
              initialNotes={lesson.personal_notes ?? ""}
              onSaved={(nextNotes) => onNotesSaved?.(lesson.id, nextNotes)}
            />

            {/* Inline Bonus Task (Optional mini-project or theory check) */}
            {onBonusProjectSaved && onBonusAttemptSaved && (
              <LessonBonusTask
                key={`bonus-${lesson.id}`}
                topicId={lesson.topic_id}
                topicTitle={topicTitle}
                lesson={lesson}
                lessonIndex={lessonIndex}
                existingProject={bonusProject}
                courseBenchmarks={courseBenchmarks}
                attempts={bonusAttempts}
                onProjectSaved={onBonusProjectSaved}
                onAttemptSaved={onBonusAttemptSaved}
                onOpenAllBonusTasks={onOpenAllBonusTasks}
              />
            )}
          </>
        )}

        {/* Bottom Navigation */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[#E4E4E7] pt-6 sm:flex-row sm:items-center sm:justify-between">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => onNavigateLesson(prevLesson.id)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-left text-xs font-medium text-[#52525B] transition hover:border-zinc-300 hover:text-[#18181B]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wide text-zinc-400">
                  Previous
                </div>
                <div className="max-w-[200px] truncate font-semibold text-[#18181B]">
                  {prevLesson.title}
                </div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextLesson && (
            <button
              type="button"
              onClick={() => onNavigateLesson(nextLesson.id)}
              className="inline-flex items-center justify-end gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-right text-xs font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wide text-indigo-200">
                  Next Lesson
                </div>
                <div className="max-w-[200px] truncate font-semibold">
                  {nextLesson.title}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
