import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { analyzeImlcoPaper, MissingApiKeyError } from "@/lib/gemini";
import { IMLCO_PILLARS, IMLCO_TOPIC_TITLE } from "@/lib/imlco-syllabus";
import {
  edgePairKey,
  insertEdgeIfMissing,
  normalizeConceptLabel,
} from "@/lib/knowledge-graph";
import { imlcoPaperRequestSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = imlcoPaperRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid paper text." },
        { status: 400 }
      );
    }

    const syllabusLabels = IMLCO_PILLARS.flatMap((p) =>
      p.concepts.map((c) => c.label)
    );

    const apiKey = request.headers.get("x-gemini-api-key");
    const breakdown = await analyzeImlcoPaper({
      title: parsed.data.title,
      paperText: parsed.data.text,
      syllabusLabels,
      apiKey,
    });

    let wiredEdges = 0;
    let paperNodeId: string | null = null;

    if (parsed.data.wireToGraph) {
      const { data: imlcoTopic } = await supabase
        .from("topics")
        .select("id")
        .eq("user_id", userId)
        .eq("title", IMLCO_TOPIC_TITLE)
        .maybeSingle();

      const label = breakdown.paper_title.slice(0, 100);
      const norm = normalizeConceptLabel(label);

      const { data: existingPaperNode } = await supabase
        .from("knowledge_nodes")
        .select("id")
        .eq("user_id", userId)
        .eq("normalized_label", norm)
        .maybeSingle();

      if (existingPaperNode) {
        paperNodeId = existingPaperNode.id;
      } else {
        const { data: inserted } = await supabase
          .from("knowledge_nodes")
          .insert({
            user_id: userId,
            topic_id: imlcoTopic?.id ?? null,
            label,
            normalized_label: norm,
            summary: breakdown.core_problem.slice(0, 480),
            mastery: 0.45,
            category: "mental_model",
          })
          .select("id")
          .single();
        paperNodeId = inserted?.id ?? null;
      }

      if (paperNodeId && breakdown.syllabus_links.length > 0) {
        const targetNorms = breakdown.syllabus_links.map((s) =>
          normalizeConceptLabel(s.concept_label)
        );
        const [{ data: targetNodes }, { data: currentEdges }] = await Promise.all([
          supabase
            .from("knowledge_nodes")
            .select("id, normalized_label")
            .eq("user_id", userId)
            .in("normalized_label", targetNorms),
          supabase
            .from("knowledge_edges")
            .select("source_node_id, target_node_id")
            .eq("user_id", userId),
        ]);

        const targetByNorm = new Map(
          (targetNodes ?? []).map((n) => [n.normalized_label, n.id])
        );
        const pairSet = new Set(
          (currentEdges ?? []).map((e) =>
            edgePairKey(e.source_node_id, e.target_node_id)
          )
        );

        for (const link of breakdown.syllabus_links) {
          const targetId = targetByNorm.get(
            normalizeConceptLabel(link.concept_label)
          );
          if (!targetId || targetId === paperNodeId) continue;
          const added = await insertEdgeIfMissing(
            supabase,
            userId,
            {
              source_node_id: paperNodeId,
              target_node_id: targetId,
              relation: link.relation,
              strength: 0.85,
              bridge_explanation: link.explanation,
            },
            pairSet
          );
          if (added) wiredEdges++;
        }
      }
    }

    return NextResponse.json({ breakdown, paperNodeId, wiredEdges });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("IMLC paper analysis error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to analyze paper.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
