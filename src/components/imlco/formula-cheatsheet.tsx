"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Award, CheckCircle2, Eye, EyeOff, RotateCcw } from "lucide-react";
import { IMLCO_PILLARS, type ImlcoPillarId } from "@/lib/imlco-syllabus";

export function FormulaCheatsheet() {
  const [filterPillar, setFilterPillar] = useState<ImlcoPillarId | "all">("all");
  const [blindMode, setBlindMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const formulaEntries = useMemo(() => {
    const out: Array<{
      id: string;
      pillarId: ImlcoPillarId;
      pillarShort: string;
      label: string;
      formula: string;
      summary: string;
    }> = [];
    for (const p of IMLCO_PILLARS) {
      for (const c of p.concepts) {
        if (!c.formula) continue;
        out.push({
          id: `${p.id}:${c.label}`,
          pillarId: p.id,
          pillarShort: p.shortTitle,
          label: c.label,
          formula: c.formula,
          summary: c.summary,
        });
      }
    }
    return out;
  }, []);

  const visibleEntries =
    filterPillar === "all"
      ? formulaEntries
      : formulaEntries.filter((e) => e.pillarId === filterPillar);

  const recalledCount = visibleEntries.filter((e) => revealedIds[e.id]).length;

  function toggleBlindMode() {
    setBlindMode((prev) => {
      const next = !prev;
      if (next) setRevealedIds({});
      return next;
    });
  }

  return (
    <section className="space-y-4">
      {/* Official Division Benchmarks Strip */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-white to-amber-50/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-800">
          <Award className="h-4 w-4 text-indigo-600" />
          <span>Official IMLC Competition Benchmarks</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5">
            <div className="font-semibold text-[#18181B]">Qualification (5 probs · 25 pts)</div>
            <p className="mt-0.5 text-[11px] text-[#52525B]">
              Junior <strong>15/25</strong> · Youth <strong>17/25</strong> · Senior{" "}
              <strong>20/25</strong>
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5">
            <div className="font-semibold text-[#18181B]">Pre-Final (3 probs · 60 min)</div>
            <p className="mt-0.5 text-[11px] text-[#52525B]">
              1 Basic + 1 Advanced + <strong>1 Research Paper</strong> problem
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5">
            <div className="font-semibold text-[#18181B]">Final Round (~20 Qs)</div>
            <p className="mt-0.5 text-[11px] text-[#52525B]">
              Forward-only · 1-pt MCQs (60s) &amp; 2-pt Short Answers (90s)
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Formula Cheat-Sheet */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#18181B]">
              Formula Cheat-Sheet &amp; Blind Recall ({visibleEntries.length})
            </h2>
            <p className="text-xs text-[#52525B]">
              Switch on Blind Recall Mode to hide equations and test pure memory before peeking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {blindMode && (
              <>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {recalledCount}/{visibleEntries.length} revealed
                </span>
                <button
                  type="button"
                  onClick={() => setRevealedIds({})}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] hover:border-zinc-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Hide All
                </button>
              </>
            )}
            <button
              type="button"
              onClick={toggleBlindMode}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                blindMode
                  ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  : "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
              }`}
            >
              {blindMode ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Exit Blind Recall
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Blind Recall Mode
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pillar Filter Chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterPillar("all")}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
              filterPillar === "all"
                ? "border-indigo-500 bg-indigo-600 text-white"
                : "border-[#E4E4E7] bg-[#FAF9F6] text-[#52525B] hover:border-zinc-300"
            }`}
          >
            All ({formulaEntries.length})
          </button>
          {IMLCO_PILLARS.map((p) => {
            const count = formulaEntries.filter((e) => e.pillarId === p.id).length;
            if (count === 0) return null;
            const active = filterPillar === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setFilterPillar(p.id)}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "border-indigo-500 bg-indigo-600 text-white"
                    : "border-[#E4E4E7] bg-[#FAF9F6] text-[#52525B] hover:border-zinc-300"
                }`}
              >
                {p.shortTitle} ({count})
              </button>
            );
          })}
        </div>

        {/* Cards */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleEntries.map((item) => {
            const isHidden = blindMode && !revealedIds[item.id];
            return (
              <div
                key={item.id}
                className="flex flex-col rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#18181B]">
                    {item.label}
                  </span>
                  <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                    {item.pillarShort}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!blindMode}
                  onClick={() =>
                    setRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className={`relative mt-2.5 flex min-h-[54px] w-full items-center justify-center overflow-x-auto rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-2 text-center text-sm transition ${
                    blindMode ? "cursor-pointer hover:border-indigo-300" : "cursor-default"
                  }`}
                >
                  <div
                    className={`transition duration-200 ${
                      isHidden ? "select-none blur-md opacity-45" : ""
                    }`}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                      components={{ p: ({ children }) => <>{children}</> }}
                    >
                      {`$${item.formula}$`}
                    </ReactMarkdown>
                  </div>
                  {isHidden && (
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-indigo-700">
                      Click to reveal formula
                    </span>
                  )}
                </button>

                <p className="mt-2 text-[11px] leading-relaxed text-[#52525B]">
                  {item.summary}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
