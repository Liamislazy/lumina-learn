import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { diagnosticAttemptSaveSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = diagnosticAttemptSaveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid attempt payload." },
        { status: 400 }
      );
    }

    const score = Math.min(parsed.data.score, parsed.data.total);
    const percentage = Math.round((score / parsed.data.total) * 100);

    const supabase = await createClient();
    const { data: attempt, error } = await supabase
      .from("diagnostic_attempts")
      .insert({
        user_id: OWNER_USER_ID,
        topic_id: parsed.data.topicId ?? null,
        topic_title: parsed.data.topicTitle,
        benchmark_key: parsed.data.benchmarkKey,
        benchmark_title: parsed.data.benchmarkTitle,
        score,
        total: parsed.data.total,
        percentage,
        duration_seconds: parsed.data.durationSeconds,
        weak_concepts: parsed.data.weakConcepts,
      })
      .select("*")
      .single();

    if (error) {
      console.error("Insert diagnostic_attempt failed:", error);
      return NextResponse.json(
        { error: "Failed to record diagnostic benchmark." },
        { status: 500 }
      );
    }

    // Lightly reinforce matching Knowledge Net neurons when score >= 60%
    let nodesUpdated = 0;
    if (percentage >= 60 && parsed.data.passedConcepts.length > 0) {
      const normalized = new Set(
        parsed.data.passedConcepts.map((c) => c.trim().toLowerCase())
      );

      let nodesQuery = supabase
        .from("knowledge_nodes")
        .select("id, label, mastery")
        .eq("user_id", OWNER_USER_ID);
      if (parsed.data.topicId) {
        nodesQuery = nodesQuery.eq("topic_id", parsed.data.topicId);
      }

      const { data: nodes } = await nodesQuery;
      for (const node of nodes ?? []) {
        const label = String(node.label ?? "").trim().toLowerCase();
        if (!label) continue;
        const matched = [...normalized].some(
          (concept) => label.includes(concept) || concept.includes(label)
        );
        if (!matched) continue;

        const currentMastery = Number.isFinite(Number(node.mastery))
          ? Number(node.mastery)
          : 0;
        const nextMastery = Math.min(1, Number((currentMastery + 0.08).toFixed(2)));
        if (nextMastery > currentMastery) {
          const { error: updErr } = await supabase
            .from("knowledge_nodes")
            .update({ mastery: nextMastery })
            .eq("id", node.id)
            .eq("user_id", OWNER_USER_ID);
          if (!updErr) nodesUpdated++;
        }
      }
    }

    return NextResponse.json({ attempt, nodesUpdated }, { status: 201 });
  } catch (err) {
    console.error("POST /api/workbench/attempts error:", err);
    return NextResponse.json(
      { error: "Unexpected error saving benchmark attempt." },
      { status: 500 }
    );
  }
}
