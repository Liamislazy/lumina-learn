"use client";

import { useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Save, Trash2 } from "lucide-react";
import {
  LEARNING_STYLE_LABELS,
  type LearningStyle,
  type Profile,
} from "@/types/learning";
import {
  clearStoredGeminiKey,
  setStoredGeminiKey,
  useStoredGeminiKey,
} from "@/lib/client-key";

interface SettingsClientProps {
  initialProfile: Profile | null;
  hasServerKey: boolean;
}

export function SettingsClient({
  initialProfile,
  hasServerKey,
}: SettingsClientProps) {
  const [displayName, setDisplayName] = useState(
    initialProfile?.display_name ?? ""
  );
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(
    initialProfile?.learning_style ?? "balanced"
  );
  const [dailyGoal, setDailyGoal] = useState<number>(
    initialProfile?.daily_goal_minutes ?? 20
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const storedKey = useStoredGeminiKey();
  const [draftKey, setDraftKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<string | null>(null);
  const savedLocalKey = Boolean(storedKey);
  const apiKeyInput = draftKey ?? storedKey;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: displayName.trim() || null,
          learning_style: learningStyle,
          daily_goal_minutes: Number(dailyGoal),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveError(data?.error ?? "Could not save preferences.");
      } else {
        setSaveMessage("Learning preferences saved to your account.");
      }
    } catch {
      setSaveError("Network error while saving preferences.");
    } finally {
      setSaving(false);
    }
  }

  function handleSaveKey(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      clearStoredGeminiKey();
      setDraftKey("");
      setKeyStatus("Cleared local key.");
      return;
    }
    setStoredGeminiKey(trimmed);
    setDraftKey(null);
    setKeyStatus("Saved in your browser for AI requests.");
  }

  function handleClearKey() {
    clearStoredGeminiKey();
    setDraftKey("");
    setKeyStatus("Removed browser-local Gemini API key.");
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-8 sm:px-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#18181B]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Personalize how Lumina teaches and configure your Gemini AI connection.
        </p>
      </div>

      {/* Profile & Preferences */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs"
      >
        <h2 className="font-serif text-xl font-semibold text-[#18181B]">
          Learner Profile
        </h2>
        <p className="mt-1 text-xs text-[#52525B]">
          Personal workspace · Private Supabase storage
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="displayName"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#52525B]"
            >
              Display Name
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="dailyGoal"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#52525B]"
            >
              Daily Study Goal (minutes)
            </label>
            <input
              id="dailyGoal"
              type="number"
              min={5}
              max={480}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="mt-5">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#52525B]">
            Default Teaching Style
          </span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(
              Object.entries(LEARNING_STYLE_LABELS) as Array<
                [LearningStyle, { label: string; description: string }]
              >
            ).map(([value, meta]) => (
              <button
                key={value}
                type="button"
                onClick={() => setLearningStyle(value)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  learningStyle === value
                    ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-200"
                    : "border-[#E4E4E7] bg-[#FAF9F6] hover:border-zinc-300"
                }`}
              >
                <div className="text-sm font-semibold text-[#18181B]">
                  {meta.label}
                </div>
                <div className="mt-0.5 text-xs text-[#52525B]">
                  {meta.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] pt-5">
          <div className="text-xs">
            {saveMessage && (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                {saveMessage}
              </span>
            )}
            {saveError && (
              <span className="font-medium text-rose-600">{saveError}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#18181B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Preferences"}</span>
          </button>
        </div>
      </form>

      {/* Gemini API Key */}
      <form
        onSubmit={handleSaveKey}
        className="mt-6 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <KeyRound className="h-4 w-4" />
            </span>
            <h2 className="font-serif text-xl font-semibold text-[#18181B]">
              Gemini AI Connection
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              hasServerKey || savedLocalKey
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                hasServerKey || savedLocalKey ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {savedLocalKey
              ? "Using browser key"
              : hasServerKey
              ? "Server key active"
              : "Key required"}
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-[#52525B]">
          Powered by <code className="rounded bg-zinc-100 px-1 py-0.5">gemini-helium</code>.{" "}
          {hasServerKey
            ? "Your server already has GEMINI_API_KEY configured. You can optionally override it below."
            : "Add your Gemini API key below or set GEMINI_API_KEY in .env.local."}
          {" "}Browser keys are stored only in <code className="rounded bg-zinc-100 px-1 py-0.5">localStorage</code>{" "}
          on this device and never written to the database.
        </p>

        <div className="mt-4">
          <label
            htmlFor="geminiKey"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#52525B]"
          >
            Browser-Local Gemini API Key Override
          </label>
          <div className="relative flex items-center">
            <input
              id="geminiKey"
              type={showKey ? "text" : "password"}
              value={apiKeyInput}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="AIza..."
              autoComplete="off"
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] py-2.5 pl-3.5 pr-11 text-sm text-[#18181B] focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? "Hide API key" : "Show API key"}
              className="absolute right-2.5 rounded-lg p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-[#18181B]"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-emerald-700">
            {keyStatus ?? ""}
          </span>

          <div className="flex items-center gap-2">
            {savedLocalKey && (
              <button
                type="button"
                onClick={handleClearKey}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Save Key
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
