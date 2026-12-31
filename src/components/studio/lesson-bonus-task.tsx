"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { InlineMathText } from "@/components/inline-math";
import { getAiRequestHeaders } from "@/lib/client-key";
import {
  getLessonBonusTaskTemplate,
  type DiagnosticAttemptRecord,
  type DiagnosticBenchmark,
  type MiniProjectTemplate,
  type WorkbenchDeliverable,
  type WorkbenchProjectRecord,
} from "@/lib/workbench-catalog";
import type { Lesson } from "@/types/learning";

interface LessonBonusTaskProps {
  topicId: string;
  topicTitle: string;
  lesson: Lesson;
  lessonIndex: number;
  existingProject: WorkbenchProjectRecord | null;
  courseBenchmarks: DiagnosticBenchmark[];
  attempts: DiagnosticAttemptRecord[];
  onProjectSaved: (project: WorkbenchProjectRecord) => void;
  onAttemptSaved: (attempt: DiagnosticAttemptRecord) => void;
  onOpenAllBonusTasks?: () => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function MiniSparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const width = 76;
  const height = 22;
  const padX = 3;
  const padY = 3;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;
  const points = values.map((v, i) => {
    const x = padX + (i / (values.length - 1)) * usableW;
    const clamped = Math.max(0, Math.min(100, v));
    const y = padY + (1 - clamped / 100) * usableH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const delta = values[values.length - 1] - values[0];
  const stroke = delta > 0 ? "#059669" : delta < 0 ? "#E11D48" : "#52525B";
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-label={`Score progression from ${values[0]}% to ${values[values.length - 1]}%`}
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.join(" ")}
      />
    </svg>
  );
}

export function LessonBonusTask({
  topicId,
  topicTitle,
  lesson,
  lessonIndex,
  existingProject,
  courseBenchmarks,
  attempts,
  onProjectSaved,
  onAttemptSaved,
  onOpenAllBonusTasks,
}: LessonBonusTaskProps) {
  const defaultTemplate = useMemo(
    () =>
      getLessonBonusTaskTemplate(
        topicTitle,
        {
          id: lesson.id,
          title: lesson.title,
          objective: lesson.objective,
          key_concepts: Array.isArray(lesson.key_concepts)
            ? lesson.key_concepts
            : [],
        },
        lessonIndex
      ),
    [topicTitle, lesson.id, lesson.title, lesson.objective, lesson.key_concepts, lessonIndex]
  );

  const [mode, setMode] = useState<"task" | "check">("task");
  const [aiTemplate, setAiTemplate] = useState<MiniProjectTemplate | null>(null);
  const [draftingAI, setDraftingAI] = useState(false);

  const activeTemplate = aiTemplate ?? defaultTemplate;

  const [notes, setNotes] = useState(existingProject?.artifact_notes ?? "");
  const [artifactUrl, setArtifactUrl] = useState(existingProject?.artifact_url ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Theory Check state
  const [selectedBenchKey, setSelectedBenchKey] = useState<string>(
    courseBenchmarks[0]?.key ?? ""
  );
  const [testOpen, setTestOpen] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [startedAt, setStartedAt] = useState<number>(0);
  const [submittingTest, setSubmittingTest] = useState(false);
  const [report, setReport] = useState<{
    benchmark: DiagnosticBenchmark;
    attempt: DiagnosticAttemptRecord;
    baselinePct: number | null;
    answers: Record<number, number>;
    nodesUpdated: number;
  } | null>(null);

  const deliverables: WorkbenchDeliverable[] = existingProject
    ? existingProject.deliverables
    : activeTemplate.deliverables.map((text) => ({ text, done: false }));

  const isCompleted = existingProject?.status === "shipped";
  const doneCount = deliverables.filter((d) => d.done).length;

  const createProjectRecord = async (
    nextDeliverables: WorkbenchDeliverable[],
    status: "in_progress" | "shipped"
  ) => {
    const res = await fetch("/api/workbench/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topicId,
        topicTitle,
        templateKey: `lesson-${lesson.id}`,
        title: activeTemplate.title,
        brief: activeTemplate.brief,
        deliverables: nextDeliverables,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Could not save bonus task.");

    let project = json.project as WorkbenchProjectRecord;
    if (status === "shipped" || notes.trim() || artifactUrl.trim()) {
      const patchRes = await fetch("/api/workbench/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: project.id,
          deliverables: nextDeliverables,
          artifactNotes: notes,
          artifactUrl: artifactUrl.trim(),
          status,
        }),
      });
      const patchJson = await patchRes.json();
      if (!patchRes.ok) {
        throw new Error(patchJson.error || "Could not update bonus task.");
      }
      project = patchJson.project as WorkbenchProjectRecord;
    }

    onProjectSaved(project);
  };

  const patchExistingProject = async (payload: {
    deliverables?: WorkbenchDeliverable[];
    artifactNotes?: string;
    artifactUrl?: string;
    status?: "in_progress" | "shipped";
  }) => {
    if (!existingProject) return;
    const res = await fetch("/api/workbench/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: existingProject.id, ...payload }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Could not update bonus task.");
    onProjectSaved(json.project as WorkbenchProjectRecord);
  };

  const handleToggleDeliverable = async (idx: number) => {
    setError(null);
    setSaving(true);
    try {
      const next = deliverables.map((d, i) =>
        i === idx ? { ...d, done: !d.done } : d
      );
      if (!existingProject) {
        await createProjectRecord(next, "in_progress");
      } else {
        await patchExistingProject({ deliverables: next });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save checkbox.");
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteTask = async () => {
    setError(null);
    setSaving(true);
    try {
      if (!existingProject) {
        await createProjectRecord(deliverables, "shipped");
      } else {
        await patchExistingProject({
          deliverables,
          artifactNotes: notes,
          artifactUrl: artifactUrl.trim(),
          status: "shipped",
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete task.");
    } finally {
      setSaving(false);
    }
  };

  const handleReopenTask = async () => {
    if (!existingProject) return;
    setError(null);
    setSaving(true);
    try {
      await patchExistingProject({ status: "in_progress" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reopen task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDraftWithAI = async () => {
    setError(null);
    setDraftingAI(true);
    try {
      const res = await fetch("/api/workbench/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAiRequestHeaders(),
        },
        body: JSON.stringify({
          mode: "project",
          topicTitle,
          context: `Lesson: ${lesson.title}. Objective: ${lesson.objective}`,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not draft a task.");
      setAiTemplate({
        key: `lesson-${lesson.id}`,
        courseMatch: topicTitle,
        category: "Applied Bonus Task",
        estimatedMinutes: json.draft.estimatedMinutes,
        title: json.draft.title,
        brief: json.draft.brief,
        deliverables: json.draft.deliverables,
        successCriteria: json.draft.successCriteria,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI draft failed.");
    } finally {
      setDraftingAI(false);
    }
  };

  // --- Theory Check helpers ---
  const activeBenchmark =
    courseBenchmarks.find((b) => b.key === selectedBenchKey) ??
    courseBenchmarks[0] ??
    null;

  const benchHistory = useMemo(() => {
    if (!activeBenchmark) return [];
    return attempts
      .filter((a) => a.benchmark_key === activeBenchmark.key)
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
  }, [attempts, activeBenchmark]);

  const baselinePct = benchHistory[0]?.percentage ?? null;
  const latestPct =
    benchHistory.length > 0
      ? benchHistory[benchHistory.length - 1].percentage
      : null;
  const deltaPct =
    baselinePct !== null && latestPct !== null && benchHistory.length >= 2
      ? latestPct - baselinePct
      : null;

  const startInlineTest = () => {
    if (!activeBenchmark) return;
    setError(null);
    setReport(null);
    setAnswers({});
    setQIndex(0);
    setStartedAt(Date.now());
    setTestOpen(true);
  };

  const handleSubmitInlineTest = async () => {
    if (!activeBenchmark || submittingTest) return;
    setError(null);
    setSubmittingTest(true);

    let score = 0;
    const weakConcepts: string[] = [];
    const passedConcepts: string[] = [];
    activeBenchmark.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) {
        score++;
        if (!passedConcepts.includes(q.conceptLabel)) {
          passedConcepts.push(q.conceptLabel);
        }
      } else if (!weakConcepts.includes(q.conceptLabel)) {
        weakConcepts.push(q.conceptLabel);
      }
    });

    const durationSeconds = startedAt
      ? Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
      : 0;

    try {
      const res = await fetch("/api/workbench/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          topicTitle,
          benchmarkKey: activeBenchmark.key,
          benchmarkTitle: activeBenchmark.title,
          score,
          total: activeBenchmark.questions.length,
          durationSeconds,
          weakConcepts,
          passedConcepts,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit check.");

      const saved = json.attempt as DiagnosticAttemptRecord;
      onAttemptSaved(saved);
      setReport({
        benchmark: activeBenchmark,
        attempt: saved,
        baselinePct,
        answers,
        nodesUpdated: Number(json.nodesUpdated ?? 0),
      });
      setTestOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmittingTest(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6] p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4D4D8] bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#3F3F46]">
              <ClipboardList className="h-3 w-3 text-indigo-600" />
              Bonus Task · Optional
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3 w-3" />
                Completed
                {existingProject?.shipped_at
                  ? ` · ${formatShortDate(existingProject.shipped_at)}`
                  : ""}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[11px] text-[#71717A]">
              <Clock className="h-3 w-3" />~{activeTemplate.estimatedMinutes}m · 0 API tokens
            </span>
          </div>
          <h3 className="mt-2 font-serif text-xl font-semibold text-[#18181B]">
            {mode === "task"
              ? existingProject?.title ?? activeTemplate.title
              : activeBenchmark?.title ?? "Course Theory Check"}
          </h3>
        </div>

        {courseBenchmarks.length > 0 && (
          <div className="inline-flex shrink-0 rounded-xl border border-[#E4E4E7] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMode("task")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "task"
                  ? "bg-[#18181B] text-white"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              Solve / Build
            </button>
            <button
              type="button"
              onClick={() => setMode("check")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "check"
                  ? "bg-[#18181B] text-white"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              <BarChart3 className="h-3 w-3" />
              Theory Check
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
          {error}
        </div>
      )}

      {/* MODE 1: SOLVE / BUILD */}
      {mode === "task" && (
        <div className="mt-3">
          <p className="text-sm leading-relaxed text-[#52525B]">
            <InlineMathText
              text={existingProject?.brief ?? activeTemplate.brief}
            />
          </p>

          <div className="mt-4 space-y-1.5 rounded-xl border border-[#E4E4E7] bg-white p-3">
            {deliverables.map((item, idx) => (
              <button
                key={`${lesson.id}-bt-${idx}`}
                type="button"
                disabled={saving}
                onClick={() => void handleToggleDeliverable(idx)}
                className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-[#FAF9F6] disabled:opacity-60"
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                    item.done
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-zinc-300 bg-white"
                  }`}
                >
                  {item.done && <Check className="h-3 w-3" />}
                </span>
                <span
                  className={`text-xs leading-relaxed ${
                    item.done ? "text-zinc-400 line-through" : "text-[#27272A]"
                  }`}
                >
                  <InlineMathText text={item.text} />
                </span>
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-[#71717A]">
                Your Solution / Takeaway
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write what you built, solved, or discovered..."
                className="mt-1 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs text-[#18181B] outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-[#71717A]">
                Artifact Link (optional)
              </label>
              <input
                type="url"
                value={artifactUrl}
                onChange={(e) => setArtifactUrl(e.target.value)}
                placeholder="https://github.com/... or Colab / Lichess link"
                className="mt-1 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs text-[#18181B] outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-[#71717A]">
                {doneCount} / {deliverables.length} steps checked
              </span>
              {!existingProject && (
                <button
                  type="button"
                  disabled={draftingAI}
                  onClick={() => void handleDraftWithAI()}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
                  title="Optional: spends 1 Gemini API call only when clicked"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>
                    {draftingAI ? "Drafting..." : "Draft different task (AI)"}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isCompleted ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleReopenTask()}
                  className="rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-semibold text-[#52525B] hover:bg-zinc-50 disabled:opacity-60"
                >
                  Reopen
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleCompleteTask()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{saving ? "Saving..." : "Complete Bonus Task"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: THEORY CHECK */}
      {mode === "check" && activeBenchmark && (
        <div className="mt-4">
          {courseBenchmarks.length > 1 && !testOpen && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {courseBenchmarks.map((b, i) => (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => {
                    setSelectedBenchKey(b.key);
                    setReport(null);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    b.key === activeBenchmark.key
                      ? "border-[#18181B] bg-[#18181B] text-white"
                      : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300"
                  }`}
                >
                  Benchmark {i + 1}
                </button>
              ))}
            </div>
          )}

          {testOpen ? (
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-4">
              {(() => {
                const q = activeBenchmark.questions[qIndex];
                const chosen = answers[qIndex];
                const isLast = qIndex === activeBenchmark.questions.length - 1;
                const answeredCount = Object.keys(answers).length;
                return (
                  <>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#71717A]">
                      <span>
                        Question {qIndex + 1} of {activeBenchmark.questions.length} ·{" "}
                        {q.conceptLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTestOpen(false)}
                        className="text-[#52525B] hover:text-[#18181B]"
                      >
                        Cancel
                      </button>
                    </div>
                    <p className="mt-2 text-sm font-medium leading-relaxed text-[#18181B]">
                      <InlineMathText text={q.prompt} />
                    </p>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [qIndex]: optIdx }))
                            }
                            className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                              selected
                                ? "border-[#18181B] bg-[#18181B] text-white"
                                : "border-[#E4E4E7] bg-[#FAF9F6] text-[#18181B] hover:border-zinc-400"
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold ${
                                selected
                                  ? "border-white bg-white text-[#18181B]"
                                  : "border-zinc-300 text-[#52525B]"
                              }`}
                            >
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="leading-relaxed">
                              <InlineMathText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={qIndex === 0}
                        onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                        className="rounded-lg border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#52525B] disabled:opacity-40"
                      >
                        Previous
                      </button>
                      {!isLast ? (
                        <button
                          type="button"
                          onClick={() =>
                            setQIndex((i) =>
                              Math.min(activeBenchmark.questions.length - 1, i + 1)
                            )
                          }
                          className="rounded-lg bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                        >
                          Next Question
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={
                            submittingTest ||
                            answeredCount < activeBenchmark.questions.length
                          }
                          onClick={() => void handleSubmitInlineTest()}
                          className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          {submittingTest ? "Scoring..." : "Submit Check"}
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          ) : report ? (
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3">
                <div>
                  <span className="font-serif text-2xl font-semibold text-[#18181B]">
                    {report.attempt.score} / {report.attempt.total} (
                    {report.attempt.percentage}%)
                  </span>
                  {report.nodesUpdated > 0 && (
                    <span className="ml-2 text-[11px] text-[#52525B]">
                      · Updated {report.nodesUpdated} Knowledge Net neuron
                      {report.nodesUpdated === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
                {report.baselinePct !== null ? (
                  (() => {
                    const d = report.attempt.percentage - report.baselinePct;
                    return (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          d > 0
                            ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                            : d < 0
                              ? "bg-rose-50 text-rose-800 ring-1 ring-rose-200"
                              : "bg-zinc-100 text-[#3F3F46]"
                        }`}
                      >
                        <TrendingUp className="h-3 w-3" />
                        Baseline {report.baselinePct}% → {report.attempt.percentage}% (
                        {d >= 0 ? `+${d}%` : `${d}%`})
                      </span>
                    );
                  })()
                ) : (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                    Baseline established
                  </span>
                )}
              </div>

              {report.attempt.weak_concepts.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#52525B]">
                    Review next:
                  </span>
                  {report.attempt.weak_concepts.map((c) => (
                    <span
                      key={c}
                      className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 space-y-2">
                {report.benchmark.questions.map((q, idx) => {
                  const correct = report.answers[idx] === q.correctIndex;
                  return (
                    <div
                      key={idx}
                      className={`rounded-lg border px-3 py-2 text-xs ${
                        correct
                          ? "border-emerald-200 bg-emerald-50/40 text-emerald-950"
                          : "border-rose-200 bg-rose-50/40 text-rose-950"
                      }`}
                    >
                      <div className="font-semibold">
                        {idx + 1}. {correct ? "Correct" : "Missed"} — {q.conceptLabel}
                      </div>
                      <p className="mt-0.5 text-[#3F3F46]">
                        <InlineMathText text={q.explanation} />
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={startInlineTest}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Retake Check</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs leading-relaxed text-[#52525B]">
                  {activeBenchmark.subtitle}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  {benchHistory.length === 0 ? (
                    <span className="text-[#71717A]">
                      No attempts yet — set your baseline score now.
                    </span>
                  ) : benchHistory.length === 1 ? (
                    <span className="font-semibold text-[#18181B]">
                      Baseline: {baselinePct}%
                    </span>
                  ) : (
                    <>
                      <span className="text-[#52525B]">
                        Baseline {baselinePct}% →{" "}
                        <strong className="text-[#18181B]">
                          Latest {latestPct}%
                        </strong>
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          (deltaPct ?? 0) > 0
                            ? "bg-emerald-100 text-emerald-800"
                            : (deltaPct ?? 0) < 0
                              ? "bg-rose-100 text-rose-800"
                              : "bg-zinc-100 text-[#3F3F46]"
                        }`}
                      >
                        {(deltaPct ?? 0) >= 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                      </span>
                      <MiniSparkline
                        values={benchHistory.map((h) => h.percentage)}
                      />
                    </>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={startInlineTest}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#18181B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
              >
                <span>
                  {benchHistory.length === 0
                    ? "Start 5-Question Check"
                    : "Retake Check"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {onOpenAllBonusTasks && (
        <div className="mt-4 flex justify-end border-t border-[#E4E4E7] pt-3">
          <button
            type="button"
            onClick={onOpenAllBonusTasks}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#52525B] transition hover:text-[#18181B]"
          >
            <span>View all bonus tasks &amp; benchmarks for this course</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </section>
  );
}
