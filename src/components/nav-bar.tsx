import Link from "next/link";
import { Flame, Layers, Network, Settings, Sparkles, Swords } from "lucide-react";

interface NavBarProps {
  displayName?: string | null;
  streakDays?: number;
  activePath?: "dashboard" | "graph" | "review" | "quest" | "settings" | "studio";
  dueReviewCount?: number;
}

export function NavBar({
  displayName,
  streakDays = 0,
  activePath,
  dueReviewCount = 0,
}: NavBarProps) {
  const initial = (displayName || "L").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-[#18181B] transition hover:opacity-85"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-serif text-xl font-semibold tracking-tight">
              Lumina
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              href="/dashboard"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activePath === "dashboard"
                  ? "bg-white text-[#18181B] shadow-xs ring-1 ring-[#E4E4E7]"
                  : "text-[#52525B] hover:bg-zinc-200/50 hover:text-[#18181B]"
              }`}
            >
              Library
            </Link>
            <Link
              href="/graph"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activePath === "graph"
                  ? "bg-white text-indigo-700 shadow-xs ring-1 ring-indigo-200"
                  : "text-[#52525B] hover:bg-zinc-200/50 hover:text-[#18181B]"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Knowledge Net</span>
            </Link>
            <Link
              href="/review"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activePath === "review"
                  ? "bg-white text-emerald-700 shadow-xs ring-1 ring-emerald-200"
                  : "text-[#52525B] hover:bg-zinc-200/50 hover:text-[#18181B]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Review</span>
              {dueReviewCount > 0 && (
                <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {dueReviewCount}
                </span>
              )}
            </Link>
            <Link
              href="/quest"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activePath === "quest"
                  ? "bg-white text-violet-800 shadow-xs ring-1 ring-violet-200"
                  : "text-[#52525B] hover:bg-zinc-200/50 hover:text-[#18181B]"
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Study Quest</span>
            </Link>
            <Link
              href="/settings"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activePath === "settings"
                  ? "bg-white text-[#18181B] shadow-xs ring-1 ring-[#E4E4E7]"
                  : "text-[#52525B] hover:bg-zinc-200/50 hover:text-[#18181B]"
              }`}
            >
              Settings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"
            title="Daily study streak"
          >
            <Flame className="h-3.5 w-3.5 text-amber-600" />
            <span>
              {streakDays} {streakDays === 1 ? "day" : "days"}
            </span>
          </div>

          <Link
            href="/graph"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] transition hover:border-indigo-300 hover:text-indigo-700 sm:hidden"
            aria-label="Knowledge Net"
          >
            <Network className="h-4 w-4" />
          </Link>

          <Link
            href="/review"
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] transition hover:border-emerald-300 hover:text-emerald-700 sm:hidden"
            aria-label="Review"
          >
            <Layers className="h-4 w-4" />
            {dueReviewCount > 0 && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-[#FAF9F6]" />
            )}
          </Link>

          <Link
            href="/quest"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] transition hover:border-violet-300 hover:text-violet-700 sm:hidden"
            aria-label="Study Quest"
          >
            <Swords className="h-4 w-4" />
          </Link>

          <Link
            href="/settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] transition hover:border-zinc-300 hover:text-[#18181B] sm:hidden"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </Link>

          <Link
            href="/settings"
            className="hidden h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-200 sm:flex"
            title={displayName || "Personal workspace"}
          >
            {initial}
          </Link>
        </div>
      </div>
    </header>
  );
}
