"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { InlineMathText } from "@/components/inline-math";
import { getAiRequestHeaders } from "@/lib/client-key";
import {
  formatDurationCompact,
  getCourseTemplates,
  type DiagnosticAttemptRecord,
  type DiagnosticBenchmark,
  type MiniProjectTemplate,
  type WorkbenchDeliverable,
  type WorkbenchProjectRecord,
} from "@/lib/workbench-catalog";

interface CourseBonusTasksProps {
  topicId: string;
  topicTitle: string;
  projects: WorkbenchProjectRecord[];
  attempts: DiagnosticAttemptRecord[];
  benchmarks: DiagnosticBenchmark[];
  onProjectCreated: (project: WorkbenchProjectRecord) => void;
  onProjectUpdated: (project: WorkbenchProjectRecord) => void;
  onProjectDeleted: (id: string) => void;
  onAttemptSaved: (attempt: DiagnosticAttemptRecord) => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const width = 90;
  const height = 26;
  const pad = 4;
  const usableW = width - pad * 2;
  const usableH = height - pad * 2;
  const points = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * usableW;
    const clamped = Math.max(0, Math.min(100, v));
    const y = pad + (1 - clamped / 100) * usableH;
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
    >
      <line
        x1={pad}
        y1={height / 2}
        x2={width - pad}
        y2={height / 2}
        stroke="#E4E4E7"
        strokeDasharray="2 2"
        strokeWidth="1"
      />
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

export function CourseBonusTasks({
  topicId,
  topicTitle,
  projects,
  attempts,
  benchmarks: initialBenchmarks,
  onProjectCreated,
  onProjectUpdated,
  onProjectDeleted,
  onAttemptSaved,
}: CourseBonusTasksProps) {
  const [benchmarks, setBenchmarks] =
    useState<DiagnosticBenchmark[]>(initialBenchmarks);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedLog, setCopiedLog] = useState(false);

  const [draftUrls, setDraftUrls] = useState<Record<string, string>>(() =>
    Object.fromEntries(projects.map((p) => [p.id, p.artifact_url ?? ""]))
  );
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(projects.map((p) => [p.id, p.artifact_notes ?? ""]))
  );

  // Custom task form
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customBrief, setCustomBrief] = useState("");
  const [customDeliverables, setCustomDeliverables] = useState("");
  const [generatingAI, setGeneratingAI] = useState<"project" | "benchmark" | null>(
    null
  );

  // Active benchmark test
  const [activeBench, setActiveBench] = useState<DiagnosticBenchmark | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [startedAt, setStartedAt] = useState(0);
  const [submittingTest, setSubmittingTest] = useState(false);
  const [report, setReport] = useState<{
    benchmark: DiagnosticBenchmark;
    attempt: DiagnosticAttemptRecord;
    baselinePct: number | null;
    answers: Record<number, number>;
    nodesUpdated: number;
  } | null>(null);

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status !== "shipped"),
    [projects]
  );
  const shippedProjects = useMemo(
    () => projects.filter((p) => p.status === "shipped"),
    [projects]
  );

  const starterTemplates = useMemo(() => {
    const usedKeys = new Set(projects.map((p) => p.template_key).filter(Boolean));
    return getCourseTemplates(topicTitle).filter((t) => !usedKeys.has(t.key));
  }, [topicTitle, projects]);

  const attemptsByBench = useMemo(() => {
    const map = new Map<string, DiagnosticAttemptRecord[]>();
    const asc = [...attempts].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    for (const att of asc) {
      const list = map.get(att.benchmark_key) ?? [];
      list.push(att);
      map.set(att.benchmark_key, list);
    }
    return map;
  }, [attempts]);

  const scoreSummary = useMemo(() => {
    const deltas: number[] = [];
    for (const list of attemptsByBench.values()) {
      if (list.length >= 2) {
        deltas.push(list[list.length - 1].percentage - list[0].percentage);
      }
    }
    if (deltas.length > 0) {
      const avg = Math.round(deltas.reduce((s, d) => s + d, 0) / deltas.length);
      return { label: `${avg >= 0 ? "+" : ""}${avg}%`, sub: `${deltas.length} retaken` };
    }
    if (attempts.length > 0) {
      const avg = Math.round(
        attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length
      );
      return { label: `${avg}%`, sub: "baseline set" };
    }
    return { label: "—", sub: "no checks yet" };
  }, [attemptsByBench, attempts]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 3000);
  };

  const handleStartTemplate = async (tpl: MiniProjectTemplate) => {
    setError(null);
    setBusyId(tpl.key);
    try {
      const res = await fetch("/api/workbench/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          topicTitle,
          templateKey: tpl.key,
          title: tpl.title,
          brief: tpl.brief,
          deliverables: tpl.deliverables.map((text) => ({ text, done: false })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not add bonus task.");
      const created = json.project as WorkbenchProjectRecord;
      onProjectCreated(created);
      setDraftUrls((prev) => ({ ...prev, [created.id]: "" }));
      setDraftNotes((prev) => ({ ...prev, [created.id]: "" }));
      showNotice(`Added "${created.title}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start task.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const items = customDeliverables
      .split("\n")
      .map((l) => l.replace(/^[-*\[\]xX\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((text) => ({ text, done: false }));
    if (!customTitle.trim() || !customBrief.trim() || items.length === 0) {
      setError("Enter a title, brief, and at least one step.");
      return;
    }
    setBusyId("custom");
    try {
      const res = await fetch("/api/workbench/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          topicTitle,
          templateKey: null,
          title: customTitle.trim(),
          brief: customBrief.trim(),
          deliverables: items,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create task.");
      const created = json.project as WorkbenchProjectRecord;
      onProjectCreated(created);
      setCustomTitle("");
      setCustomBrief("");
      setCustomDeliverables("");
      setShowCustomForm(false);
      showNotice(`Created "${created.title}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task.");
    } finally {
      setBusyId(null);
    }
  };

  const handlePatch = async (
    id: string,
    payload: {
      deliverables?: WorkbenchDeliverable[];
      artifactUrl?: string;
      artifactNotes?: string;
      status?: "in_progress" | "shipped";
    }
  ) => {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch("/api/workbench/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed.");
      onProjectUpdated(json.project as WorkbenchProjectRecord);
      if (payload.status === "shipped") {
        showNotice("Marked bonus task as completed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(
        `/api/workbench/projects?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete task.");
      onProjectDeleted(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDraftAI = async (mode: "project" | "benchmark") => {
    setError(null);
    setGeneratingAI(mode);
    try {
      const res = await fetch("/api/workbench/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAiRequestHeaders(),
        },
        body: JSON.stringify({ mode, topicTitle }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "AI generation failed.");

      if (mode === "project") {
        setShowCustomForm(true);
        setCustomTitle(json.draft.title);
        setCustomBrief(json.draft.brief);
        setCustomDeliverables(json.draft.deliverables.join("\n"));
        showNotice("Draft ready — review and save.");
      } else {
        const b: DiagnosticBenchmark = {
          key: `ai-${Date.now()}`,
          courseMatch: topicTitle,
          topicId,
          topicTitle,
          title: json.benchmark.title,
          subtitle: json.benchmark.subtitle,
          source: "ai",
          questions: json.benchmark.questions,
        };
        setBenchmarks((prev) => [b, ...prev]);
        setReport(null);
        setAnswers({});
        setQIndex(0);
        setStartedAt(Date.now());
        setActiveBench(b);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI generation failed.");
    } finally {
      setGeneratingAI(null);
    }
  };

  const handleSubmitBench = async () => {
    if (!activeBench || submittingTest) return;
    setError(null);
    setSubmittingTest(true);

    let score = 0;
    const weakConcepts: string[] = [];
    const passedConcepts: string[] = [];
    activeBench.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) {
        score++;
        if (!passedConcepts.includes(q.conceptLabel)) {
          passedConcepts.push(q.conceptLabel);
        }
      } else if (!weakConcepts.includes(q.conceptLabel)) {
        weakConcepts.push(q.conceptLabel);
      }
    });

    const prior = attemptsByBench.get(activeBench.key) ?? [];
    const baselinePct = prior[0]?.percentage ?? null;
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
          benchmarkKey: activeBench.key,
          benchmarkTitle: activeBench.title,
          score,
          total: activeBench.questions.length,
          durationSeconds,
          weakConcepts,
          passedConcepts,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit benchmark.");
      const saved = json.attempt as DiagnosticAttemptRecord;
      onAttemptSaved(saved);
      setReport({
        benchmark: activeBench,
        attempt: saved,
        baselinePct,
        answers,
        nodesUpdated: Number(json.nodesUpdated ?? 0),
      });
      setActiveBench(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submit failed.");
    } finally {
      setSubmittingTest(false);
    }
  };

  const handleCopyMarkdown = async () => {
    const lines = [`# ${topicTitle} — Bonus Tasks Log`, ""];
    for (const p of shippedProjects) {
      lines.push(`## ${p.title}`);
      if (p.shipped_at) lines.push(`- Completed: ${formatShortDate(p.shipped_at)}`);
      if (p.artifact_url) lines.push(`- Artifact: ${p.artifact_url}`);
      if (p.artifact_notes) lines.push(`- Notes: ${p.artifact_notes}`);
      lines.push("");
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedLog(true);
      setTimeout(() => setCopiedLog(false), 2000);
    } catch {
      setError("Could not copy to clipboard.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#18181B]">
          Bonus Tasks &amp; Theory Checks
        </h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Optional hands-on mini-projects, practice problems, and short diagnostic checks for{" "}
          <strong className="text-[#18181B]">{topicTitle}</strong>.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#71717A]">
            Completed Tasks
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-semibold text-[#18181B]">
              {shippedProjects.length}
            </span>
            <span className="text-xs text-[#52525B]">shipped for this course</span>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#71717A]">
            In Progress
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-semibold text-[#18181B]">
              {activeProjects.length}
            </span>
            <span className="text-xs text-[#52525B]">active right now</span>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#71717A]">
            Theory Check Gain
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-semibold text-emerald-700">
              {scoreSummary.label}
            </span>
            <span className="text-xs text-[#52525B]">{scoreSummary.sub}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900">
          {error}
        </div>
      )}
      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          {notice}
        </div>
      )}

      {/* Active & Starter Tasks */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-[#18181B]">
            Applied Tasks ({activeProjects.length} active)
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-zinc-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Custom Bonus Task</span>
            </button>
            <button
              type="button"
              disabled={generatingAI !== null}
              onClick={() => void handleDraftAI("project")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {generatingAI === "project" ? "Drafting..." : "Draft with AI"}
              </span>
            </button>
          </div>
        </div>

        {showCustomForm && (
          <form
            onSubmit={(e) => void handleCreateCustom(e)}
            className="rounded-2xl border border-[#E4E4E7] bg-white p-5"
          >
            <div className="grid grid-cols-1 gap-3">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Task title (e.g., Implement mini-batch SGD in NumPy)"
                className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
              <textarea
                rows={2}
                value={customBrief}
                onChange={(e) => setCustomBrief(e.target.value)}
                placeholder="Short problem statement or mini-project brief..."
                className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
              <textarea
                rows={3}
                value={customDeliverables}
                onChange={(e) => setCustomDeliverables(e.target.value)}
                placeholder={"Deliverable steps (one per line)"}
                className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="rounded-xl border border-[#E4E4E7] px-3.5 py-1.5 text-xs font-semibold text-[#52525B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === "custom"}
                className="rounded-xl bg-[#18181B] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Save Task
              </button>
            </div>
          </form>
        )}

        {activeProjects.map((p) => {
          const isBusy = busyId === p.id;
          const urlVal = draftUrls[p.id] ?? p.artifact_url ?? "";
          const notesVal = draftNotes[p.id] ?? p.artifact_notes ?? "";
          return (
            <article
              key={p.id}
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#18181B]">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                    <InlineMathText text={p.brief} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(p.id)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Delete ${p.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 space-y-1.5 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3">
                {p.deliverables.map((d, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      const next = p.deliverables.map((x, i) =>
                        i === idx ? { ...x, done: !x.done } : x
                      );
                      void handlePatch(p.id, { deliverables: next });
                    }}
                    className="flex w-full items-start gap-2 rounded-lg px-2 py-1 text-left text-xs hover:bg-white"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        d.done
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-zinc-300 bg-white"
                      }`}
                    >
                      {d.done && <Check className="h-3 w-3" />}
                    </span>
                    <span className={d.done ? "text-zinc-400 line-through" : "text-[#27272A]"}>
                      <InlineMathText text={d.text} />
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="url"
                  value={urlVal}
                  onChange={(e) =>
                    setDraftUrls((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  placeholder="Artifact URL (optional)"
                  className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                />
                <input
                  type="text"
                  value={notesVal}
                  onChange={(e) =>
                    setDraftNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  placeholder="Key result or reflection..."
                  className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    void handlePatch(p.id, {
                      artifactUrl: urlVal,
                      artifactNotes: notesVal,
                      status: "shipped",
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Mark Completed</span>
                </button>
              </div>
            </article>
          );
        })}

        {starterTemplates.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {starterTemplates.map((tpl) => (
              <article
                key={tpl.key}
                className="flex flex-col rounded-2xl border border-[#E4E4E7] bg-white p-4"
              >
                <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                  <span>Starter · 0 API tokens</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {tpl.estimatedMinutes}m
                  </span>
                </div>
                <h3 className="mt-1.5 font-serif text-base font-semibold text-[#18181B]">
                  {tpl.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  <InlineMathText text={tpl.brief} />
                </p>
                <button
                  type="button"
                  disabled={busyId === tpl.key}
                  onClick={() => void handleStartTemplate(tpl)}
                  className="mt-auto inline-flex items-center justify-center gap-1 rounded-xl bg-[#18181B] px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                  style={{ marginTop: "1rem" }}
                >
                  <span>Start Task</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Theory Benchmarks */}
      <section className="mt-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#18181B]">
              Theory Benchmarks
            </h2>
            <p className="text-xs text-[#52525B]">
              Repeatable 5-question diagnostics to confirm you are genuinely improving.
            </p>
          </div>
          <button
            type="button"
            disabled={generatingAI !== null}
            onClick={() => void handleDraftAI("benchmark")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {generatingAI === "benchmark"
                ? "Generating..."
                : "Generate Fresh Test (AI)"}
            </span>
          </button>
        </div>

        {activeBench ? (
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
            {(() => {
              const q = activeBench.questions[qIndex];
              const isLast = qIndex === activeBench.questions.length - 1;
              return (
                <>
                  <div className="flex items-center justify-between text-xs text-[#71717A]">
                    <span>
                      Question {qIndex + 1} of {activeBench.questions.length} ·{" "}
                      {q.conceptLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveBench(null)}
                      className="text-[#52525B] hover:text-[#18181B]"
                    >
                      Exit
                    </button>
                  </div>
                  <p className="mt-3 text-base font-medium text-[#18181B]">
                    <InlineMathText text={q.prompt} />
                  </p>
                  <div className="mt-4 space-y-2">
                    {q.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [qIndex]: idx }))
                        }
                        className={`flex w-full items-start gap-2.5 rounded-xl border px-4 py-2.5 text-left text-sm ${
                          answers[qIndex] === idx
                            ? "border-[#18181B] bg-[#18181B] text-white"
                            : "border-[#E4E4E7] bg-[#FAF9F6] text-[#18181B]"
                        }`}
                      >
                        <span className="font-semibold">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>
                          <InlineMathText text={opt} />
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-between">
                    <button
                      type="button"
                      disabled={qIndex === 0}
                      onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                      className="rounded-xl border border-[#E4E4E7] px-3.5 py-1.5 text-xs font-semibold text-[#52525B] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    {!isLast ? (
                      <button
                        type="button"
                        onClick={() =>
                          setQIndex((i) =>
                            Math.min(activeBench.questions.length - 1, i + 1)
                          )
                        }
                        className="rounded-xl bg-[#18181B] px-4 py-1.5 text-xs font-semibold text-white"
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={
                          submittingTest ||
                          Object.keys(answers).length < activeBench.questions.length
                        }
                        onClick={() => void handleSubmitBench()}
                        className="rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {submittingTest ? "Scoring..." : "Submit Benchmark"}
                      </button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        ) : (
          <>
            {report && (
              <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-serif text-2xl font-semibold text-[#18181B]">
                    {report.attempt.score}/{report.attempt.total} (
                    {report.attempt.percentage}%)
                  </div>
                  {report.baselinePct !== null && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Baseline {report.baselinePct}% → {report.attempt.percentage}% (
                      {report.attempt.percentage - report.baselinePct >= 0 ? "+" : ""}
                      {report.attempt.percentage - report.baselinePct}%)
                    </span>
                  )}
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveBench(report.benchmark);
                      setReport(null);
                      setAnswers({});
                      setQIndex(0);
                      setStartedAt(Date.now());
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retake
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {benchmarks.map((b) => {
                const list = attemptsByBench.get(b.key) ?? [];
                const base = list[0]?.percentage ?? null;
                const latest =
                  list.length > 0 ? list[list.length - 1].percentage : null;
                const delta =
                  base !== null && latest !== null && list.length >= 2
                    ? latest - base
                    : null;
                return (
                  <article
                    key={b.key}
                    className="flex flex-col rounded-2xl border border-[#E4E4E7] bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[#71717A]">
                          {b.questions.length} questions ·{" "}
                          {b.source === "ai" ? "AI generated" : "0 API tokens"}
                        </div>
                        <h3 className="mt-1 font-serif text-lg font-semibold text-[#18181B]">
                          {b.title}
                        </h3>
                      </div>
                      {list.length >= 2 && (
                        <Sparkline values={list.map((h) => h.percentage)} />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#52525B]">{b.subtitle}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs">
                      {list.length === 0 ? (
                        <span className="text-[#71717A]">No attempts yet</span>
                      ) : list.length === 1 ? (
                        <span className="font-semibold text-[#18181B]">
                          Baseline: {base}%
                        </span>
                      ) : (
                        <>
                          <span>
                            Baseline {base}% → <strong>Latest {latest}%</strong>
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              (delta ?? 0) > 0
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-zinc-200 text-[#3F3F46]"
                            }`}
                          >
                            {(delta ?? 0) >= 0 ? `+${delta}%` : `${delta}%`}
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBench(b);
                        setReport(null);
                        setAnswers({});
                        setQIndex(0);
                        setStartedAt(Date.now());
                      }}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#18181B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      <span>
                        {list.length === 0 ? "Start Benchmark" : "Retake Check"}
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Completed Log */}
      {shippedProjects.length > 0 && (
        <section className="mt-10 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#18181B]">
              Completed Bonus Tasks ({shippedProjects.length})
            </h2>
            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-zinc-50"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copiedLog ? "Copied" : "Copy Markdown"}</span>
            </button>
          </div>
          {shippedProjects.map((p) => (
            <article
              key={p.id}
              className="rounded-2xl border border-[#E4E4E7] bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-[#71717A]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3 w-3" />
                      Completed
                    </span>
                    {p.shipped_at && <span>{formatShortDate(p.shipped_at)}</span>}
                  </div>
                  <h3 className="mt-1 font-serif text-base font-semibold text-[#18181B]">
                    {p.title}
                  </h3>
                  {p.artifact_notes && (
                    <p className="mt-1 text-xs text-[#3F3F46]">
                      {p.artifact_notes}
                    </p>
                  )}
                  {p.artifact_url && (
                    <a
                      href={p.artifact_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Open artifact
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handlePatch(p.id, { status: "in_progress" })}
                  className="rounded-lg border border-[#E4E4E7] px-2.5 py-1 text-[11px] text-[#52525B]"
                >
                  Reopen
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
      {attempts.length > 0 && (
        <section className="mt-8 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#71717A]">
            Recent Benchmark Runs
          </h3>
          {attempts.slice(0, 6).map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs"
            >
              <span className="font-medium text-[#18181B]">{a.benchmark_title}</span>
              <span className="text-[#52525B]">
                <strong>{a.percentage}%</strong> ({a.score}/{a.total}) ·{" "}
                {formatDurationCompact(a.duration_seconds)} ·{" "}
                {formatShortDate(a.created_at)}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
