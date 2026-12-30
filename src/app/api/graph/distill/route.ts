import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { distillSourceIntoGraph, MissingApiKeyError } from "@/lib/gemini";
import {
  edgePairKey,
  getPriorKnowledgeNodes,
  insertEdgeIfMissing,
  loadEnrichedGraph,
  normalizeConceptLabel,
} from "@/lib/knowledge-graph";
import { distillRequestSchema, type KnowledgeNode } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = distillRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid source text." },
        { status: 400 }
      );
    }

    const priorKnowledge = await getPriorKnowledgeNodes(supabase, userId);
    const apiKey = request.headers.get("x-gemini-api-key");

    const distilled = await distillSourceIntoGraph({
      title: parsed.data.title,
      rawText: parsed.data.text,
      priorKnowledge,
      apiKey,
    });

    const normLabels = distilled.concepts.map((c) => normalizeConceptLabel(c.label));
    const { data: existingRows } = await supabase
      .from("knowledge_nodes")
      .select("*")
      .eq("user_id", userId)
      .in("normalized_label", normLabels);

    const existingByNorm = new Map(
      ((existingRows ?? []) as KnowledgeNode[]).map((r) => [r.normalized_label, r])
    );

    const nodeByNorm = new Map<string, KnowledgeNode>();
    let addedNodesCount = 0;
    const nowIso = new Date().toISOString();

    for (const c of distilled.concepts) {
      const norm = normalizeConceptLabel(c.label);
      if (!norm || nodeByNorm.has(norm)) continue;

      const existing = existingByNorm.get(norm);
      if (existing) {
        nodeByNorm.set(norm, existing);
        continue;
      }

      const { data: inserted } = await supabase
        .from("knowledge_nodes")
        .insert({
          user_id: userId,
          topic_id: parsed.data.topicId ?? null,
          label: c.label.trim(),
          normalized_label: norm,
          summary: c.summary.trim(),
          mastery: 0.4,
          category: c.category,
          updated_at: nowIso,
        })
        .select("*")
        .single();

      if (inserted) {
        nodeByNorm.set(norm, inserted as KnowledgeNode);
        addedNodesCount++;
      }
    }

    const { data: currentEdges } = await supabase
      .from("knowledge_edges")
      .select("source_node_id, target_node_id")
      .eq("user_id", userId);

    const existingPairs = new Set(
      (currentEdges ?? []).map((e) => edgePairKey(e.source_node_id, e.target_node_id))
    );

    let addedEdgesCount = 0;

    for (const e of distilled.internal_edges) {
      const src = nodeByNorm.get(normalizeConceptLabel(e.source_label));
      const tgt = nodeByNorm.get(normalizeConceptLabel(e.target_label));
      if (!src || !tgt || src.id === tgt.id) continue;
      const inserted = await insertEdgeIfMissing(
        supabase,
        userId,
        {
          source_node_id: src.id,
          target_node_id: tgt.id,
          relation: e.relation,
          strength: e.strength,
          bridge_explanation: e.bridge_explanation,
        },
        existingPairs
      );
      if (inserted) addedEdgesCount++;
    }

    if (distilled.prior_bridges.length > 0) {
      const validTargetIds = new Set(priorKnowledge.map((n) => n.id));
      for (const b of distilled.prior_bridges) {
        if (!validTargetIds.has(b.existing_node_id)) continue;
        const src = nodeByNorm.get(normalizeConceptLabel(b.new_concept_label));
        if (!src || src.id === b.existing_node_id) continue;
        const inserted = await insertEdgeIfMissing(
          supabase,
          userId,
          {
            source_node_id: src.id,
            target_node_id: b.existing_node_id,
            relation: b.relation,
            strength: b.strength,
            bridge_explanation: b.bridge_explanation,
          },
          existingPairs
        );
        if (inserted) addedEdgesCount++;
      }
    }

    const graph = await loadEnrichedGraph(supabase, userId);

    return NextResponse.json({
      sourceSummary: distilled.source_summary,
      addedNodesCount,
      addedEdgesCount,
      graph,
    });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Distill source error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to distill source material.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
