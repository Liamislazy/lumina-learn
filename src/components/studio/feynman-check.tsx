"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Sparkles,
} from "lucide-react";
import type { FeynmanEvaluation } from "@/types/learning";
import { getAiRequestHeaders } from "@/lib/client-key";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionInstanceLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface FeynmanCheckProps {
  conceptLabel: string;
  conceptSummary?: string;
  lessonContext?: string;
  nodeId?: string | null;
  topicId?: string | null;
  compact?: boolean;
  onMasteryUpdated?: (nextMastery: number) => void;
  onGapAdded?: (gapLabel: string) => void;
}

export function FeynmanCheck({
  conceptLabel,
  conceptSummary = "",
  lessonContext = "",
  nodeId = null,
  topicId = null,
  compact = false,
  onMasteryUpdated,
  onGapAdded,
}: FeynmanCheckProps) {
  const [explanation, setExplanation] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<FeynmanEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedGaps, setSavedGaps] = useState<Record<string, boolean>>({});
  const [savingGap, setSavingGap] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
    };
  }, []);

  function toggleVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setError("Voice dictation isn't supported in this browser.");
      return;
    }
    setError(null);
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = "en-US";
    rec.onresult = (event) => {
      let appended = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res?.isFinal && res[0]?.transcript) {
          appended += `${res[0].transcript.trim()} `;
        }
      }
      if (appended) {
        setExplanation((prev) => `${prev}${prev ? " " : ""}${appended.trim()}`);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    if (explanation.trim().length < 10) {
      setError("Write at least a sentence explaining this in your own words.");
      return;
    }
    setEvaluating(true);
    setError(null);
    setSavedGaps({});

    try {
      const res = await fetch("/api/feynman/evaluate", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          conceptLabel,
          conceptSummary,
          lessonContext,
          explanation: explanation.trim(),
          nodeId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "Could not evaluate your explanation.");
        return;
      }
      setResult(data.evaluation as FeynmanEvaluation);
      if (typeof data.updatedMastery === "number" && onMasteryUpdated) {
        onMasteryUpdated(data.updatedMastery);
      }
    } catch {
      setError("Network error while evaluating your explanation.");
    } finally {
      setEvaluating(false);
    }
  }

  async function handleSaveGapAsNeuron(gap: {
    concept: string;
    severity: "gap" | "misconception";
    explanation: string;
  }) {
    setSavingGap(gap.concept);
    try {
      const res = await fetch("/api/graph/nodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: gap.concept,
          summary: gap.explanation,
          mastery: 0.2,
          category: "concept",
          topic_id: topicId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.node?.id) {
        if (nodeId && data.node.id !== nodeId) {
          await fetch("/api/graph/edges", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              source_node_id: nodeId,
              target_node_id: data.node.id,
              relation: "prerequisite",
              strength: 0.85,
              bridge_explanation: `Identified during Feynman check on ${conceptLabel}.`,
            }),
          }).catch(() => {});
        }
        setSavedGaps((prev) => ({ ...prev, [gap.concept]: true }));
        onGapAdded?.(gap.concept);
      }
    } finally {
      setSavingGap(null);
    }
  }

  const scoreTone =
    !result
      ? ""
      : result.clarity_score >= 80
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : result.clarity_score >= 55
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-rose-50 text-rose-800 border-rose-200";

  return (
    <section
      className={`rounded-2xl border border-[#E4E4E7] bg-white ${
        compact ? "p-4" : "mt-8 p-5 shadow-xs sm:p-6"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3
            className={`font-serif font-semibold text-[#18181B] ${
              compact ? "text-base" : "text-xl"
            }`}
          >
            Feynman Check — Explain It Back
          </h3>
          <p className="mt-0.5 text-xs text-[#52525B]">
            Teach <strong>{conceptLabel}</strong> as if explaining to a curious
            12-year-old. Focus on the <em>why</em>.
          </p>
        </div>

        {result && (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${scoreTone}`}
          >
            {result.clarity_score}% Clarity
          </span>
        )}
      </div>

      <form onSubmit={handleEvaluate} className="mt-3.5 space-y-2.5">
        <textarea
          rows={compact ? 3 : 4}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          disabled={evaluating}
          placeholder={`In plain words, "${conceptLabel}" works because...`}
          className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2.5 text-xs leading-relaxed text-[#18181B] placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleVoice}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              listening
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300"
            }`}
          >
            {listening ? (
              <>
                <MicOff className="h-3.5 w-3.5" />
                <span>Stop dictation</span>
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" />
                <span>Voice</span>
              </>
            )}
          </button>

          <button
            type="submit"
            disabled={evaluating || explanation.trim().length < 10}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {evaluating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{evaluating ? "Analyzing..." : "Check My Explanation"}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-3 border-t border-[#E4E4E7] pt-4 text-xs">
          <p className="font-medium text-[#18181B]">{result.verdict}</p>

          {result.strengths.length > 0 && (
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-900">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>What You Nailed</span>
              </div>
              <ul className="space-y-1 pl-4 text-emerald-950 list-disc">
                {result.strengths.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {result.gaps.length > 0 && (
            <div className="space-y-2">
              <div className="font-semibold text-[#18181B]">
                Gaps &amp; Fixes ({result.gaps.length})
              </div>
              {result.gaps.map((gap, idx) => {
                const isMis = gap.severity === "misconception";
                const saved = Boolean(savedGaps[gap.concept]);
                return (
                  <div
                    key={`${gap.concept}-${idx}`}
                    className={`rounded-xl border p-3 ${
                      isMis
                        ? "border-rose-200 bg-rose-50/70 text-rose-950"
                        : "border-amber-200 bg-amber-50/70 text-amber-950"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">
                        {isMis ? "Misconception: " : "Missing link: "}
                        {gap.concept}
                      </span>
                      <button
                        type="button"
                        disabled={saved || savingGap === gap.concept}
                        onClick={() => void handleSaveGapAsNeuron(gap)}
                        className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#18181B] transition hover:bg-white disabled:opacity-60"
                      >
                        {saved ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            <span>Saved to Net</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>Save as Neuron</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-1 leading-relaxed opacity-90">
                      {gap.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-indigo-950">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
              Crystal-Clear Rewrite
            </div>
            <p className="leading-relaxed">{result.simplified_rewrite}</p>
          </div>

          <div className="text-[11px] text-[#52525B]">
            <span className="font-semibold text-[#18181B]">Push deeper: </span>
            {result.follow_up_question}
          </div>
        </div>
      )}
    </section>
  );
}
