import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { generateImlcoProblem, MissingApiKeyError } from "@/lib/gemini";
import { IMLCO_PILLARS } from "@/lib/imlco-syllabus";
import { normalizeConceptLabel } from "@/lib/knowledge-graph";
import { imlcoProblemRequestSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = imlcoProblemRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }

    const pillar =
      IMLCO_PILLARS.find((p) => p.id === parsed.data.pillar) ?? IMLCO_PILLARS[0];

    // Identify the user's lowest-mastery concepts inside this pillar
    const pillarNorms = pillar.concepts.map((c) => normalizeConceptLabel(c.label));
    const { data: nodes } = await supabase
      .from("knowledge_nodes")
      .select("label, normalized_label, mastery")
      .eq("user_id", userId)
      .in("normalized_label", pillarNorms);

    const masteryByNorm = new Map(
      (nodes ?? []).map((n) => [n.normalized_label, Number(n.mastery ?? 0.3)])
    );

    const weakConcepts = [...pillar.concepts]
      .sort(
        (a, b) =>
          (masteryByNorm.get(normalizeConceptLabel(a.label)) ?? 0.3) -
          (masteryByNorm.get(normalizeConceptLabel(b.label)) ?? 0.3)
      )
      .slice(0, 3)
      .map((c) => c.label);

    const apiKey = request.headers.get("x-gemini-api-key");
    const problem = await generateImlcoProblem({
      pillar: pillar.id,
      pillarTitle: pillar.title,
      roundType: parsed.data.roundType,
      difficulty: parsed.data.difficulty,
      weakConcepts,
      apiKey,
    });

    return NextResponse.json({ problem });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("IMLC problem generation error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to generate problem.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
