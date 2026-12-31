import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { gradeImlcoSolution, MissingApiKeyError } from "@/lib/gemini";
import { normalizeConceptLabel } from "@/lib/knowledge-graph";
import { imlcoGradeRequestSchema } from "@/types/learning";

function isSameUtcDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

function isYesterdayUtc(prev: Date, now: Date): boolean {
  const yesterday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1)
  );
  return isSameUtcDay(prev, yesterday);
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = imlcoGradeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
        { status: 400 }
      );
    }

    const apiKey = request.headers.get("x-gemini-api-key");
    const grade = await gradeImlcoSolution({
      problemMarkdown: parsed.data.problemMarkdown,
      referenceSolution: parsed.data.referenceSolution,
      userAnswer: parsed.data.userAnswer,
      apiKey,
    });

    const mistakeSummary =
      grade.mistake_steps.length > 0
        ? grade.mistake_steps
            .map((m) => `${m.step}: ${m.issue}`)
            .join(" | ")
            .slice(0, 600)
        : grade.key_takeaway;

    const { data: attempt } = await supabase
      .from("imlco_attempts")
      .insert({
        user_id: userId,
        pillar: parsed.data.pillar,
        round_type: parsed.data.roundType,
        problem_title: parsed.data.problemTitle,
        problem_markdown: parsed.data.problemMarkdown,
        user_answer: parsed.data.userAnswer,
        score: grade.score,
        mistake_summary: mistakeSummary,
        time_spent_seconds: parsed.data.timeSpentSeconds,
      })
      .select("*")
      .single();

    // Update mastery & FSRS review schedule for related/mistake concepts
    const conceptsToSync = Array.from(
      new Set([
        ...parsed.data.relatedConcepts,
        ...grade.concepts_to_review,
      ])
    )
      .map((c) => normalizeConceptLabel(c))
      .filter(Boolean);

    const now = new Date();
    const nowIso = now.toISOString();

    if (conceptsToSync.length > 0) {
      const { data: matchingNodes } = await supabase
        .from("knowledge_nodes")
        .select("id, mastery, stability_days")
        .eq("user_id", userId)
        .in("normalized_label", conceptsToSync);

      for (const node of matchingNodes ?? []) {
        const prevM = Number(node.mastery ?? 0.3);
        const prevS = Number(node.stability_days ?? 1.0);
        if (grade.score >= 80) {
          await supabase
            .from("knowledge_nodes")
            .update({
              mastery: Number(Math.min(1, prevM + 0.18).toFixed(2)),
              stability_days: Number(Math.min(365, prevS * 1.6).toFixed(2)),
              last_reviewed_at: nowIso,
              updated_at: nowIso,
            })
            .eq("id", node.id)
            .eq("user_id", userId);
        } else if (grade.score < 70) {
          // Schedule weak/mistake concepts right into Active Recall Review!
          await supabase
            .from("knowledge_nodes")
            .update({
              mastery: Number(Math.max(0.15, prevM - 0.1).toFixed(2)),
              stability_days: Number(Math.max(0.3, prevS * 0.6).toFixed(2)),
              next_review_at: nowIso,
              updated_at: nowIso,
            })
            .eq("id", node.id)
            .eq("user_id", userId);
        }
      }
    }

    // Update study streak
    const { data: profile } = await supabase
      .from("profiles")
      .select("streak_days, last_studied_at")
      .eq("id", userId)
      .maybeSingle();

    let nextStreak = 1;
    if (profile?.last_studied_at) {
      const prevDate = new Date(profile.last_studied_at);
      if (isSameUtcDay(prevDate, now)) {
        nextStreak = Math.max(1, profile.streak_days ?? 1);
      } else if (isYesterdayUtc(prevDate, now)) {
        nextStreak = (profile.streak_days ?? 0) + 1;
      }
    }

    await supabase
      .from("profiles")
      .update({
        streak_days: nextStreak,
        last_studied_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", userId);

    return NextResponse.json({ grade, attempt });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("IMLC grading error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to grade your solution.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
