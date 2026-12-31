"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Box,
  ClipboardList,
  Crown,
  Menu,
  MessageSquareText,
  Trophy,
  X,
} from "lucide-react";
import type {
  Lesson,
  LessonBridgeView,
  ModuleWithLessons,
  Topic,
  TutorMessage,
} from "@/types/learning";
import type { ImlcoAttempt } from "@/lib/imlco-syllabus";
import type {
  DiagnosticAttemptRecord,
  DiagnosticBenchmark,
  WorkbenchProjectRecord,
} from "@/lib/workbench-catalog";
import { getAiRequestHeaders } from "@/lib/client-key";
import {
  ImlcoClient,
  type ImlcoConceptStatus,
} from "@/components/imlco/imlco-client";
import { CaroKannLab } from "@/components/chess/caro-kann-lab";
import { ChessOpeningLab } from "@/components/chess/chess-opening-lab";
import { QUEENS_GAMBIT_LINES } from "@/lib/queens-gambit-lines";
import { RubikLab } from "@/components/rubik/rubik-lab";
import { CourseBonusTasks } from "./course-bonus-tasks";
import { RoadmapSidebar } from "./roadmap-sidebar";
import { LessonViewer } from "./lesson-viewer";
import { TutorPanel } from "./tutor-panel";

interface LearningStudioProps {
  topic: Topic;
  initialModules: ModuleWithLessons[];
  initialLessonId: string | null;
  initialMessagesByLesson: Record<string, TutorMessage[]>;
  initialBridgesByLesson?: Record<string, LessonBridgeView[]>;
  imlcoCourseData?: {
    conceptStatus: Record<string, ImlcoConceptStatus>;
    attempts: ImlcoAttempt[];
  } | null;
  chessLabVariant?: "caro-kann" | "queens-gambit" | null;
  hasRubikLab?: boolean;
  initialBonusProjects?: WorkbenchProjectRecord[];
  initialBonusAttempts?: DiagnosticAttemptRecord[];
  courseBenchmarks?: DiagnosticBenchmark[];
  initialView?: "lessons" | "lab" | "bonus";
}

export function LearningStudio({
  topic,
  initialModules,
  initialLessonId,
  initialMessagesByLesson,
  initialBridgesByLesson = {},
  imlcoCourseData = null,
  chessLabVariant = null,
  hasRubikLab = false,
  initialBonusProjects = [],
  initialBonusAttempts = [],
  courseBenchmarks = [],
  initialView = "lessons",
}: LearningStudioProps) {
  const hasCourseLab =
    Boolean(imlcoCourseData) || Boolean(chessLabVariant) || hasRubikLab;
  const [courseView, setCourseView] = useState<"lessons" | "lab" | "bonus">(
    initialView === "lab" && !hasCourseLab ? "lessons" : initialView
  );
  const [bonusProjects, setBonusProjects] =
    useState<WorkbenchProjectRecord[]>(initialBonusProjects);
  const [bonusAttempts, setBonusAttempts] =
    useState<DiagnosticAttemptRecord[]>(initialBonusAttempts);
  const [modules, setModules] = useState<ModuleWithLessons[]>(initialModules);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    initialLessonId
  );
  const [messagesByLesson, setMessagesByLesson] = useState<
    Record<string, TutorMessage[]>
  >(initialMessagesByLesson);
  const [bridgesByLesson, setBridgesByLesson] = useState<
    Record<string, LessonBridgeView[]>
  >(initialBridgesByLesson);
  const [queuedPrompt, setQueuedPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);

  const [generatingLessonId, setGeneratingLessonId] = useState<string | null>(
    null
  );
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [missingKey, setMissingKey] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [mobileRoadmapOpen, setMobileRoadmapOpen] = useState(false);
  const [mobileTutorOpen, setMobileTutorOpen] = useState(false);

  const attemptedAutoGenerate = useRef<Set<string>>(new Set());

  const flatLessons = useMemo(() => {
    const out: Array<{ lesson: Lesson; moduleTitle: string }> = [];
    for (const mod of modules) {
      for (const lesson of mod.lessons) {
        out.push({ lesson, moduleTitle: mod.title });
      }
    }
    return out;
  }, [modules]);

  const activeEntryIndex = flatLessons.findIndex(
    (entry) => entry.lesson.id === activeLessonId
  );
  const activeEntry =
    activeEntryIndex >= 0 ? flatLessons[activeEntryIndex] : flatLessons[0] ?? null;
  const activeLesson = activeEntry?.lesson ?? null;
  const prevLesson =
    activeEntryIndex > 0 ? flatLessons[activeEntryIndex - 1].lesson : null;
  const nextLesson =
    activeEntryIndex >= 0 && activeEntryIndex < flatLessons.length - 1
      ? flatLessons[activeEntryIndex + 1].lesson
      : null;

  const updateLessonInState = useCallback((updated: Lesson) => {
    setModules((prev) =>
      prev.map((mod) => ({
        ...mod,
        lessons: mod.lessons.map((l) => (l.id === updated.id ? updated : l)),
      }))
    );
  }, []);

  const handleGenerateLesson = useCallback(
    async (lessonId: string, force = false) => {
      setLessonError(null);
      setMissingKey(false);
      setGeneratingLessonId(lessonId);

      try {
        const res = await fetch(`/api/lessons/${lessonId}/generate`, {
          method: "POST",
          headers: getAiRequestHeaders(),
          body: JSON.stringify({ force }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data?.code === "MISSING_API_KEY") {
            setMissingKey(true);
          }
          setLessonError(data?.error ?? "Unable to generate lesson content.");
          return;
        }

        if (data?.lesson) {
          updateLessonInState(data.lesson as Lesson);
        }
        if (Array.isArray(data?.bridges)) {
          setBridgesByLesson((prev) => ({
            ...prev,
            [lessonId]: data.bridges as LessonBridgeView[],
          }));
        }
      } catch {
        setLessonError("Network error while generating this lesson.");
      } finally {
        setGeneratingLessonId((prev) => (prev === lessonId ? null : prev));
      }
    },
    [updateLessonInState]
  );

  // Auto-generate when selecting an ungenerated lesson
  useEffect(() => {
    if (!activeLesson) return;
    if (activeLesson.content_markdown) return;
    if (attemptedAutoGenerate.current.has(activeLesson.id)) return;
    attemptedAutoGenerate.current.add(activeLesson.id);
    const id = activeLesson.id;
    const timer = setTimeout(() => {
      void handleGenerateLesson(id, false);
    }, 0);
    return () => clearTimeout(timer);
  }, [activeLesson, handleGenerateLesson]);

  function handleSelectLesson(lessonId: string) {
    setActiveLessonId(lessonId);
    setLessonError(null);
    setMissingKey(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("lesson", lessonId);
      window.history.replaceState({}, "", url.toString());
    }
  }

  async function handleToggleComplete() {
    if (!activeLesson || updatingStatus) return;
    setUpdatingStatus(true);
    const nextStatus =
      activeLesson.status === "completed" ? "in_progress" : "completed";

    try {
      const res = await fetch(`/api/lessons/${activeLesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.lesson) {
        updateLessonInState(data.lesson as Lesson);
      }
    } finally {
      setUpdatingStatus(false);
    }
  }

  const currentMessages = activeLesson
    ? messagesByLesson[activeLesson.id] ?? []
    : [];
  const currentBridges = activeLesson
    ? bridgesByLesson[activeLesson.id] ?? []
    : [];

  const handleAskTutorAnalogy = useCallback((bridge: LessonBridgeView) => {
    setQueuedPrompt({
      id: Date.now(),
      text: `Help me understand "${bridge.localLabel}" faster by comparing it to "${bridge.targetLabel}"${bridge.targetTopicTitle ? ` from ${bridge.targetTopicTitle}` : ""}. Show what maps directly and where the analogy breaks down.`,
    });
    setMobileTutorOpen(true);
  }, []);

  const handleAskTutorQuestion = useCallback((prompt: string) => {
    setQueuedPrompt({ id: Date.now(), text: prompt });
    setMobileTutorOpen(true);
  }, []);

  const completedBonusCount = useMemo(
    () => bonusProjects.filter((p) => p.status === "shipped").length,
    [bonusProjects]
  );

  const activeLessonBonusProject = useMemo(() => {
    if (!activeLesson) return null;
    const key = `lesson-${activeLesson.id}`;
    return bonusProjects.find((p) => p.template_key === key) ?? null;
  }, [activeLesson, bonusProjects]);

  const handleUpsertBonusProject = useCallback((project: WorkbenchProjectRecord) => {
    setBonusProjects((prev) => {
      const idx = prev.findIndex((p) => p.id === project.id);
      if (idx >= 0) {
        return prev.map((p) => (p.id === project.id ? project : p));
      }
      return [project, ...prev];
    });
  }, []);

  const handleDeleteBonusProject = useCallback((id: string) => {
    setBonusProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleAddBonusAttempt = useCallback((attempt: DiagnosticAttemptRecord) => {
    setBonusAttempts((prev) => [attempt, ...prev]);
  }, []);

  function handleSwitchView(nextView: "lessons" | "lab" | "bonus") {
    setCourseView(nextView);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextView === "lab" || nextView === "bonus") {
        url.searchParams.set("view", nextView);
      } else {
        url.searchParams.delete("view");
      }
      window.history.replaceState({}, "", url.toString());
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-white">
      {/* Course Mode Bar (shown for every course so Bonus Tasks stay integrated) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {imlcoCourseData ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              <Trophy className="h-3 w-3" />
              Official Competition Course
            </span>
          ) : hasRubikLab ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800">
              <Box className="h-3 w-3" />
              Speedcubing Course
            </span>
          ) : chessLabVariant ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              <Crown className="h-3 w-3" />
              Interactive Chess Course
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#52525B]">
              <BookOpen className="h-3 w-3 text-indigo-600" />
              Course Studio
            </span>
          )}
          <span className="hidden truncate text-xs font-semibold text-[#18181B] sm:inline">
            {topic.title}
          </span>
        </div>

        <div className="inline-flex shrink-0 rounded-xl border border-[#E4E4E7] bg-white p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => handleSwitchView("lessons")}
            className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              courseView === "lessons"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Lessons &amp; Tutor</span>
          </button>
          {hasCourseLab && (
            <button
              type="button"
              onClick={() => handleSwitchView("lab")}
              className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                courseView === "lab"
                  ? imlcoCourseData
                    ? "bg-amber-500 text-[#18181B] shadow-xs"
                    : hasRubikLab
                    ? "bg-sky-700 text-white shadow-xs"
                    : "bg-emerald-700 text-white shadow-xs"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              {imlcoCourseData ? (
                <Trophy className="h-3.5 w-3.5" />
              ) : hasRubikLab ? (
                <Box className="h-3.5 w-3.5" />
              ) : (
                <Crown className="h-3.5 w-3.5" />
              )}
              <span>
                {imlcoCourseData
                  ? "Course Labs & Exam Sim"
                  : hasRubikLab
                  ? "3×3 Cube Lab & Timer"
                  : "Interactive Chessboard & Drills"}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSwitchView("bonus")}
            className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              courseView === "bonus"
                ? "bg-[#18181B] text-white shadow-xs"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>Bonus Tasks</span>
            {completedBonusCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                  courseView === "bonus"
                    ? "bg-emerald-500 text-white"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {completedBonusCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {courseView === "bonus" ? (
        <div className="flex-1 overflow-y-auto bg-[#FAF9F6]">
          <CourseBonusTasks
            topicId={topic.id}
            topicTitle={topic.title}
            projects={bonusProjects}
            attempts={bonusAttempts}
            benchmarks={courseBenchmarks}
            onProjectCreated={handleUpsertBonusProject}
            onProjectUpdated={handleUpsertBonusProject}
            onProjectDeleted={handleDeleteBonusProject}
            onAttemptSaved={handleAddBonusAttempt}
          />
        </div>
      ) : courseView === "lab" && imlcoCourseData ? (
        <div className="flex-1 overflow-y-auto bg-[#FAF9F6]">
          <ImlcoClient
            embedded
            initialTopicId={topic.id}
            initialConceptStatus={imlcoCourseData.conceptStatus}
            initialAttempts={imlcoCourseData.attempts}
            onJumpToLesson={(lessonId) => {
              handleSelectLesson(lessonId);
              handleSwitchView("lessons");
            }}
          />
        </div>
      ) : courseView === "lab" && chessLabVariant === "caro-kann" ? (
        <div className="flex-1 overflow-y-auto bg-[#FAF9F6]">
          <CaroKannLab />
        </div>
      ) : courseView === "lab" && chessLabVariant === "queens-gambit" ? (
        <div className="flex-1 overflow-y-auto bg-[#FAF9F6]">
          <ChessOpeningLab
            badgeLabel="Interactive Queen's Gambit Board · 0 AI tokens"
            headline="Explore & Drill All 8 Core Lines as White"
            description="Step through move-by-move master commentary, or switch to Drill Mode and play White's exact Queen's Gambit moves on the board."
            playerSide="w"
            lines={QUEENS_GAMBIT_LINES}
          />
        </div>
      ) : courseView === "lab" && hasRubikLab ? (
        <div className="flex-1 overflow-y-auto bg-[#FAF9F6]">
          <RubikLab />
        </div>
      ) : (
        <>
          {/* Mobile Sub-toolbar */}
          <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileRoadmapOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B]"
        >
          <Menu className="h-3.5 w-3.5" />
          <span>Roadmap</span>
        </button>

        <span className="max-w-[160px] truncate text-xs font-semibold text-[#52525B]">
          {activeLesson?.title ?? topic.title}
        </span>

        <button
          type="button"
          onClick={() => setMobileTutorOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white xl:hidden"
        >
          <MessageSquareText className="h-3.5 w-3.5" />
          <span>Tutor</span>
        </button>
      </div>

      {/* Desktop tablet tutor toggle when lg..xl */}
      <div className="hidden items-center justify-between border-b border-[#E4E4E7] bg-[#FAF9F6] px-5 py-2 lg:flex xl:hidden">
        <div className="flex items-center gap-2 text-xs text-[#52525B]">
          <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
          <span className="font-semibold text-[#18181B]">{topic.title}</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileTutorOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
        >
          <MessageSquareText className="h-3.5 w-3.5" />
          <span>Open AI Tutor</span>
        </button>
      </div>

      {/* 3-pane Main Layout */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar (Desktop) */}
        <div className="hidden h-full w-72 shrink-0 lg:block">
          <RoadmapSidebar
            topic={topic}
            modules={modules}
            activeLessonId={activeLesson?.id ?? null}
            onSelectLesson={handleSelectLesson}
          />
        </div>

        {/* Center Lesson Content */}
        <LessonViewer
          lesson={activeLesson}
          moduleTitle={activeEntry?.moduleTitle ?? ""}
          bridges={currentBridges}
          loading={Boolean(
            activeLesson && generatingLessonId === activeLesson.id
          )}
          error={lessonError}
          missingKey={missingKey}
          updatingStatus={updatingStatus}
          prevLesson={prevLesson}
          nextLesson={nextLesson}
          onGenerate={(force) => {
            if (activeLesson) void handleGenerateLesson(activeLesson.id, force);
          }}
          onToggleComplete={handleToggleComplete}
          onNavigateLesson={handleSelectLesson}
          onAskTutorAnalogy={handleAskTutorAnalogy}
          onAskTutorQuestion={handleAskTutorQuestion}
          onNotesSaved={(lessonId, notes) => {
            setModules((prev) =>
              prev.map((mod) => ({
                ...mod,
                lessons: mod.lessons.map((l) =>
                  l.id === lessonId ? { ...l, personal_notes: notes } : l
                ),
              }))
            );
          }}
          topicTitle={topic.title}
          lessonIndex={Math.max(0, activeEntryIndex)}
          bonusProject={activeLessonBonusProject}
          courseBenchmarks={courseBenchmarks}
          bonusAttempts={bonusAttempts}
          onBonusProjectSaved={handleUpsertBonusProject}
          onBonusAttemptSaved={handleAddBonusAttempt}
          onOpenAllBonusTasks={() => handleSwitchView("bonus")}
        />

        {/* Right AI Tutor Panel (Desktop XL) */}
        <div className="hidden h-full w-[360px] shrink-0 xl:block">
          <TutorPanel
            topicId={topic.id}
            lessonId={activeLesson?.id ?? null}
            lessonTitle={activeLesson?.title ?? null}
            messages={currentMessages}
            queuedPrompt={queuedPrompt}
            onQueuedPromptHandled={() => setQueuedPrompt(null)}
            onMessagesChange={(next) => {
              if (!activeLesson) return;
              setMessagesByLesson((prev) => ({
                ...prev,
                [activeLesson.id]: next,
              }));
            }}
          />
        </div>
      </div>

      {/* Mobile Roadmap Drawer */}
      {mobileRoadmapOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setMobileRoadmapOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[#FAF9F6] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileRoadmapOpen(false)}
              aria-label="Close roadmap"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
            <RoadmapSidebar
              topic={topic}
              modules={modules}
              activeLessonId={activeLesson?.id ?? null}
              onSelectLesson={handleSelectLesson}
              onCloseMobile={() => setMobileRoadmapOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Mobile/Tablet Tutor Drawer */}
      {mobileTutorOpen && (
        <div className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setMobileTutorOpen(false)}
          />
          <div className="relative z-10 flex h-full w-96 max-w-[92vw] flex-col bg-[#FAF9F6] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileTutorOpen(false)}
              aria-label="Close tutor"
              className="absolute right-3 top-3 z-20 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
            <TutorPanel
              topicId={topic.id}
              lessonId={activeLesson?.id ?? null}
              lessonTitle={activeLesson?.title ?? null}
              messages={currentMessages}
              queuedPrompt={queuedPrompt}
              onQueuedPromptHandled={() => setQueuedPrompt(null)}
              onMessagesChange={(next) => {
                if (!activeLesson) return;
                setMessagesByLesson((prev) => ({
                  ...prev,
                  [activeLesson.id]: next,
                }));
              }}
            />
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
