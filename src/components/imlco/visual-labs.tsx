"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Scale,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

type LabId = "gd" | "attention" | "imbalance";

const ATTENTION_BASE_LOGITS = [1.45, 0.85, 0.35, -0.25, -0.75, -1.2];
const ATTENTION_TOKENS = ["CLS", "query", "key", "value", "norm", "pad"];
const DK_OPTIONS = [8, 32, 64, 128, 256, 512, 1024] as const;

function stableSoftmax(values: number[]): number[] {
  const maxVal = Math.max(...values);
  const exps = values.map((v) => Math.exp(Math.max(-500, v - maxVal)));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

function normalCdfApprox(z: number): number {
  const clamped = Math.max(-10, Math.min(10, z));
  return 1 / (1 + Math.exp(-1.702 * clamped));
}

function roundNum(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return "0";
  return val.toFixed(decimals);
}

export function VisualLabs() {
  const [lab, setLab] = useState<LabId>("gd");

  // Lab 1: Gradient Descent & Overfitting
  const [lr, setLr] = useState(0.32);
  const [curvature, setCurvature] = useState(2.0);
  const [l2, setL2] = useState(0.2);
  const [capacity, setCapacity] = useState(6);

  // Lab 2: Scaled Dot-Product Attention
  const [dk, setDk] = useState<(typeof DK_OPTIONS)[number]>(512);
  const [useScaling, setUseScaling] = useState(true);
  const [temperature, setTemperature] = useState(1.0);

  // Lab 3: Class Imbalance & Confusion Matrix
  const [prevalencePct, setPrevalencePct] = useState(1);
  const [threshold, setThreshold] = useState(0.5);
  const [separation, setSeparation] = useState(2.2);

  // --- Lab 1 calculations ---
  const gdData = useMemo(() => {
    const effA = curvature + l2;
    const stabilityLimit = 2 / effA;
    const factor = 1 - lr * effA;
    const theta0 = 2.4;
    const iterates: Array<{ step: number; theta: number; loss: number }> = [];

    let theta = theta0;
    for (let step = 0; step <= 12; step++) {
      const loss = 0.5 * effA * theta * theta;
      iterates.push({ step, theta, loss });
      theta = Math.max(-4.5, Math.min(4.5, theta * factor));
    }

    const absFactor = Math.abs(factor);
    let status: {
      label: string;
      tone: "emerald" | "amber" | "rose";
      note: string;
    };
    if (absFactor >= 1) {
      status = {
        label: `Diverging! η ≥ 2/(a+λ) (${roundNum(stabilityLimit, 2)})`,
        tone: "rose",
        note: "Each step overshoots farther up the opposite wall of the quadratic bowl.",
      };
    } else if (factor < 0) {
      status = {
        label: "Damped Oscillation",
        tone: "amber",
        note: "Steps bounce across θ = 0 because η > 1/(a+λ), shrinking gradually.",
      };
    } else {
      status = {
        label: "Smooth Convergence",
        tone: "emerald",
        note: "Monotonic descent straight toward the global minimum θ* = 0.",
      };
    }

    // Quadratic bowl SVG coordinates
    const xMin = -3.2;
    const xMax = 3.2;
    const yMax = Math.max(4, 0.5 * effA * 3.1 * 3.1);
    const W = 360;
    const H = 200;
    const padX = 28;
    const padY = 20;
    const toX = (t: number) =>
      padX + ((Math.max(xMin, Math.min(xMax, t)) - xMin) / (xMax - xMin)) * (W - padX * 2);
    const toY = (l: number) =>
      H - padY - (Math.min(yMax, Math.max(0, l)) / yMax) * (H - padY * 2);

    const curvePts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = xMin + (i / 60) * (xMax - xMin);
      const l = 0.5 * effA * t * t;
      curvePts.push(`${toX(t).toFixed(1)},${toY(l).toFixed(1)}`);
    }

    const pathPts = iterates
      .map((it) => `${toX(it.theta).toFixed(1)},${toY(it.loss).toFixed(1)}`)
      .join(" ");

    // Synthetic deterministic Train vs Val curves (epochs 1..40)
    const epochs = 40;
    const capNorm = (capacity - 1) / 9; // 0..1
    const regDamping = Math.exp(-l2 * 1.15);
    const biasFloor = 0.08 + 0.72 * Math.pow(1 - capNorm, 1.7) + 0.16 * l2;
    const overfitRate = Math.max(0, capNorm - 0.38) * 1.9 * regDamping;

    const trainSeries: number[] = [];
    const valSeries: number[] = [];
    for (let ep = 1; ep <= epochs; ep++) {
      const t = ep / epochs;
      const tr =
        biasFloor * 0.75 +
        (2.1 - biasFloor * 0.75) * Math.exp(-ep * (0.09 + 0.11 * capNorm));
      const baseVal =
        biasFloor + (2.25 - biasFloor) * Math.exp(-ep * (0.085 + 0.06 * capNorm));
      const varianceRise = overfitRate * Math.pow(Math.max(0, t - 0.18), 1.65) * 1.8;
      trainSeries.push(Math.max(0.03, Math.min(2.6, tr)));
      valSeries.push(Math.max(0.08, Math.min(2.8, baseVal + varianceRise)));
    }

    const finalTrain = trainSeries[epochs - 1];
    const finalVal = valSeries[epochs - 1];
    const gap = finalVal - finalTrain;
    const curveMax = 2.8;
    const toEpX = (ep: number) => padX + ((ep - 1) / (epochs - 1)) * (W - padX * 2);
    const toLossY = (l: number) =>
      H - padY - (Math.min(curveMax, Math.max(0, l)) / curveMax) * (H - padY * 2);

    const trainPolyline = trainSeries
      .map((l, idx) => `${toEpX(idx + 1).toFixed(1)},${toLossY(l).toFixed(1)}`)
      .join(" ");
    const valPolyline = valSeries
      .map((l, idx) => `${toEpX(idx + 1).toFixed(1)},${toLossY(l).toFixed(1)}`)
      .join(" ");

    let diagnosis: { label: string; tone: "emerald" | "amber" | "rose"; tip: string };
    if (finalTrain > 0.58) {
      diagnosis = {
        label: "Underfitting (High Bias)",
        tone: "amber",
        tip: "Both train & val errors stay elevated. Increase model capacity or lower λ.",
      };
    } else if (gap > 0.36) {
      diagnosis = {
        label: "Overfitting (High Variance)",
        tone: "rose",
        tip: "Val loss climbs while train loss approaches 0. Raise λ or stop early.",
      };
    } else {
      diagnosis = {
        label: "Sweet Spot (Good Generalization)",
        tone: "emerald",
        tip: "Train and validation losses converge tightly near a low error floor.",
      };
    }

    const bestValEpoch =
      valSeries.reduce(
        (bestIdx, val, idx, arr) => (val < arr[bestIdx] ? idx : bestIdx),
        0
      ) + 1;

    return {
      effA,
      stabilityLimit,
      factor,
      iterates,
      status,
      curvePts: curvePts.join(" "),
      pathPts,
      toX,
      toY,
      trainPolyline,
      valPolyline,
      finalTrain,
      finalVal,
      bestValEpoch,
      toEpX,
      toLossY,
      diagnosis,
    };
  }, [lr, curvature, l2, capacity]);

  // --- Lab 2 calculations ---
  const attentionData = useMemo(() => {
    const scale = useScaling ? 1 / temperature : Math.sqrt(dk) / temperature;
    const logits = ATTENTION_BASE_LOGITS.map((z) => z * scale);
    const probs = stableSoftmax(logits);

    const mean = logits.reduce((a, b) => a + b, 0) / logits.length;
    const variance =
      logits.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / logits.length;
    const stdDev = Math.sqrt(variance);

    const entropy = -probs.reduce(
      (acc, p) => acc + (p > 1e-12 ? p * Math.log(p) : 0),
      0
    );
    const maxEntropy = Math.log(probs.length);
    const maxGrad = Math.max(...probs.map((p) => p * (1 - p)));
    const saturated = maxGrad < 0.01;

    return {
      logits,
      probs,
      stdDev,
      entropy,
      maxEntropy,
      maxGrad,
      saturated,
    };
  }, [dk, useScaling, temperature]);

  // --- Lab 3 calculations ---
  const imbalanceData = useMemo(() => {
    const N = 10000;
    const p = prevalencePct / 100;
    const positives = Math.round(N * p);
    const negatives = N - positives;

    // Score distributions: Neg ~ N(0, 1), Pos ~ N(separation, 1)
    // Threshold τ in [0.05, 0.95] maps linearly to decision cutoff in logit/score space
    const cutoff = (threshold - 0.5) * 4.2 + separation * 0.5;
    const tpr = 1 - normalCdfApprox(cutoff - separation);
    const fpr = 1 - normalCdfApprox(cutoff);

    const tp = Math.round(positives * tpr);
    const fn = Math.max(0, positives - tp);
    const fp = Math.round(negatives * fpr);
    const tn = Math.max(0, negatives - fp);

    const accuracy = (tp + tn) / N;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

    const dummyAcc = negatives / N;

    return {
      N,
      positives,
      negatives,
      tp,
      fn,
      fp,
      tn,
      accuracy,
      precision,
      recall,
      f1,
      dummyAcc,
    };
  }, [prevalencePct, threshold, separation]);

  const badgeTone = (tone: "emerald" | "amber" | "rose") =>
    tone === "emerald"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : tone === "amber"
      ? "border-amber-200 bg-amber-50 text-amber-800"
      : "border-rose-200 bg-rose-50 text-rose-800";

  return (
    <div className="space-y-5">
      {/* Sub-tab selector */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: "gd",
              label: "Gradient Descent & Overfitting",
              icon: Activity,
            },
            {
              id: "attention",
              label: "Scaled Attention & Softmax",
              icon: Sparkles,
            },
            {
              id: "imbalance",
              label: "Class Imbalance & Confusion Matrix",
              icon: Scale,
            },
          ] as Array<{ id: LabId; label: string; icon: typeof Activity }>
        ).map((item) => {
          const Icon = item.icon;
          const active = lab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "border-indigo-500 bg-indigo-50 text-indigo-800 shadow-2xs"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* LAB 1: Gradient Descent & Overfitting */}
      {lab === "gd" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                    Gradient Descent &amp; Regularization Lab
                  </h2>
                  <p className="text-xs text-[#52525B]">
                    Explore step stability on J(θ) = ½(a + λ)θ² and watch L2 + capacity reshape loss curves (0 tokens).
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold ${badgeTone(
                  gdData.status.tone
                )}`}
              >
                {gdData.status.tone === "emerald" ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                {gdData.status.label}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs">
                <div className="flex items-center justify-between font-semibold text-[#18181B]">
                  <span>Learning rate (η)</span>
                  <span className="font-mono text-indigo-700">{roundNum(lr, 2)}</span>
                </div>
                <input
                  type="range"
                  min={0.02}
                  max={1.3}
                  step={0.02}
                  value={lr}
                  onChange={(e) => setLr(Number(e.target.value))}
                  className="mt-2 w-full accent-indigo-600"
                />
                <div className="mt-1 text-[10px] text-zinc-500">
                  Max stable: 2/(a+λ) = {roundNum(gdData.stabilityLimit, 2)}
                </div>
              </label>

              <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs">
                <div className="flex items-center justify-between font-semibold text-[#18181B]">
                  <span>Curvature (a)</span>
                  <span className="font-mono text-indigo-700">
                    {roundNum(curvature, 1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.2}
                  value={curvature}
                  onChange={(e) => setCurvature(Number(e.target.value))}
                  className="mt-2 w-full accent-indigo-600"
                />
                <div className="mt-1 text-[10px] text-zinc-500">
                  Steeper bowl narrows stable η range
                </div>
              </label>

              <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs">
                <div className="flex items-center justify-between font-semibold text-[#18181B]">
                  <span>L2 Weight Decay (λ)</span>
                  <span className="font-mono text-amber-700">{roundNum(l2, 2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={l2}
                  onChange={(e) => setL2(Number(e.target.value))}
                  className="mt-2 w-full accent-amber-600"
                />
                <div className="mt-1 text-[10px] text-zinc-500">
                  Factor (1 − ηλ) = {roundNum(1 - lr * l2, 2)}
                </div>
              </label>

              <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs">
                <div className="flex items-center justify-between font-semibold text-[#18181B]">
                  <span>Model Capacity (c)</span>
                  <span className="font-mono text-violet-700">{capacity}/10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="mt-2 w-full accent-violet-600"
                />
                <div className="mt-1 text-[10px] text-zinc-500">
                  Low = high bias, High = high variance
                </div>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Left SVG: Quadratic Bowl */}
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#18181B]">
                  12 Gradient Descent Steps on J(θ)
                </h3>
                <span className="font-mono text-[11px] text-zinc-500">
                  |1 − η(a+λ)| = {roundNum(Math.abs(gdData.factor), 2)}
                </span>
              </div>
              <svg
                viewBox="0 0 360 200"
                className="mt-3 h-auto w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6]"
                role="img"
                aria-label="Gradient descent trajectory on quadratic bowl"
              >
                <line
                  x1={180}
                  y1={16}
                  x2={180}
                  y2={182}
                  stroke="#e4e4e7"
                  strokeDasharray="4 4"
                />
                <polyline
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  points={gdData.curvePts}
                />
                <polyline
                  fill="none"
                  stroke={
                    gdData.status.tone === "rose"
                      ? "#e11d48"
                      : gdData.status.tone === "amber"
                      ? "#d97706"
                      : "#059669"
                  }
                  strokeWidth={1.8}
                  strokeDasharray="3 2"
                  points={gdData.pathPts}
                />
                {gdData.iterates.map((it) => (
                  <circle
                    key={it.step}
                    cx={gdData.toX(it.theta)}
                    cy={gdData.toY(it.loss)}
                    r={it.step === 0 ? 4.5 : 3}
                    fill={
                      it.step === 0
                        ? "#18181b"
                        : gdData.status.tone === "rose"
                        ? "#e11d48"
                        : "#059669"
                    }
                    stroke="#ffffff"
                    strokeWidth={1}
                  />
                ))}
                <text x={184} y={193} fontSize={10} fill="#71717a">
                  θ* = 0
                </text>
              </svg>
              <p className="mt-2.5 text-xs text-[#52525B]">{gdData.status.note}</p>
            </div>

            {/* Right SVG: Train vs Val Loss Curves */}
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#18181B]">
                  Train vs Validation Loss (40 Epochs)
                </h3>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${badgeTone(
                    gdData.diagnosis.tone
                  )}`}
                >
                  {gdData.diagnosis.label}
                </span>
              </div>
              <svg
                viewBox="0 0 360 200"
                className="mt-3 h-auto w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6]"
                role="img"
                aria-label="Training and validation loss curves"
              >
                {[0.5, 1.0, 1.5, 2.0, 2.5].map((tick) => (
                  <g key={tick}>
                    <line
                      x1={28}
                      y1={gdData.toLossY(tick)}
                      x2={332}
                      y2={gdData.toLossY(tick)}
                      stroke="#ececee"
                    />
                    <text
                      x={6}
                      y={gdData.toLossY(tick) + 3}
                      fontSize={9}
                      fill="#71717a"
                    >
                      {tick.toFixed(1)}
                    </text>
                  </g>
                ))}
                <line
                  x1={gdData.toEpX(gdData.bestValEpoch)}
                  y1={20}
                  x2={gdData.toEpX(gdData.bestValEpoch)}
                  y2={180}
                  stroke="#a1a1aa"
                  strokeDasharray="3 3"
                />
                <polyline
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth={2.3}
                  points={gdData.trainPolyline}
                />
                <polyline
                  fill="none"
                  stroke="#d97706"
                  strokeWidth={2.3}
                  points={gdData.valPolyline}
                />
                <text x={32} y={193} fontSize={9} fill="#71717a">
                  Epoch 1
                </text>
                <text x={294} y={193} fontSize={9} fill="#71717a">
                  Epoch 40
                </text>
              </svg>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52525B]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-indigo-600" />
                    Train: {roundNum(gdData.finalTrain, 2)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-600" />
                    Val: {roundNum(gdData.finalVal, 2)}
                  </span>
                  <span className="text-zinc-400">
                    Best epoch: #{gdData.bestValEpoch}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-xs text-[#52525B]">{gdData.diagnosis.tip}</p>
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: Scaled Attention & Softmax Saturation */}
      {lab === "attention" && (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                Scaled Dot-Product Attention &amp; Softmax Saturation
              </h2>
              <p className="text-xs text-[#52525B]">
                Toggle <code className="rounded bg-zinc-100 px-1">÷ √d_k</code> to watch logits explode, entropy collapse, and softmax gradients vanish.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                attentionData.saturated
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {attentionData.saturated ? (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Softmax Saturated — Vanishing Gradient!
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Healthy Gradient Flow
                </>
              )}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5 text-xs">
              <div className="font-semibold text-[#18181B]">
                Head Dimension (d_k)
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DK_OPTIONS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDk(val)}
                    className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold transition ${
                      dk === val
                        ? "border-indigo-500 bg-indigo-600 text-white"
                        : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-zinc-300"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5 text-xs">
              <div className="font-semibold text-[#18181B]">
                Variance Scaling
              </div>
              <button
                type="button"
                onClick={() => setUseScaling((prev) => !prev)}
                className={`mt-2 inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  useScaling
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-rose-300 bg-rose-50 text-rose-800"
                }`}
              >
                {useScaling ? "Divide by √d_k: ON" : "Divide by √d_k: OFF"}
              </button>
              <div className="mt-1.5 text-[10px] text-zinc-500">
                Without scaling, σ grows as √{dk} = {roundNum(Math.sqrt(dk), 1)}
              </div>
            </div>

            <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5 text-xs">
              <div className="flex items-center justify-between font-semibold text-[#18181B]">
                <span>Temperature (T)</span>
                <span className="font-mono text-indigo-700">
                  {roundNum(temperature, 2)}
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={2.5}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="mt-3 w-full accent-indigo-600"
              />
              <div className="mt-1 text-[10px] text-zinc-500">
                Higher T softens distribution (used in Distillation!)
              </div>
            </label>
          </div>

          {/* Metrics Strip */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-3.5">
              <div className="text-[11px] font-medium text-zinc-500">
                Logit Std Dev (σ)
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-[#18181B]">
                {roundNum(attentionData.stdDev, 2)}
              </div>
            </div>
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-3.5">
              <div className="text-[11px] font-medium text-zinc-500">
                Attention Entropy H(p)
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-indigo-700">
                {roundNum(attentionData.entropy, 2)}{" "}
                <span className="text-xs font-normal text-zinc-400">
                  / {roundNum(attentionData.maxEntropy, 2)} max
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-3.5">
              <div className="text-[11px] font-medium text-zinc-500">
                Max Softmax Gradient p(1−p)
              </div>
              <div
                className={`mt-0.5 font-mono text-xl font-bold ${
                  attentionData.saturated ? "text-rose-600" : "text-emerald-700"
                }`}
              >
                {attentionData.maxGrad < 0.0001
                  ? attentionData.maxGrad.toExponential(1)
                  : roundNum(attentionData.maxGrad, 4)}
              </div>
            </div>
          </div>

          {/* Horizontal Softmax Bars */}
          <div className="mt-5 space-y-2.5">
            {ATTENTION_TOKENS.map((tok, i) => {
              const prob = attentionData.probs[i];
              const pct = prob * 100;
              return (
                <div key={tok} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <div className="col-span-2 font-mono font-semibold text-[#18181B]">
                    {tok}
                  </div>
                  <div className="col-span-2 text-right font-mono text-[11px] text-zinc-500">
                    z={roundNum(attentionData.logits[i], 2)}
                  </div>
                  <div className="col-span-6 h-5 overflow-hidden rounded-lg bg-zinc-100">
                    <div
                      className={`h-full rounded-lg transition-all duration-200 ${
                        attentionData.saturated && i === 0
                          ? "bg-rose-500"
                          : "bg-indigo-600"
                      }`}
                      style={{ width: `${Math.max(0.5, pct)}%` }}
                    />
                  </div>
                  <div className="col-span-2 text-right font-mono font-semibold text-[#18181B]">
                    {roundNum(pct, 1)}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LAB 3: Class Imbalance & Confusion Matrix */}
      {lab === "imbalance" && (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs sm:p-6">
          <div className="border-b border-[#E4E4E7] pb-4">
            <h2 className="font-serif text-xl font-semibold text-[#18181B]">
              Class Imbalance &amp; Confusion Matrix Lab (N = 10,000)
            </h2>
            <p className="text-xs text-[#52525B]">
              Move prevalence down to 1% to watch Accuracy lie while Precision, Recall, and F₁ tell the truth.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs">
              <div className="flex items-center justify-between font-semibold text-[#18181B]">
                <span>Disease Prevalence</span>
                <span className="font-mono text-rose-700">{prevalencePct}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                step={1}
                value={prevalencePct}
                onChange={(e) => setPrevalencePct(Number(e.target.value))}
                className="mt-2 w-full accent-rose-600"
              />
              <div className="mt-1 text-[10px] text-zinc-500">
                {imbalanceData.positives} positive / {imbalanceData.negatives} negative
              </div>
            </label>

            <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs">
              <div className="flex items-center justify-between font-semibold text-[#18181B]">
                <span>Decision Threshold (τ)</span>
                <span className="font-mono text-indigo-700">
                  {roundNum(threshold, 2)}
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.02}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="mt-2 w-full accent-indigo-600"
              />
              <div className="mt-1 text-[10px] text-zinc-500">
                Lower τ boosts Recall at the cost of Precision
              </div>
            </label>

            <label className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-xs">
              <div className="flex items-center justify-between font-semibold text-[#18181B]">
                <span>Classifier Separation (d′)</span>
                <span className="font-mono text-emerald-700">
                  {roundNum(separation, 1)}
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={3.6}
                step={0.1}
                value={separation}
                onChange={(e) => setSeparation(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-600"
              />
              <div className="mt-1 text-[10px] text-zinc-500">
                Higher d′ separates positive &amp; negative scores
              </div>
            </label>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* 2x2 Confusion Matrix */}
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                Confusion Matrix
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div />
                <div className="font-semibold text-zinc-500">Pred +</div>
                <div className="font-semibold text-zinc-500">Pred −</div>

                <div className="flex items-center justify-end pr-1 font-semibold text-zinc-500">
                  Actual +
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <div className="text-[10px] font-semibold text-emerald-700">TP</div>
                  <div className="font-mono text-lg font-bold text-emerald-950">
                    {imbalanceData.tp.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                  <div className="text-[10px] font-semibold text-rose-700">FN</div>
                  <div className="font-mono text-lg font-bold text-rose-950">
                    {imbalanceData.fn.toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center justify-end pr-1 font-semibold text-zinc-500">
                  Actual −
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="text-[10px] font-semibold text-amber-700">FP</div>
                  <div className="font-mono text-lg font-bold text-amber-950">
                    {imbalanceData.fp.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E4E4E7] bg-white p-3">
                  <div className="text-[10px] font-semibold text-zinc-500">TN</div>
                  <div className="font-mono text-lg font-bold text-[#18181B]">
                    {imbalanceData.tn.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Metric Comparison vs Dummy */}
            <div className="space-y-3 rounded-xl border border-[#E4E4E7] bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                  Your Model vs Dummy &quot;Always Negative&quot;
                </h3>
              </div>
              {(
                [
                  {
                    label: "Accuracy",
                    val: imbalanceData.accuracy,
                    dummy: imbalanceData.dummyAcc,
                    barClass: "bg-zinc-600",
                  },
                  {
                    label: "Precision",
                    val: imbalanceData.precision,
                    dummy: 0,
                    barClass: "bg-amber-500",
                  },
                  {
                    label: "Recall",
                    val: imbalanceData.recall,
                    dummy: 0,
                    barClass: "bg-emerald-600",
                  },
                  {
                    label: "F₁ Score",
                    val: imbalanceData.f1,
                    dummy: 0,
                    barClass: "bg-indigo-600",
                  },
                ] as const
              ).map((m) => (
                <div key={m.label} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#18181B]">{m.label}</span>
                    <span className="font-mono text-[11px]">
                      <strong className="text-[#18181B]">
                        {roundNum(m.val * 100, 1)}%
                      </strong>{" "}
                      <span className="text-zinc-400">
                        (Dummy: {roundNum(m.dummy * 100, 1)}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${m.barClass}`}
                      style={{ width: `${Math.min(100, Math.max(0, m.val * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
              {imbalanceData.dummyAcc > imbalanceData.accuracy && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
                  <strong>Accuracy Trap!</strong> The useless Dummy model scores{" "}
                  {roundNum(imbalanceData.dummyAcc * 100, 1)}% accuracy — higher than your
                  real classifier ({roundNum(imbalanceData.accuracy * 100, 1)}%) — while
                  missing <strong>100%</strong> of actual positives!
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
