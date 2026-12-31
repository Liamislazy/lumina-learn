"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  TUTOR_MODE_META,
  type TutorMessage,
  type TutorMode,
} from "@/types/learning";
import { getAiRequestHeaders } from "@/lib/client-key";

const MODES: TutorMode[] = ["tutor", "socratic", "eli5", "quiz"];

const STARTER_PROMPTS: Record<TutorMode, string[]> = {
  tutor: [
    "Connect this to something I already know.",
    "Give me another concrete example.",
    "Summarize this lesson in 3 bullets.",
  ],
  socratic: [
    "Test my intuition on the main idea.",
    "Ask me a question to check if I really get this.",
  ],
  eli5: [
    "Explain the core idea with an everyday analogy.",
    "What's the simplest mental picture for this?",
  ],
  quiz: [
    "Quiz me on this lesson!",
    "Give me a tricky scenario question.",
  ],
};

interface TutorPanelProps {
  topicId: string;
  lessonId: string | null;
  lessonTitle: string | null;
  messages: TutorMessage[];
  onMessagesChange: (next: TutorMessage[]) => void;
  queuedPrompt?: { id: number; text: string } | null;
  onQueuedPromptHandled?: () => void;
}

export function TutorPanel({
  topicId,
  lessonId,
  lessonTitle,
  messages,
  onMessagesChange,
  queuedPrompt,
  onQueuedPromptHandled,
}: TutorPanelProps) {
  const [mode, setMode] = useState<TutorMode>("tutor");
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastQueuedIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  useEffect(() => {
    if (!queuedPrompt || streaming) return;
    if (lastQueuedIdRef.current === queuedPrompt.id) return;
    lastQueuedIdRef.current = queuedPrompt.id;
    onQueuedPromptHandled?.();
    void sendMessage(queuedPrompt.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    setError(null);
    setInput("");
    setStreaming(true);

    const tempUserMsg: TutorMessage = {
      id: `temp-user-${Date.now()}`,
      user_id: "me",
      topic_id: topicId,
      lesson_id: lessonId,
      role: "user",
      content: trimmed,
      mode,
      created_at: new Date().toISOString(),
    };

    const tempAssistantId = `temp-assistant-${Date.now()}`;
    const tempAssistantMsg: TutorMessage = {
      id: tempAssistantId,
      user_id: "assistant",
      topic_id: topicId,
      lesson_id: lessonId,
      role: "assistant",
      content: "",
      mode,
      created_at: new Date().toISOString(),
    };

    const baseList = [...messages, tempUserMsg, tempAssistantMsg];
    onMessagesChange(baseList);

    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          topicId,
          lessonId,
          message: trimmed,
          mode,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error ?? "Unable to reach AI tutor.");
        onMessagesChange(messages);
        setStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setError("Streaming is unavailable in this browser.");
        onMessagesChange(messages);
        setStreaming(false);
        return;
      }

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        onMessagesChange(
          baseList.map((m) =>
            m.id === tempAssistantId ? { ...m, content: accumulated } : m
          )
        );
      }
    } catch {
      setError("Network error while contacting the tutor.");
      onMessagesChange(messages);
    } finally {
      setStreaming(false);
    }
  }

  async function handleClear() {
    if (!lessonId || streaming) return;
    try {
      const res = await fetch(`/api/tutor/chat?lessonId=${lessonId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onMessagesChange([]);
      }
    } catch {
      setError("Could not clear chat history.");
    }
  }

  return (
    <aside className="flex h-full w-full flex-col border-l border-[#E4E4E7] bg-[#FAF9F6]">
      {/* Header */}
      <div className="border-b border-[#E4E4E7] px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <MessageSquareText className="h-3.5 w-3.5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#18181B]">AI Tutor</h2>
              <p className="max-w-[200px] truncate text-[11px] text-zinc-500">
                {lessonTitle ?? "Lesson companion"}
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              disabled={streaming}
              title="Clear conversation"
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Mode Switcher */}
        <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-zinc-200/70 p-1">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                mode === m
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              {TUTOR_MODE_META[m].shortLabel}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-[#52525B]">
          {TUTOR_MODE_META[mode].description}
        </p>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 ? (
          <div className="pt-4">
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 text-center">
              <Sparkles className="mx-auto h-5 w-5 text-indigo-500" />
              <p className="mt-2 text-xs font-medium text-[#18181B]">
                Ask anything about this lesson
              </p>
              <p className="mt-0.5 text-[11px] text-[#52525B]">
                Try one of these prompts to kick off a conversation:
              </p>
            </div>

            <div className="mt-3 space-y-2">
              {STARTER_PROMPTS[mode].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="block w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#52525B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 ${
                  msg.role === "user"
                    ? "bg-[#18181B] text-xs leading-relaxed text-white"
                    : "border border-[#E4E4E7] bg-white text-[#27272A] shadow-2xs"
                }`}
              >
                {msg.role === "assistant" ? (
                  msg.content ? (
                    <div className="tutor-prose">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Thinking...
                    </span>
                  )
                ) : (
                  msg.content
                )}
              </div>
              {msg.role === "assistant" && (
                <span className="mt-1 px-1 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
                  {TUTOR_MODE_META[msg.mode]?.shortLabel ?? "Tutor"}
                </span>
              )}
            </div>
          ))
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mx-4 mb-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="border-t border-[#E4E4E7] bg-white p-3"
      >
        <div className="flex items-end gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-1.5 focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder={TUTOR_MODE_META[mode].placeholder}
            disabled={streaming}
            className="max-h-28 flex-1 resize-none bg-transparent px-2 py-1.5 text-xs text-[#18181B] placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            aria-label="Send message"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            {streaming ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </form>
    </aside>
  );
}
