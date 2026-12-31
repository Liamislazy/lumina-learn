"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  COLOR_HEX,
  RUBIK_ALGORITHMS,
  applyAlg,
  applyMove,
  createSolvedCube,
  generateScramble,
  invertAlg,
  isSolved,
  parseMoves,
  type CubeState,
  type FaceColor,
  type FaceKey,
  type RubikAlgGroup,
} from "@/lib/rubik-engine";

type LabTab = "trainer" | "sandbox" | "timer";

const SANDBOX_MOVES = [
  "R", "R'", "U", "U'", "F", "F'",
  "L", "L'", "D", "D'", "M", "M'",
];

const INITIAL_SCRAMBLE =
  "R U2 F' L D2 B' R' U L2 F R2 U' B2 D R' F2 U L' B D2";

const SOLVES_STORAGE_KEY = "lumina-rubik-solves-v1";

interface SolveEntry {
  id: string;
  timeMs: number;
  scramble: string;
  createdAt: string;
}

const emptySubscribe = () => () => {};
function readSavedSolvesSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(SOLVES_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function formatTimeMs(ms: number): string {
  const safe = Math.max(0, ms);
  const totalSec = safe / 1000;
  if (totalSec >= 60) {
    const mins = Math.floor(totalSec / 60);
    const rem = totalSec - mins * 60;
    return `${mins}:${rem.toFixed(2).padStart(5, "0")}`;
  }
  return totalSec.toFixed(2);
}

function computeAo5(solves: SolveEntry[]): number | null {
  if (solves.length < 5) return null;
  const last5 = solves.slice(0, 5).map((s) => s.timeMs).sort((a, b) => a - b);
  return Math.round((last5[1] + last5[2] + last5[3]) / 3);
}

function polyPts(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function IsoCubeSvg({ cube, size = 250 }: { cube: CubeState; size?: number }) {
  // True isometric projection around origin
  const S = 30;
  const cos30 = 0.8660254;
  const sin30 = 0.5;

  const proj = (x: number, y: number, z: number): [number, number] => [
    125 + (x - z) * cos30 * S,
    128 + (x + z) * sin30 * S - y * S,
  ];

  const pad = 0.08;
  const tiles: Array<{ key: string; points: string; color: string }> = [];

  // U face: y = 1.5, x in [-1.5..1.5], z in [-1.5..1.5]
  // Row 0..2 corresponds to z = -1.5 (back) -> +1.5 (front)
  // Col 0..2 corresponds to x = -1.5 (left) -> +1.5 (right)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x0 = -1.5 + c + pad;
      const x1 = -1.5 + c + 1 - pad;
      const z0 = -1.5 + r + pad;
      const z1 = -1.5 + r + 1 - pad;
      tiles.push({
        key: `U-${r}-${c}`,
        color: COLOR_HEX[cube.U[r * 3 + c]],
        points: polyPts([
          proj(x0, 1.5, z0),
          proj(x1, 1.5, z0),
          proj(x1, 1.5, z1),
          proj(x0, 1.5, z1),
        ]),
      });
    }
  }

  // F face (facing left-bottom in iso): z = +1.5, x in [-1.5..1.5], y in [+1.5..-1.5]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x0 = -1.5 + c + pad;
      const x1 = -1.5 + c + 1 - pad;
      const y0 = 1.5 - r - pad;
      const y1 = 1.5 - r - 1 + pad;
      tiles.push({
        key: `F-${r}-${c}`,
        color: COLOR_HEX[cube.F[r * 3 + c]],
        points: polyPts([
          proj(x0, y0, 1.5),
          proj(x1, y0, 1.5),
          proj(x1, y1, 1.5),
          proj(x0, y1, 1.5),
        ]),
      });
    }
  }

  // R face (facing right-bottom in iso): x = +1.5, z in [+1.5..-1.5], y in [+1.5..-1.5]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const z0 = 1.5 - c - pad;
      const z1 = 1.5 - c - 1 + pad;
      const y0 = 1.5 - r - pad;
      const y1 = 1.5 - r - 1 + pad;
      tiles.push({
        key: `R-${r}-${c}`,
        color: COLOR_HEX[cube.R[r * 3 + c]],
        points: polyPts([
          proj(1.5, y0, z0),
          proj(1.5, y0, z1),
          proj(1.5, y1, z1),
          proj(1.5, y1, z0),
        ]),
      });
    }
  }

  // Shell polygons
  const shellU = polyPts([
    proj(-1.5, 1.5, -1.5),
    proj(1.5, 1.5, -1.5),
    proj(1.5, 1.5, 1.5),
    proj(-1.5, 1.5, 1.5),
  ]);
  const shellF = polyPts([
    proj(-1.5, 1.5, 1.5),
    proj(1.5, 1.5, 1.5),
    proj(1.5, -1.5, 1.5),
    proj(-1.5, -1.5, 1.5),
  ]);
  const shellR = polyPts([
    proj(1.5, 1.5, 1.5),
    proj(1.5, 1.5, -1.5),
    proj(1.5, -1.5, -1.5),
    proj(1.5, -1.5, 1.5),
  ]);

  return (
    <svg
      viewBox="0 0 250 245"
      width={size}
      height={size}
      className="mx-auto drop-shadow-md"
      aria-label="3D isometric 3x3 Rubik's cube"
    >
      <polygon points={shellU} fill="#18181B" stroke="#18181B" strokeWidth="4" strokeLinejoin="round" />
      <polygon points={shellF} fill="#18181B" stroke="#18181B" strokeWidth="4" strokeLinejoin="round" />
      <polygon points={shellR} fill="#18181B" stroke="#18181B" strokeWidth="4" strokeLinejoin="round" />
      {tiles.map((t) => (
        <polygon
          key={t.key}
          points={t.points}
          fill={t.color}
          stroke="#18181B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function LastLayerRing({ cube }: { cube: CubeState }) {
  return (
    <div className="inline-flex flex-col items-center gap-1 rounded-2xl border border-[#E4E4E7] bg-[#18181B] p-2.5 shadow-sm">
      {/* Back top strip B[2,1,0] */}
      <div className="grid grid-cols-3 gap-1">
        {[2, 1, 0].map((idx) => (
          <div
            key={`B-${idx}`}
            style={{ backgroundColor: COLOR_HEX[cube.B[idx]] }}
            className="h-2.5 w-8 rounded-xs"
          />
        ))}
      </div>

      {/* Middle: L strip + U 3x3 + R strip */}
      <div className="flex items-center gap-1">
        <div className="grid grid-rows-3 gap-1">
          {[0, 1, 2].map((idx) => (
            <div
              key={`L-${idx}`}
              style={{ backgroundColor: COLOR_HEX[cube.L[idx]] }}
              className="h-8 w-2.5 rounded-xs"
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1">
          {cube.U.map((col, idx) => (
            <div
              key={`U-${idx}`}
              style={{ backgroundColor: COLOR_HEX[col] }}
              className="h-8 w-8 rounded-sm border border-black/15"
            />
          ))}
        </div>

        <div className="grid grid-rows-3 gap-1">
          {[2, 1, 0].map((idx) => (
            <div
              key={`R-${idx}`}
              style={{ backgroundColor: COLOR_HEX[cube.R[idx]] }}
              className="h-8 w-2.5 rounded-xs"
            />
          ))}
        </div>
      </div>

      {/* Front top strip F[0,1,2] */}
      <div className="grid grid-cols-3 gap-1">
        {[0, 1, 2].map((idx) => (
          <div
            key={`F-${idx}`}
            style={{ backgroundColor: COLOR_HEX[cube.F[idx]] }}
            className="h-2.5 w-8 rounded-xs"
          />
        ))}
      </div>
    </div>
  );
}

function FaceGrid({ stickers, label, compact = false }: { stickers: FaceColor[]; label: string; compact?: boolean }) {
  const cell = compact ? "h-3.5 w-3.5 rounded-[2px]" : "h-5 w-5 rounded-[3px]";
  return (
    <div className="flex flex-col items-center">
      <div className="grid grid-cols-3 gap-[2px] rounded-md bg-[#18181B] p-[3px]">
        {stickers.map((col, i) => (
          <div
            key={`${label}-${i}`}
            style={{ backgroundColor: COLOR_HEX[col] }}
            className={cell}
          />
        ))}
      </div>
      {!compact && (
        <span className="mt-0.5 text-[9px] font-bold text-zinc-500">{label}</span>
      )}
    </div>
  );
}

function CubeNet({ cube, compact = false }: { cube: CubeState; compact?: boolean }) {
  const faces: Array<{ face: FaceKey; col: number; row: number }> = [
    { face: "U", col: 2, row: 1 },
    { face: "L", col: 1, row: 2 },
    { face: "F", col: 2, row: 2 },
    { face: "R", col: 3, row: 2 },
    { face: "B", col: 4, row: 2 },
    { face: "D", col: 2, row: 3 },
  ];
  return (
    <div className="inline-grid grid-cols-4 gap-1.5">
      {faces.map(({ face, col, row }) => (
        <div
          key={face}
          style={{ gridColumn: col, gridRow: row }}
          className="flex items-center justify-center"
        >
          <FaceGrid stickers={cube[face]} label={face} compact={compact} />
        </div>
      ))}
    </div>
  );
}

export function RubikLab() {
  const [tab, setTab] = useState<LabTab>("trainer");

  // --- Algorithm Trainer ---
  const [algId, setAlgId] = useState(RUBIK_ALGORITHMS[5].id); // Default Sune!
  const [showNet, setShowNet] = useState(false);
  const [algStep, setAlgStep] = useState(0);
  const [setupApplied, setSetupApplied] = useState(true);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [practicedIds, setPracticedIds] = useState<Record<string, boolean>>({});

  const activeAlg = useMemo(
    () => RUBIK_ALGORITHMS.find((a) => a.id === algId) ?? RUBIK_ALGORITHMS[0],
    [algId]
  );
  const algMoves = useMemo(() => parseMoves(activeAlg.alg), [activeAlg.alg]);

  const trainerCube = useMemo(() => {
    const start = setupApplied
      ? applyAlg(createSolvedCube(), invertAlg(activeAlg.alg))
      : createSolvedCube();
    return applyAlg(start, algMoves.slice(0, algStep).join(" "));
  }, [activeAlg.alg, algMoves, algStep, setupApplied]);

  useEffect(() => {
    if (!autoPlaying) return;
    const id = window.setInterval(() => {
      setAlgStep((prev) => {
        if (prev >= algMoves.length) {
          setAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 580);
    return () => window.clearInterval(id);
  }, [autoPlaying, algMoves.length]);

  function selectAlgorithm(nextId: string) {
    setAutoPlaying(false);
    setAlgId(nextId);
    setAlgStep(0);
    setSetupApplied(true);
  }

  // --- Free Sandbox ---
  const [sandboxCube, setSandboxCube] = useState<CubeState>(() => createSolvedCube());
  const [sandboxHistory, setSandboxHistory] = useState<string[]>([]);

  function handleSandboxMove(m: string) {
    setSandboxCube((prev) => applyMove(prev, m));
    setSandboxHistory((prev) => [...prev, m].slice(-24));
  }

  function handleSandboxScramble() {
    const scr = generateScramble(20);
    setSandboxCube(applyAlg(createSolvedCube(), scr));
    setSandboxHistory(parseMoves(scr));
  }

  // --- WCA Sub-60 Timer ---
  const rawSavedSolves = useSyncExternalStore(
    emptySubscribe,
    readSavedSolvesSnapshot,
    () => "[]"
  );
  const [localSolvesOverride, setLocalSolvesOverride] = useState<SolveEntry[] | null>(null);
  const solves = useMemo<SolveEntry[]>(() => {
    if (localSolvesOverride !== null) return localSolvesOverride;
    try {
      const parsed = JSON.parse(rawSavedSolves);
      return Array.isArray(parsed) ? (parsed as SolveEntry[]) : [];
    } catch {
      return [];
    }
  }, [localSolvesOverride, rawSavedSolves]);

  const persistSolves = useCallback((next: SolveEntry[]) => {
    setLocalSolvesOverride(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(SOLVES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const [scramble, setScramble] = useState(INITIAL_SCRAMBLE);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [inspectSec, setInspectSec] = useState<number | null>(null);
  const startMsRef = useRef<number>(0);

  const scrambledPreview = useMemo(
    () => applyAlg(createSolvedCube(), scramble),
    [scramble]
  );

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startMsRef.current);
    }, 37);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (inspectSec === null || timerRunning) return;
    const id = window.setInterval(() => {
      setInspectSec((prev) => {
        if (prev === null || prev <= 1) return null;
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [inspectSec, timerRunning]);

  const toggleTimer = useCallback(() => {
    if (timerRunning) {
      const finalMs = Math.max(50, Date.now() - startMsRef.current);
      setTimerRunning(false);
      setElapsedMs(finalMs);
      const entry: SolveEntry = {
        id: `${Date.now()}`,
        timeMs: finalMs,
        scramble,
        createdAt: new Date().toISOString(),
      };
      persistSolves([entry, ...solves].slice(0, 30));
      setScramble(generateScramble(20));
    } else {
      setInspectSec(null);
      setElapsedMs(0);
      startMsRef.current = Date.now();
      setTimerRunning(true);
    }
  }, [timerRunning, scramble, solves, persistSolves]);

  useEffect(() => {
    if (tab !== "timer") return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.code === "Space" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        toggleTimer();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, toggleTimer]);

  const bestMs =
    solves.length > 0 ? Math.min(...solves.map((s) => s.timeMs)) : null;
  const ao5Ms = computeAo5(solves);
  const sub60Count = solves.filter((s) => s.timeMs < 60000).length;
  const practicedCount = Object.values(practicedIds).filter(Boolean).length;

  const groupedAlgs: Array<{ group: RubikAlgGroup; items: typeof RUBIK_ALGORITHMS }> = [
    { group: "Trigger", items: RUBIK_ALGORITHMS.filter((a) => a.group === "Trigger") },
    { group: "2-Look OLL", items: RUBIK_ALGORITHMS.filter((a) => a.group === "2-Look OLL") },
    { group: "2-Look PLL", items: RUBIK_ALGORITHMS.filter((a) => a.group === "2-Look PLL") },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0369A1] p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-white/10 px-3 py-1 text-[11px] font-semibold text-sky-100">
              <Box className="h-3.5 w-3.5" />
              <span>Interactive 3×3 Cube Lab · 0 AI tokens</span>
            </div>
            <h1 className="mt-2.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
              Master Sub-60 CFOP Algorithms &amp; Timing
            </h1>
            <p className="mt-1 text-sm text-sky-100/85">
              Interactive isometric 3D cube, Top-Layer OLL/PLL recognition ring, 15 essential algorithms, free sandbox, and WCA Sub-60 timer.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center backdrop-blur-sm">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
              Algs Practiced
            </div>
            <div className="font-serif text-2xl font-semibold text-white">
              {practicedCount} / {RUBIK_ALGORITHMS.length}
            </div>
            <div className="text-[10px] text-sky-200/80">Sub-60 ready</div>
          </div>
        </div>
      </section>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E4E4E7] bg-white p-1.5 shadow-2xs">
        {(
          [
            { id: "trainer", label: "Algorithm Trainer (15 CFOP Algs)", icon: Sparkles },
            { id: "sandbox", label: "Free Sandbox & Scramble", icon: Box },
            { id: "timer", label: `WCA Sub-60 Timer (${solves.length})`, icon: Clock },
          ] as Array<{ id: LabTab; label: string; icon: typeof Box }>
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
                  ? "bg-sky-700 text-white shadow-xs"
                  : "text-[#52525B] hover:bg-zinc-100 hover:text-[#18181B]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* === TAB 1: ALGORITHM TRAINER === */}
      {tab === "trainer" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="max-h-[600px] space-y-4 overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs lg:col-span-4">
            {groupedAlgs.map(({ group, items }) => (
              <div key={group}>
                <h2 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  {group} ({items.length})
                </h2>
                <div className="space-y-1.5">
                  {items.map((a) => {
                    const active = a.id === activeAlg.id;
                    const done = Boolean(practicedIds[a.id]);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => selectAlgorithm(a.id)}
                        className={`block w-full rounded-xl border px-3 py-2 text-left transition ${
                          active
                            ? "border-sky-500 bg-sky-50 text-sky-950"
                            : "border-[#E4E4E7] bg-[#FAF9F6] text-[#27272A] hover:border-zinc-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{a.name}</span>
                          {done && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          )}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-500">
                          {a.alg}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </aside>

          <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs sm:p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E4E7] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-semibold text-sky-800">
                    {activeAlg.group}
                  </span>
                  <span className="font-mono text-zinc-500">
                    Target: {activeAlg.targetSec}
                  </span>
                </div>
                <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#18181B]">
                  {activeAlg.name}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowNet((prev) => !prev)}
                  className="rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#52525B] hover:border-zinc-300"
                >
                  {showNet ? "Show 3D Cube" : "Show 6-Face Net"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPracticedIds((prev) => ({
                      ...prev,
                      [activeAlg.id]: !prev[activeAlg.id],
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    practicedIds[activeAlg.id]
                      ? "border border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "bg-[#18181B] text-white hover:bg-zinc-800"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {practicedIds[activeAlg.id] ? "Practiced" : "Mark Practiced"}
                </button>
              </div>
            </div>

            {/* Visual Stage: 3D Cube + Top-Layer Collar */}
            <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
              <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6] p-4">
                {showNet ? (
                  <CubeNet cube={trainerCube} />
                ) : (
                  <IsoCubeSvg cube={trainerCube} size={235} />
                )}
              </div>

              <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6] p-5">
                <div className="text-[11px] font-bold uppercase tracking-wide text-zinc-500">
                  Top-Layer OLL/PLL Collar Ring
                </div>
                <LastLayerRing cube={trainerCube} />
                <div className="mt-1 text-center text-[11px] font-semibold">
                  {isSolved(trainerCube) ? (
                    <span className="text-emerald-700">✓ Solved State</span>
                  ) : setupApplied && algStep === 0 ? (
                    <span className="text-sky-700">Case Setup Ready — Step Through!</span>
                  ) : (
                    <span className="text-zinc-600">
                      Step {algStep} / {algMoves.length}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Algorithm Move Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3">
              {algMoves.map((mv, idx) => {
                const done = idx < algStep;
                const current = idx === algStep - 1;
                return (
                  <button
                    key={`${mv}-${idx}`}
                    type="button"
                    onClick={() => {
                      setAutoPlaying(false);
                      setAlgStep(idx + 1);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-mono text-sm font-bold transition ${
                      current
                        ? "bg-sky-700 text-white shadow-xs"
                        : done
                        ? "bg-sky-100 text-sky-900"
                        : "bg-white text-[#18181B] ring-1 ring-[#E4E4E7] hover:ring-sky-300"
                    }`}
                  >
                    {mv}
                  </button>
                );
              })}
            </div>

            {/* Playback Controls */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoPlaying(false);
                  setSetupApplied(true);
                  setAlgStep(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Setup Case
              </button>
              <button
                type="button"
                disabled={algStep === 0}
                onClick={() => {
                  setAutoPlaying(false);
                  setAlgStep((p) => Math.max(0, p - 1));
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-semibold text-[#18181B] hover:bg-zinc-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={algStep >= algMoves.length}
                onClick={() => {
                  setAutoPlaying(false);
                  setAlgStep((p) => Math.min(algMoves.length, p + 1));
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (algStep >= algMoves.length) setAlgStep(0);
                  setAutoPlaying((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-semibold text-[#18181B] hover:bg-zinc-50"
              >
                {autoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {autoPlaying ? "Pause" : "Auto-Play"}
              </button>
            </div>

            {/* Recognition & Fingertrick Notes */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
                <div className="font-bold">Recognition Cue</div>
                <p className="mt-1 leading-relaxed">{activeAlg.recognition}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
                <div className="font-bold">Fingertrick Tip</div>
                <p className="mt-1 leading-relaxed">{activeAlg.fingertrick}</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* === TAB 2: FREE SANDBOX & SCRAMBLE === */}
      {tab === "sandbox" && (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#18181B]">
                Free 3×3 Sandbox &amp; Scramble
              </h2>
              <p className="text-xs text-[#52525B]">
                Click any Singmaster move to test triggers, F2L ideas, or inspect a live 20-move scramble.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSandboxScramble}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Scramble (20 moves)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSandboxCube(createSolvedCube());
                  setSandboxHistory([]);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-semibold text-[#18181B] hover:bg-zinc-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Solved
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
            <div className="flex items-center justify-center rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6] p-5">
              <IsoCubeSvg cube={sandboxCube} size={255} />
            </div>
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6] p-5">
              <div className="text-xs font-semibold text-zinc-500">
                Full 6-Face Unfolded Net
              </div>
              <CubeNet cube={sandboxCube} />
              <div className="text-xs font-semibold">
                {isSolved(sandboxCube) ? (
                  <span className="text-emerald-700">✓ Solved</span>
                ) : (
                  <span className="text-sky-700">Scrambled / In Progress</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {SANDBOX_MOVES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleSandboxMove(m)}
                className="min-w-[46px] rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 font-mono text-sm font-bold text-[#18181B] transition hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800"
              >
                {m}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2.5 font-mono text-xs text-zinc-600">
            <strong>Moves: </strong>
            {sandboxHistory.length > 0 ? sandboxHistory.join(" ") : "(solved start)"}
          </div>
        </div>
      )}

      {/* === TAB 3: WCA SUB-60 TIMER === */}
      {tab === "timer" && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 text-center shadow-xs sm:p-8">
            <div className="mx-auto max-w-2xl rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-3 font-mono text-sm font-semibold tracking-wide text-[#18181B]">
              {scramble}
            </div>

            <div className="mt-6 flex flex-col items-center justify-center gap-3">
              {inspectSec !== null && !timerRunning && (
                <div className="rounded-full border border-amber-300 bg-amber-50 px-4 py-1 text-xs font-bold text-amber-900">
                  Inspection: {inspectSec}s left — plan your White Cross!
                </div>
              )}

              <div
                className={`font-mono text-6xl font-bold tracking-tight sm:text-7xl ${
                  timerRunning
                    ? "text-sky-700"
                    : elapsedMs > 0 && elapsedMs < 60000
                    ? "text-emerald-600"
                    : "text-[#18181B]"
                }`}
              >
                {formatTimeMs(elapsedMs)}
              </div>

              {!timerRunning && elapsedMs > 0 && elapsedMs < 60000 && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-bold text-emerald-800">
                  SUB-60! 🔥
                </span>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleTimer}
                  className={`inline-flex items-center gap-2 rounded-2xl px-7 py-3 text-sm font-bold text-white shadow-sm transition ${
                    timerRunning
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-sky-700 hover:bg-sky-800"
                  }`}
                >
                  {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {timerRunning ? "Stop" : "Start"}
                </button>
                <button
                  type="button"
                  disabled={timerRunning}
                  onClick={() => setInspectSec(15)}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-40"
                >
                  15s Inspection
                </button>
                <button
                  type="button"
                  disabled={timerRunning}
                  onClick={() => setScramble(generateScramble(20))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-xs font-semibold text-[#52525B] hover:bg-zinc-50 disabled:opacity-40"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  New Scramble
                </button>
              </div>
              <p className="text-[11px] text-zinc-400">
                Tip: press <kbd className="rounded border px-1.5 py-0.5 font-mono">Space</kbd> to start &amp; stop!
              </p>
            </div>

            <div className="mt-6 flex justify-center">
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3">
                <CubeNet cube={scrambledPreview} compact />
              </div>
            </div>
          </section>

          {/* Stats & Solve Log */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 text-center shadow-2xs">
              <div className="text-[11px] font-medium text-zinc-500">Best Single</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-emerald-700">
                {bestMs !== null ? formatTimeMs(bestMs) : "—"}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 text-center shadow-2xs">
              <div className="text-[11px] font-medium text-zinc-500">Average of 5 (Ao5)</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-sky-700">
                {ao5Ms !== null ? formatTimeMs(ao5Ms) : "—"}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 text-center shadow-2xs">
              <div className="text-[11px] font-medium text-zinc-500">Sub-60 Solves</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[#18181B]">
                {sub60Count} / {solves.length}
              </div>
            </div>
          </div>

          {solves.length > 0 && (
            <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-[#18181B]">
                  Recent Solves
                </h3>
                <button
                  type="button"
                  onClick={() => persistSolves([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] px-2.5 py-1 text-[11px] font-medium text-zinc-500 hover:text-rose-600"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              </div>
              <div className="mt-3 space-y-1.5">
                {solves.slice(0, 12).map((s, idx) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-zinc-400">
                        #{solves.length - idx}
                      </span>
                      <span
                        className={`font-mono text-sm font-bold ${
                          s.timeMs < 60000 ? "text-emerald-700" : "text-[#18181B]"
                        }`}
                      >
                        {formatTimeMs(s.timeMs)}
                      </span>
                      {s.timeMs < 60000 && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          SUB-60
                        </span>
                      )}
                    </div>
                    <span className="truncate font-mono text-[10px] text-zinc-500">
                      {s.scramble}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
