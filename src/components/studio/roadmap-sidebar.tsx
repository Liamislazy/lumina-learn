"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Dot,
} from "lucide-react";
import type { ModuleWithLessons, Topic } from "@/types/learning";
import { getAccent } from "@/lib/accent";

interface RoadmapSidebarProps {
  topic: Topic;
  modules: ModuleWithLessons[];
  activeLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
  onCloseMobile?: () => void;
}

export function RoadmapSidebar({
  topic,
  modules,
  activeLessonId,
  onSelectLesson,
  onCloseMobile,
}: RoadmapSidebarProps) {
  const accent = getAccent(topic.accent_color);
  const allLessons = modules.flatMap((m) => m.lessons);
  const completedCount = allLessons.filter((l) => l.status === "completed").length;
  const pct =
    allLessons.length > 0
      ? Math.round((completedCount / allLessons.length) * 100)
      : 0;

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  function toggleModule(id: string) {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-[#E4E4E7] bg-[#FAF9F6]">
      <div className="border-b border-[#E4E4E7] p-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] transition hover:text-[#18181B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Library</span>
        </Link>

        <h2 className="mt-3 font-serif text-lg font-semibold leading-snug text-[#18181B]">
          {topic.title}
        </h2>

        <div className="mt-2.5 flex items-center justify-between text-xs">
          <span className="font-medium text-[#52525B]">
            {completedCount} of {allLessons.length} completed
          </span>
          <span className="font-semibold text-[#18181B]">{pct}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
          <div
            className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-2">
        {modules.map((mod, mIdx) => {
          const isCollapsed = Boolean(collapsed[mod.id]);
          const modDone = mod.lessons.filter((l) => l.status === "completed").length;

          return (
            <div key={mod.id} className="rounded-xl">
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left transition hover:bg-zinc-200/50"
              >
                {isCollapsed ? (
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                ) : (
                  <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                      Module {mIdx + 1}
                    </span>
                    <span className="text-[11px] font-medium text-zinc-400">
                      {modDone}/{mod.lessons.length}
                    </span>
                  </div>
                  <div className="truncate text-xs font-semibold text-[#18181B]">
                    {mod.title}
                  </div>
                </div>
              </button>

              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5 pl-2">
                  {mod.lessons.map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectLesson(lesson.id);
                            onCloseMobile?.();
                          }}
                          className={`group flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                            isActive
                              ? "bg-white text-indigo-700 shadow-xs ring-1 ring-indigo-200"
                              : "text-[#52525B] hover:bg-zinc-200/50 hover:text-[#18181B]"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {lesson.status === "completed" ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : lesson.status === "in_progress" ? (
                              <span className="flex h-4 w-4 items-center justify-center">
                                <Dot className="h-6 w-6 text-indigo-600" />
                              </span>
                            ) : (
                              <Circle className="h-4 w-4 text-zinc-300 group-hover:text-zinc-400" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-xs leading-snug ${
                                isActive ? "font-semibold" : "font-medium"
                              }`}
                            >
                              {lesson.title}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-400">
                              <Clock className="h-3 w-3" />
                              <span>{lesson.estimated_minutes} min</span>
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
