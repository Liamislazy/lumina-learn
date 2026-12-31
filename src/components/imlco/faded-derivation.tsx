"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  IMLCO_FADED_DERIVATIONS,
  checkDerivationStep,
} from "@/lib/imlco-derivations";
import { IMLCO_PILLARS, type ImlcoPillarId } from "@/lib/imlco-syllabus";

interface FadedDerivationProps {
  initialPillar?: ImlcoPillarId;
}

export function FadedDerivation({ initialPillar }: FadedDerivationProps) {
  const defaultIdx = initialPillar
    ? Math.max(
        0,
        IMLCO_FADED_DERIVATIONS.findIndex((d) => d.pillar === initialPillar)
      )
    : 0;
  const [selectedId, setSelectedId] = useState(
    IMLCO_FADED_DERIVATIONS[defaultIdx].id
  );
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [wrongMsg, setWrongMsg] = useState<Record<string, boolean>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const active =
    IMLCO_FADED_DERIVATIONS.find((d) => d.id === selectedId) ??
    IMLCO_FADED_DERIVATIONS[0];

  const keyFor = (stepId: string) => `${active.id}:${stepId}`;

  const completedCount = active.steps.filter(
    (s) => solved[keyFor(s.id)] || revealed[keyFor(s.id)]
  ).length;

  function handleResetCurrent() {
    setInputs((prev) => {
      const next = { ...prev };
      for (const s of active.steps) delete next[keyFor(s.id)];
      return next;
    });
    setSolved((prev) => {
      const next = { ...prev };
      for (const s of active.steps) delete next[keyFor(s.id)];
      return next;
    });
    setWrongMsg((prev) => {
      const next = { ...prev };
      for (const s of active.steps) delete next[keyFor(s.id)];
      return next;
    });
    setShownHints((prev) => {
      const next = { ...prev };
      for (const s of active.steps) delete next[keyFor(s.id)];
      return next;
    });
    setRevealed((prev) => {
      const next = { ...prev };
      for (const s of active.steps) delete next[keyFor(s.id)];
      return next;
    });
  }

  function handleCheckStep(stepIdx: number) {
    const step = active.steps[stepIdx];
    const k = keyFor(step.id);
    const ok = checkDerivationStep(step, inputs[k] ?? "");
    if (ok) {
      setSolved((prev) => ({ ...prev, [k]: true }));
      setWrongMsg((prev) => ({ ...prev, [k]: false }));
    } else {
      setWrongMsg((prev) => ({ ...prev, [k]: true }));
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Selector Sidebar */}
      <aside className="space-y-2 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs lg:col-span-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Faded Guidance (0 tokens)</span>
        </div>
        <h3 className="font-serif text-lg font-semibold text-[#18181B]">
          Guided Derivations
        </h3>
        <p className="text-[11px] text-[#52525B]">
          Bridge worked examples to solo exam speed by filling one step at a time.
        </p>
        <div className="mt-3 space-y-1.5">
          {IMLCO_FADED_DERIVATIONS.map((d) => {
            const pillar = IMLCO_PILLARS.find((p) => p.id === d.pillar);
            const done = d.steps.filter(
              (s) => solved[`${d.id}:${s.id}`] || revealed[`${d.id}:${s.id}`]
            ).length;
            const isSelected = d.id === active.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                className={`block w-full rounded-xl border px-3 py-2.5 text-left transition ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/70 text-indigo-950"
                    : "border-[#E4E4E7] bg-[#FAF9F6] text-[#27272A] hover:border-zinc-300"
                }`}
              >
                <div className="text-xs font-semibold">{d.title}</div>
                <div className="mt-0.5 flex items-center justify-between text-[10px] text-zinc-500">
                  <span>{pillar?.shortTitle ?? d.pillar}</span>
                  <span>
                    {done}/{d.steps.length} steps
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Active Guided Derivation */}
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E4E7] pb-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#18181B]">
              {active.title}
            </h2>
            <div className="mt-1 text-xs text-[#52525B]">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{ p: ({ children }) => <>{children}</> }}
              >
                {active.goalMarkdown}
              </ReactMarkdown>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetCurrent}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] hover:border-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 flex items-center gap-3 text-xs">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{
                width: `${(completedCount / active.steps.length) * 100}%`,
              }}
            />
          </div>
          <span className="font-mono font-semibold text-zinc-600">
            {completedCount}/{active.steps.length} complete
          </span>
        </div>

        {/* Setup */}
        <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-sm text-indigo-950">
          <ReactMarkdown
            remarkPlugins={[remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{ p: ({ children }) => <>{children}</> }}
          >
            {active.setupMarkdown}
          </ReactMarkdown>
        </div>

        {/* Steps */}
        <div className="mt-5 space-y-4">
          {active.steps.map((step, idx) => {
            const k = keyFor(step.id);
            const isSolved = Boolean(solved[k]);
            const isRevealed = Boolean(revealed[k]);
            const isDone = isSolved || isRevealed;
            const prevDone =
              idx === 0 ||
              Boolean(solved[keyFor(active.steps[idx - 1].id)]) ||
              Boolean(revealed[keyFor(active.steps[idx - 1].id)]);
            const showHint = Boolean(shownHints[k]);
            const isWrong = Boolean(wrongMsg[k]);

            return (
              <div
                key={step.id}
                className={`rounded-xl border p-4 transition ${
                  isDone
                    ? "border-emerald-200 bg-emerald-50/40"
                    : prevDone
                    ? "border-[#E4E4E7] bg-[#FAF9F6]"
                    : "border-dashed border-zinc-200 bg-zinc-50/50 opacity-65"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#18181B]">
                    {step.label}
                  </div>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isSolved ? "Verified" : "Revealed"}
                    </span>
                  )}
                </div>

                <div className="mt-2 text-xs text-[#27272A]">
                  <ReactMarkdown
                    remarkPlugins={[remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={{ p: ({ children }) => <>{children}</> }}
                  >
                    {step.promptMarkdown}
                  </ReactMarkdown>
                </div>

                {!isDone && prevDone && (
                  <div className="mt-3 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={inputs[k] ?? ""}
                        onChange={(e) => {
                          setInputs((prev) => ({ ...prev, [k]: e.target.value }));
                          setWrongMsg((prev) => ({ ...prev, [k]: false }));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleCheckStep(idx);
                          }
                        }}
                        placeholder={step.placeholder}
                        className="min-w-[180px] flex-1 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 font-mono text-xs text-[#18181B] outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleCheckStep(idx)}
                        className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Check Step
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setShownHints((prev) => ({ ...prev, [k]: true }))
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        <Lightbulb className="h-3 w-3" />
                        Hint
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealed((prev) => ({ ...prev, [k]: true }))
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-[#52525B] hover:border-zinc-300"
                      >
                        <Eye className="h-3 w-3" />
                        Reveal
                      </button>
                    </div>
                    {isWrong && (
                      <p className="text-[11px] font-medium text-amber-800">
                        Not quite matching yet — try simplifying notation (e.g. `y_hat`, `lambda*theta`, or click Hint).
                      </p>
                    )}
                    {showHint && (
                      <div className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
                        <strong>Hint: </strong>
                        <ReactMarkdown
                          remarkPlugins={[remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                          components={{ p: ({ children }) => <>{children}</> }}
                        >
                          {step.hint}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}

                {isDone && (
                  <div className="mt-2.5 rounded-lg bg-white px-3 py-2 text-xs text-emerald-950 ring-1 ring-emerald-200">
                    <ReactMarkdown
                      remarkPlugins={[remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                      components={{ p: ({ children }) => <>{children}</> }}
                    >
                      {step.solutionMarkdown}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
