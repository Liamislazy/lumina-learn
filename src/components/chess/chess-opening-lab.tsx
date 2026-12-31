"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Compass,
  FlipVertical2,
  Lightbulb,
  RotateCcw,
  Swords,
  Trophy,
} from "lucide-react";
import {
  computeBoardAtPly,
  type ChessOpeningLine,
  type PieceCode,
} from "@/lib/caro-kann-lines";
import { ChessPiece } from "./chess-pieces";

type LabMode = "explore" | "drill";

const FILES_WHITE = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS_WHITE = [8, 7, 6, 5, 4, 3, 2, 1];
const FILES_BLACK = ["h", "g", "f", "e", "d", "c", "b", "a"];
const RANKS_BLACK = [1, 2, 3, 4, 5, 6, 7, 8];

export interface ChessOpeningLabProps {
  badgeLabel: string;
  headline: string;
  description: string;
  playerSide: "w" | "b";
  lines: ChessOpeningLine[];
}

function tagBadgeClass(tag: ChessOpeningLine["tag"]) {
  switch (tag) {
    case "Core":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "Trap Defense":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "Dynamic":
      return "border-violet-200 bg-violet-50 text-violet-800";
    case "Anti-Caro":
      return "border-sky-200 bg-sky-50 text-sky-800";
  }
}

export function ChessOpeningLab({
  badgeLabel,
  headline,
  description,
  playerSide,
  lines,
}: ChessOpeningLabProps) {
  const isWhite = playerSide === "w";
  const sideName = isWhite ? "White" : "Black";
  const oppName = isWhite ? "Black" : "White";
  const oppSide: "w" | "b" = isWhite ? "b" : "w";

  const [lineId, setLineId] = useState(lines[0].id);
  const [mode, setMode] = useState<LabMode>("explore");
  // Black at bottom when playing Black; White at bottom when playing White
  const [flipped, setFlipped] = useState(!isWhite);
  const [ply, setPly] = useState(0);

  // Drill mode state
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [drillFeedback, setDrillFeedback] = useState<{
    tone: "emerald" | "amber" | "indigo";
    text: string;
  } | null>(null);
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});
  const replyTimerRef = useRef<number | null>(null);

  const line = useMemo(
    () => lines.find((l) => l.id === lineId) ?? lines[0],
    [lines, lineId]
  );

  const board = useMemo(() => computeBoardAtPly(line.moves, ply), [line, ply]);
  const lastMove = ply > 0 ? line.moves[ply - 1] : null;
  const expectedMove = ply < line.moves.length ? line.moves[ply] : null;
  const drillComplete = mode === "drill" && ply >= line.moves.length;

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  // Keyboard stepping in Explore mode
  useEffect(() => {
    if (mode !== "explore") return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        setPly((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        setPly((prev) => Math.min(line.moves.length, prev + 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, line.moves.length]);

  function clearReplyTimer() {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  }

  function scheduleOpponentReply(targetLine: ChessOpeningLine, fromPly: number) {
    clearReplyTimer();
    const nextMove = targetLine.moves[fromPly];
    if (!nextMove || nextMove.side !== oppSide) return;
    replyTimerRef.current = window.setTimeout(() => {
      setPly(fromPly + 1);
      setDrillFeedback({
        tone: "indigo",
        text: `${oppName} played ${nextMove.san}. Your turn as ${sideName}!`,
      });
    }, 480);
  }

  function selectLine(nextId: string, nextMode?: LabMode) {
    clearReplyTimer();
    const m = nextMode ?? mode;
    const target = lines.find((l) => l.id === nextId) ?? lines[0];
    setLineId(nextId);
    setSelectedSquare(null);
    setShowHint(false);
    setPly(0);
    setMode(m);
    if (m === "drill") {
      if (target.moves[0]?.side === oppSide) {
        setDrillFeedback({
          tone: "indigo",
          text: `Get ready — ${oppName} makes the opening move...`,
        });
        scheduleOpponentReply(target, 0);
      } else {
        setDrillFeedback({
          tone: "indigo",
          text: `Your turn as ${sideName}! Play move 1 on the board.`,
        });
      }
    } else {
      setDrillFeedback(null);
    }
  }

  function switchMode(nextMode: LabMode) {
    selectLine(lineId, nextMode);
  }

  function handleSquareClick(sq: string) {
    if (mode !== "drill" || drillComplete || !expectedMove) return;
    if (expectedMove.side !== playerSide) return;

    const piece = board[sq];
    const isOwnPiece = piece?.startsWith(playerSide) ?? false;

    if (!selectedSquare) {
      if (isOwnPiece) {
        setSelectedSquare(sq);
      }
      return;
    }

    if (selectedSquare === sq) {
      setSelectedSquare(null);
      return;
    }

    if (isOwnPiece) {
      setSelectedSquare(sq);
      return;
    }

    if (selectedSquare === expectedMove.from && sq === expectedMove.to) {
      const nextPly = ply + 1;
      setPly(nextPly);
      setSelectedSquare(null);
      setShowHint(false);

      if (nextPly >= line.moves.length) {
        setMasteredIds((prev) => ({ ...prev, [line.id]: true }));
        setDrillFeedback({
          tone: "emerald",
          text: `Spot on! ${expectedMove.san} — Line Mastered!`,
        });
      } else {
        setDrillFeedback({
          tone: "emerald",
          text: `Spot on! ${expectedMove.san} — ${expectedMove.comment}`,
        });
        scheduleOpponentReply(line, nextPly);
      }
    } else {
      setSelectedSquare(null);
      setDrillFeedback({
        tone: "amber",
        text: `Not quite (${selectedSquare}→${sq}). Look for ${sideName}'s thematic move, or tap Hint!`,
      });
    }
  }

  function handleNextLine() {
    const idx = lines.findIndex((l) => l.id === line.id);
    const next = lines[(idx + 1) % lines.length];
    selectLine(next.id, "drill");
  }

  const movePairs = useMemo(() => {
    const out: Array<{
      num: number;
      wIdx: number;
      wSan: string;
      bIdx: number | null;
      bSan: string | null;
    }> = [];
    for (let i = 0; i < line.moves.length; i += 2) {
      out.push({
        num: Math.floor(i / 2) + 1,
        wIdx: i,
        wSan: line.moves[i].san,
        bIdx: i + 1 < line.moves.length ? i + 1 : null,
        bSan: i + 1 < line.moves.length ? line.moves[i + 1].san : null,
      });
    }
    return out;
  }, [line.moves]);

  const files = flipped ? FILES_BLACK : FILES_WHITE;
  const ranks = flipped ? RANKS_BLACK : RANKS_WHITE;
  const masteredCount = Object.values(masteredIds).filter(Boolean).length;

  const headerGradient = isWhite
    ? "from-[#2D1F0D] via-[#473114] to-[#63421B]"
    : "from-[#10291E] via-[#173D2C] to-[#1E4D37]";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Header Strip */}
      <section
        className={`overflow-hidden rounded-3xl bg-gradient-to-br ${headerGradient} p-6 text-white shadow-sm sm:p-7`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90">
              <Compass className="h-3.5 w-3.5" />
              <span>{badgeLabel}</span>
            </div>
            <h1 className="mt-2.5 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
              {headline}
            </h1>
            <p className="mt-1 text-sm text-white/85">{description}</p>
          </div>
          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center backdrop-blur-sm">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
              Session Mastery
            </div>
            <div className="font-serif text-2xl font-semibold text-white">
              {masteredCount} / {lines.length}
            </div>
            <div className="text-[10px] text-white/75">lines drilled</div>
          </div>
        </div>
      </section>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Line Selector */}
        <aside className="space-y-3 lg:col-span-4">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs">
            <h2 className="font-serif text-lg font-semibold text-[#18181B]">
              Repertoire Lines ({lines.length})
            </h2>
            <div className="mt-3 space-y-1.5">
              {lines.map((l) => {
                const active = l.id === line.id;
                const mastered = Boolean(masteredIds[l.id]);
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => selectLine(l.id)}
                    className={`block w-full rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-emerald-500 bg-emerald-50/75 text-emerald-950"
                        : "border-[#E4E4E7] bg-[#FAF9F6] text-[#27272A] hover:border-zinc-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{l.title}</span>
                      {mastered && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      )}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[10px] text-zinc-500">
                        {l.subtitle}
                      </span>
                      <span
                        className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold ${tagBadgeClass(
                          l.tag
                        )}`}
                      >
                        {l.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Board & Controls */}
        <section className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs sm:p-6">
            {/* Mode Switcher & Flip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
              <div className="inline-flex rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-0.5">
                <button
                  type="button"
                  onClick={() => switchMode("explore")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mode === "explore"
                      ? "bg-emerald-700 text-white shadow-xs"
                      : "text-[#52525B] hover:text-[#18181B]"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Line Explorer</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("drill")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mode === "drill"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-[#52525B] hover:text-[#18181B]"
                  }`}
                >
                  <Swords className="h-3.5 w-3.5" />
                  <span>Opening Drill (Play {sideName})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#52525B] hover:border-zinc-300 hover:text-[#18181B]"
              >
                <FlipVertical2 className="h-3.5 w-3.5" />
                <span>{flipped ? "Black Bottom" : "White Bottom"}</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* 8x8 Chessboard (Chess.com Basic Green Skin) */}
              <div className="md:col-span-7">
                <div className="mx-auto aspect-square w-full max-w-[460px] overflow-hidden rounded-lg shadow-lg ring-1 ring-black/15">
                  <div className="grid h-full w-full grid-cols-8 grid-rows-8">
                    {ranks.map((rank, rIdx) =>
                      files.map((file, fIdx) => {
                        const sq = `${file}${rank}`;
                        const fileNum = file.charCodeAt(0) - 97;
                        const isLight = (fileNum + rank) % 2 === 0;
                        const piece: PieceCode | undefined = board[sq];
                        const isLastMove =
                          lastMove?.from === sq || lastMove?.to === sq;
                        const isSelected = selectedSquare === sq;
                        const isHintFrom =
                          mode === "drill" &&
                          showHint &&
                          expectedMove?.from === sq;
                        const isHintTo =
                          mode === "drill" &&
                          showHint &&
                          expectedMove?.to === sq;

                        let squareColor = isLight ? "#EBECD0" : "#739552";
                        if (isLastMove) {
                          squareColor = isLight ? "#F5F682" : "#B9CA43";
                        }
                        if (isSelected) {
                          squareColor = isLight ? "#F6F669" : "#BACA2B";
                        }
                        const coordColor = isLight ? "#739552" : "#EBECD0";

                        return (
                          <button
                            key={sq}
                            type="button"
                            onClick={() => handleSquareClick(sq)}
                            aria-label={`${sq}${piece ? ` ${piece}` : ""}`}
                            style={{ backgroundColor: squareColor }}
                            className={`relative flex items-center justify-center transition-colors ${
                              isSelected ? "ring-2 ring-inset ring-black/20" : ""
                            } ${
                              isHintFrom
                                ? "ring-4 ring-inset ring-amber-400"
                                : isHintTo && piece
                                ? "ring-4 ring-inset ring-sky-400"
                                : ""
                            } ${
                              mode === "drill"
                                ? "cursor-pointer hover:brightness-[0.97]"
                                : "cursor-default"
                            }`}
                          >
                            {fIdx === 0 && (
                              <span
                                style={{ color: coordColor }}
                                className="pointer-events-none absolute left-[3px] top-[2px] z-20 text-[10px] font-bold leading-none"
                              >
                                {rank}
                              </span>
                            )}
                            {rIdx === 7 && (
                              <span
                                style={{ color: coordColor }}
                                className="pointer-events-none absolute bottom-[1px] right-[3px] z-20 text-[10px] font-bold leading-none"
                              >
                                {file}
                              </span>
                            )}
                            {isHintTo && !piece && (
                              <span className="pointer-events-none absolute h-[32%] w-[32%] rounded-full bg-black/20" />
                            )}
                            {piece && (
                              <ChessPiece
                                piece={piece}
                                className="relative z-10 h-[84%] w-[84%] select-none"
                              />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Explore Playback Controls */}
                {mode === "explore" && (
                  <div className="mx-auto mt-3 flex max-w-[460px] items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={ply === 0}
                      onClick={() => setPly(0)}
                      aria-label="Start position"
                      className="rounded-xl border border-[#E4E4E7] bg-white p-2 text-[#18181B] hover:bg-zinc-50 disabled:opacity-40"
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={ply === 0}
                      onClick={() => setPly((p) => Math.max(0, p - 1))}
                      aria-label="Previous move"
                      className="rounded-xl border border-[#E4E4E7] bg-white p-2 text-[#18181B] hover:bg-zinc-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="min-w-[82px] text-center font-mono text-xs font-semibold text-zinc-600">
                      Move {ply} / {line.moves.length}
                    </span>
                    <button
                      type="button"
                      disabled={ply >= line.moves.length}
                      onClick={() =>
                        setPly((p) => Math.min(line.moves.length, p + 1))
                      }
                      aria-label="Next move"
                      className="rounded-xl border border-[#E4E4E7] bg-white p-2 text-[#18181B] hover:bg-zinc-50 disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={ply >= line.moves.length}
                      onClick={() => setPly(line.moves.length)}
                      aria-label="Final position"
                      className="rounded-xl border border-[#E4E4E7] bg-white p-2 text-[#18181B] hover:bg-zinc-50 disabled:opacity-40"
                    >
                      <ChevronsRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Drill Controls */}
                {mode === "drill" && (
                  <div className="mx-auto mt-3 flex max-w-[460px] flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={drillComplete || expectedMove?.side !== playerSide}
                      onClick={() => setShowHint(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-40"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      Show Hint
                    </button>
                    <button
                      type="button"
                      onClick={() => selectLine(line.id, "drill")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#52525B] hover:bg-zinc-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restart Drill
                    </button>
                    {drillComplete && (
                      <button
                        type="button"
                        onClick={handleNextLine}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <Trophy className="h-3.5 w-3.5" />
                        Drill Next Line
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Commentary & Move List */}
              <div className="flex flex-col space-y-4 md:col-span-5">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#18181B]">
                    {line.title}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                    {line.subtitle}
                  </p>
                </div>

                {mode === "drill" && drillFeedback ? (
                  <div
                    className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                      drillFeedback.tone === "emerald"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                        : drillFeedback.tone === "amber"
                        ? "border-amber-200 bg-amber-50 text-amber-950"
                        : "border-indigo-200 bg-indigo-50 text-indigo-950"
                    }`}
                  >
                    {drillFeedback.text}
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5 text-xs leading-relaxed text-[#27272A]">
                    {lastMove ? (
                      <>
                        <div className="mb-1 font-mono font-bold text-emerald-800">
                          {Math.ceil(ply / 2)}
                          {lastMove.side === "w" ? "." : "..."} {lastMove.san}
                        </div>
                        <p>{lastMove.comment}</p>
                      </>
                    ) : (
                      <p>
                        Press <strong>Next Move</strong> (or your keyboard{" "}
                        <code>→</code> arrow) to walk through the opening step by step.
                      </p>
                    )}
                  </div>
                )}

                <div className="flex-1 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-wide text-zinc-500">
                    Move List
                  </div>
                  <div className="space-y-1 text-xs">
                    {movePairs.map((pair) => {
                      const wVisible =
                        mode === "explore" ||
                        ply > pair.wIdx ||
                        (!isWhite && ply > pair.wIdx);
                      const bVisible =
                        pair.bIdx !== null &&
                        (mode === "explore" || ply > pair.bIdx);
                      return (
                        <div
                          key={pair.num}
                          className="grid grid-cols-12 items-center gap-1"
                        >
                          <span className="col-span-2 font-mono text-[11px] text-zinc-400">
                            {pair.num}.
                          </span>
                          <button
                            type="button"
                            disabled={mode === "drill"}
                            onClick={() => setPly(pair.wIdx + 1)}
                            className={`col-span-5 rounded-md px-2 py-1 text-left font-mono text-[11px] transition ${
                              ply === pair.wIdx + 1
                                ? "bg-emerald-700 font-bold text-white"
                                : mode === "explore"
                                ? "hover:bg-zinc-200/70 text-[#18181B]"
                                : "text-[#18181B]"
                            }`}
                          >
                            {wVisible ? pair.wSan : isWhite ? "?" : "..."}
                          </button>
                          <button
                            type="button"
                            disabled={mode === "drill" || pair.bIdx === null}
                            onClick={() =>
                              pair.bIdx !== null && setPly(pair.bIdx + 1)
                            }
                            className={`col-span-5 rounded-md px-2 py-1 text-left font-mono text-[11px] transition ${
                              pair.bIdx !== null && ply === pair.bIdx + 1
                                ? "bg-emerald-700 font-bold text-white"
                                : mode === "explore" && pair.bIdx !== null
                                ? "hover:bg-zinc-200/70 text-[#18181B]"
                                : "text-[#18181B]"
                            }`}
                          >
                            {pair.bSan
                              ? bVisible
                                ? pair.bSan
                                : isWhite
                                ? "..."
                                : "?"
                              : ""}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
