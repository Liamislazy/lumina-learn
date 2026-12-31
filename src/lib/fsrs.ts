/**
 * FSRS-inspired spaced repetition scheduler for Knowledge Net neurons.
 * Uses exponential memory stability decay: R(t) = exp(-t / S)
 */

export type ReviewRating = 1 | 2 | 3 | 4;

export interface ReviewState {
  stability_days: number;
  difficulty: number;
  mastery: number;
  review_count: number;
  last_reviewed_at: string | null;
  next_review_at: string;
}

export interface ReviewOutcome {
  stability_days: number;
  difficulty: number;
  mastery: number;
  review_count: number;
  last_reviewed_at: string;
  next_review_at: string;
  intervalDays: number;
  intervalLabel: string;
}

export const RATING_META: Record<
  ReviewRating,
  { label: string; hint: string; key: string; tone: "rose" | "amber" | "emerald" | "sky" }
> = {
  1: { label: "Forgot", hint: "Reset soon", key: "1", tone: "rose" },
  2: { label: "Hard", hint: "Fuzzy recall", key: "2", tone: "amber" },
  3: { label: "Good", hint: "Solid recall", key: "3", tone: "emerald" },
  4: { label: "Easy", hint: "Instant", key: "4", tone: "sky" },
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_MINUTE = 60 * 1000;

export function formatIntervalDays(days: number): string {
  if (days < 1 / 24) {
    const mins = Math.max(5, Math.round(days * 24 * 60));
    return `${mins} min`;
  }
  if (days < 1) {
    const hrs = Math.max(1, Math.round(days * 24));
    return `${hrs}h`;
  }
  if (days < 30) {
    const d = Math.round(days);
    return `${d} ${d === 1 ? "day" : "days"}`;
  }
  const months = Math.round((days / 30) * 10) / 10;
  return `${months} mo`;
}

export function computeRetrievability(
  stabilityDays: number,
  lastReviewedAt: string | null | undefined,
  nowMs = Date.now()
): number {
  const safeS = Math.max(0.1, Number(stabilityDays) || 1);
  if (!lastReviewedAt) {
    return 0.45;
  }
  const prevMs = new Date(lastReviewedAt).getTime();
  if (!Number.isFinite(prevMs) || prevMs >= nowMs) {
    return 1;
  }
  const elapsedDays = (nowMs - prevMs) / MS_PER_DAY;
  const r = Math.exp(-elapsedDays / safeS);
  return Math.max(0, Math.min(1, r));
}

export function computeNextReview(
  state: Partial<ReviewState>,
  rating: ReviewRating,
  now = new Date()
): ReviewOutcome {
  const prevS = Math.max(0.25, Number(state.stability_days) || 1.0);
  const prevD = Math.max(0.05, Math.min(1.0, Number(state.difficulty) || 0.3));
  const rawMastery = Number(state.mastery);
  const prevMastery = Number.isFinite(rawMastery)
    ? Math.max(0, Math.min(1, rawMastery))
    : 0;
  const prevCount = Math.max(0, Number(state.review_count) || 0);
  const r = computeRetrievability(prevS, state.last_reviewed_at, now.getTime());

  let nextS = prevS;
  let nextD = prevD;
  let nextMastery = prevMastery;
  let intervalDays = 1;

  if (rating === 1) {
    // Forgot: shrink stability, raise difficulty slightly, quick 10-minute re-review
    nextS = Math.max(0.25, prevS * 0.4);
    nextD = Math.min(1.0, prevD + 0.12);
    nextMastery = Math.max(0.15, prevMastery - 0.18);
    intervalDays = 10 / (24 * 60);
  } else if (rating === 2) {
    // Hard: modest stability gain, slight difficulty increase
    const factor = 1.2 + (1 - r) * 0.4;
    nextS = Math.max(0.5, prevS * factor);
    nextD = Math.min(1.0, prevD + 0.04);
    nextMastery = Math.min(0.95, Math.max(prevMastery + 0.05, 0.5));
    intervalDays = Math.min(365, Math.max(0.5, nextS * 0.8));
  } else if (rating === 3) {
    // Good: strong FSRS-style stability boost (larger when recalled near forgetting curve)
    const boost = 1.7 + (1 - prevD) * 0.9 + (1 - r) * 0.7;
    nextS = Math.min(365, Math.max(1.0, prevS * (prevCount === 0 ? 1.5 : boost)));
    nextD = Math.max(0.05, prevD - 0.03);
    nextMastery = Math.min(1.0, Math.max(prevMastery + 0.15, 0.7));
    intervalDays = nextS;
  } else {
    // Easy: rapid growth, lower difficulty, high mastery
    const boost = 2.5 + (1 - prevD) * 1.1 + (1 - r) * 0.8;
    nextS = Math.min(365, Math.max(3.0, prevS * (prevCount === 0 ? 4.0 : boost)));
    nextD = Math.max(0.05, prevD - 0.08);
    nextMastery = Math.min(1.0, Math.max(prevMastery + 0.25, 0.9));
    intervalDays = nextS * 1.25;
  }

  const clampedS = Number(Math.max(0.1, Math.min(999, nextS)).toFixed(2));
  const clampedD = Number(Math.max(0.05, Math.min(1, nextD)).toFixed(2));
  const clampedM = Number(Math.max(0, Math.min(1, nextMastery)).toFixed(2));
  const nextReviewMs =
    intervalDays < 1 / 24
      ? now.getTime() + Math.max(5, Math.round(intervalDays * 24 * 60)) * MS_PER_MINUTE
      : now.getTime() + intervalDays * MS_PER_DAY;

  return {
    stability_days: clampedS,
    difficulty: clampedD,
    mastery: clampedM,
    review_count: prevCount + 1,
    last_reviewed_at: now.toISOString(),
    next_review_at: new Date(nextReviewMs).toISOString(),
    intervalDays,
    intervalLabel: formatIntervalDays(intervalDays),
  };
}

export function previewReviewIntervals(
  state: Partial<ReviewState>,
  now = new Date()
): Record<ReviewRating, string> {
  return {
    1: computeNextReview(state, 1, now).intervalLabel,
    2: computeNextReview(state, 2, now).intervalLabel,
    3: computeNextReview(state, 3, now).intervalLabel,
    4: computeNextReview(state, 4, now).intervalLabel,
  };
}
