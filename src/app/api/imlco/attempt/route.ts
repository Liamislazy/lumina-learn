import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { normalizeConceptLabel } from "@/lib/knowledge-graph";
import { imlcoOfflineAttemptSchema } from "@/types/learning";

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
    const parsed = imlcoOfflineAttemptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid attempt payload." },
        { status: 400 }
      );
    }

    const { data: attempt, error: insertError } = await supabase
      .from("imlco_attempts")
      .insert({
        user_id: userId,
        pillar: parsed.data.pillar,
        round_type: parsed.data.roundType,
        problem_title: parsed.data.problemTitle,
        problem_markdown: parsed.data.problemMarkdown,
        user_answer: parsed.data.userAnswer,
        score: parsed.data.score,
        mistake_summary: parsed.data.mistakeSummary.slice(0, 600),
        time_spent_seconds: parsed.data.timeSpentSeconds,
      })
      .select("*")
      .single();

    if (insertError || !attempt) {
      console.error("Failed to save offline IMLC attempt:", insertError);
      return NextResponse.json(
        { error: "Failed to log attempt." },
        { status: 500 }
      );
    }

    const now = new Date();
    const nowIso = now.toISOString();

    const weakSet = new Set(
      (parsed.data.weakConcepts.length > 0
        ? parsed.data.weakConcepts
        : parsed.data.score < 70
        ? parsed.data.relatedConcepts
        : []
      )
        .map((c) => normalizeConceptLabel(c))
        .filter(Boolean)
    );

    const allNorms = Array.from(
      new Set(
        [...parsed.data.relatedConcepts, ...parsed.data.weakConcepts]
          .map((c) => normalizeConceptLabel(c))
          .filter(Boolean)
      )
    );

    if (allNorms.length > 0) {
      const { data: matchingNodes } = await supabase
        .from("knowledge_nodes")
        .select("id, normalized_label, mastery, stability_days")
        .eq("user_id", userId)
        .in("normalized_label", allNorms);

      for (const node of matchingNodes ?? []) {
        const prevM = Number(node.mastery ?? 0.3);
        const prevS = Number(node.stability_days ?? 1.0);
        if (weakSet.has(node.normalized_label)) {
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
        } else if (parsed.data.score >= 80) {
          await supabase
            .from("knowledge_nodes")
            .update({
              mastery: Number(Math.min(1, prevM + 0.14).toFixed(2)),
              stability_days: Number(Math.min(365, prevS * 1.45).toFixed(2)),
              last_reviewed_at: nowIso,
              updated_at: nowIso,
            })
            .eq("id", node.id)
            .eq("user_id", userId);
        }
      }
    }

    // Update daily streak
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

    return NextResponse.json({ attempt });
  } catch (err) {
    console.error("IMLC offline attempt error:", err);
    return NextResponse.json(
      { error: "Unable to record attempt." },
      { status: 500 }
    );
  }
}
