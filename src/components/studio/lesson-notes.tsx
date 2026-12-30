"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Loader2, NotebookPen } from "lucide-react";

interface LessonNotesProps {
  lessonId: string;
  initialNotes: string;
  onSaved?: (notes: string) => void;
}

export function LessonNotes({
  lessonId,
  initialNotes,
  onSaved,
}: LessonNotesProps) {
  const [open, setOpen] = useState(Boolean(initialNotes.trim()));
  const [notes, setNotes] = useState(initialNotes);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function scheduleSave(nextText: string) {
    setNotes(nextText);
    setSaveState("saving");
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/lessons/${lessonId}/notes`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notes: nextText }),
        });
        if (!mountedRef.current) return;
        if (res.ok) {
          setSaveState("saved");
          onSaved?.(nextText);
        } else {
          setSaveState("error");
        }
      } catch {
        if (mountedRef.current) setSaveState("error");
      }
    }, 650);
  }

  return (
    <section className="mt-8 rounded-2xl border border-[#E4E4E7] bg-[#FAF9F6]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-2">
          <NotebookPen className="h-4 w-4 text-indigo-600" />
          <h2 className="font-serif text-lg font-semibold text-[#18181B]">
            My Study Notes
          </h2>
          {notes.trim().length > 0 && !open && (
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              Saved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {open && saveState === "saving" && (
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
              <Loader2 className="h-3 w-3 animate-spin" />
              Saving...
            </span>
          )}
          {open && saveState === "saved" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
              <Check className="h-3 w-3" />
              Saved
            </span>
          )}
          {open && saveState === "error" && (
            <span className="text-[11px] font-medium text-rose-600">
              Save failed
            </span>
          )}
          {open ? (
            <ChevronUp className="h-4 w-4 text-zinc-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-zinc-400" />
          )}
        </div>
      </button>

      {open && (
        <div className="border-t border-[#E4E4E7] p-4">
          <textarea
            rows={5}
            value={notes}
            onChange={(e) => scheduleSave(e.target.value)}
            placeholder="Jot down your own analogies, open questions, or summary in plain words. Auto-saves to your private Supabase database..."
            className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#18181B] placeholder:text-zinc-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          />
        </div>
      )}
    </section>
  );
}
