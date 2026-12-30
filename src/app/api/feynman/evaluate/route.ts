import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  evaluateFeynmanExplanation,
  MissingApiKeyError,
} from "@/lib/gemini";
import {
  feynmanRequestSchema,
  type LearningStyle,
} from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = feynmanRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid explanation." },
        { status: 400 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("learning_style")
      .eq("id", userId)
      .maybeSingle();

    const apiKey = request.headers.get("x-gemini-api-key");
    const evaluation = await evaluateFeynmanExplanation({
      conceptLabel: parsed.data.conceptLabel,
      conceptSummary: parsed.data.conceptSummary,
      lessonContext: parsed.data.lessonContext,
      userExplanation: parsed.data.explanation,
      learningStyle:
        (profile?.learning_style as LearningStyle | undefined) ?? "balanced",
      apiKey,
    });

    let updatedMastery: number | null = null;
    if (parsed.data.nodeId) {
      const { data: node } = await supabase
        .from("knowledge_nodes")
        .select("id, mastery, stability_days, review_count")
        .eq("id", parsed.data.nodeId)
        .eq("user_id", userId)
        .maybeSingle();

      if (node) {
        const clarityNorm = evaluation.clarity_score / 100;
        const prevMastery = Number(node.mastery ?? 0.3);
        const nextMastery = Number(
          Math.max(0.15, Math.min(1, prevMastery * 0.4 + clarityNorm * 0.6)).toFixed(2)
        );
        const nextStability = Number(
          Math.max(
            0.5,
            Math.min(
              365,
              Number(node.stability_days ?? 1) *
                (clarityNorm >= 0.8 ? 1.8 : clarityNorm >= 0.6 ? 1.25 : 0.8)
            )
          ).toFixed(2)
        );
        await supabase
          .from("knowledge_nodes")
          .update({
            mastery: nextMastery,
            stability_days: nextStability,
            last_reviewed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", node.id)
          .eq("user_id", userId);
        updatedMastery = nextMastery;
      }
    }

    return NextResponse.json({ evaluation, updatedMastery });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Feynman evaluation error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to evaluate explanation.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
