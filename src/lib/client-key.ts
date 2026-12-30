import { useSyncExternalStore } from "react";

export const GEMINI_KEY_STORAGE_KEY = "lumina_gemini_api_key";
const KEY_CHANGE_EVENT = "lumina-gemini-key-change";

export function getStoredGeminiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(GEMINI_KEY_STORAGE_KEY)?.trim() ?? "";
  } catch {
    return "";
  }
}

export function setStoredGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = key.trim();
    if (trimmed) {
      window.localStorage.setItem(GEMINI_KEY_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(GEMINI_KEY_STORAGE_KEY);
    }
    window.dispatchEvent(new Event(KEY_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearStoredGeminiKey(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GEMINI_KEY_STORAGE_KEY);
    window.dispatchEvent(new Event(KEY_CHANGE_EVENT));
  } catch {
    // Ignore
  }
}

function subscribeToKeyStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(KEY_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(KEY_CHANGE_EVENT, handler);
  };
}

export function useStoredGeminiKey(): string {
  return useSyncExternalStore(
    subscribeToKeyStore,
    getStoredGeminiKey,
    () => ""
  );
}

export function getAiRequestHeaders(extra?: Record<string, string>): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(extra ?? {}),
  };
  const key = getStoredGeminiKey();
  if (key) {
    headers["x-gemini-api-key"] = key;
  }
  return headers;
}
