import { NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  IMLCO_PILLARS,
  IMLCO_SYNAPSES,
  IMLCO_TOPIC_TITLE,
} from "@/lib/imlco-syllabus";
import {
  edgePairKey,
  insertEdgeIfMissing,
  normalizeConceptLabel,
} from "@/lib/knowledge-graph";
import type { KnowledgeNode } from "@/types/learning";

export async function POST() {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    // 1. Check or create the IMLC 2026 Topic Roadmap
    const { data: existingTopic } = await supabase
      .from("topics")
      .select("id")
      .eq("user_id", userId)
      .eq("title", IMLCO_TOPIC_TITLE)
      .maybeSingle();

    let topicId = existingTopic?.id ?? null;
    let createdTopic = false;
    const lessonIdByConceptNorm = new Map<string, string>();

    if (!topicId) {
      const { data: newTopic, error: topicError } = await supabase
        .from("topics")
        .insert({
          user_id: userId,
          title: IMLCO_TOPIC_TITLE,
          goal: "Master all 6 official IMLC pillars—hand derivations, optimization & generalization, deep learning, frontier models, applications, and trustworthy AI—for Qualification, Pre-Final paper exam, and Final timed round.",
          level: "intermediate",
          summary:
            "Complete official IMLC 2026 syllabus from imlco.org/en/training across 6 pillars and 32 interconnected ML concepts.",
          estimated_hours: 18,
          accent_color: "indigo",
          status: "active",
        })
        .select("id")
        .single();

      if (topicError || !newTopic) {
        return NextResponse.json(
          { error: "Failed to create IMLC roadmap." },
          { status: 500 }
        );
      }

      topicId = newTopic.id;
      createdTopic = true;

      for (let mIdx = 0; mIdx < IMLCO_PILLARS.length; mIdx++) {
        const pillar = IMLCO_PILLARS[mIdx];
        const { data: modRow, error: modErr } = await supabase
          .from("modules")
          .insert({
            topic_id: topicId,
            user_id: userId,
            position: mIdx,
            title: pillar.title,
            description: pillar.description,
          })
          .select("id")
          .single();

        if (modErr || !modRow) continue;

        const lessonInserts = pillar.concepts.map((c, lIdx) => ({
          module_id: modRow.id,
          topic_id: topicId,
          user_id: userId,
          position: lIdx,
          title: c.label,
          objective: c.objective,
          estimated_minutes: c.estimatedMinutes,
          status: "not_started" as const,
        }));

        const { data: insertedLessons } = await supabase
          .from("lessons")
          .insert(lessonInserts)
          .select("id, title");

        for (const l of insertedLessons ?? []) {
          lessonIdByConceptNorm.set(normalizeConceptLabel(l.title), l.id);
        }
      }
    } else {
      const { data: existingLessons } = await supabase
        .from("lessons")
        .select("id, title")
        .eq("user_id", userId)
        .eq("topic_id", topicId);

      for (const l of existingLessons ?? []) {
        lessonIdByConceptNorm.set(normalizeConceptLabel(l.title), l.id);
      }
    }

    // 2. Upsert all 32 official IMLC concepts into Knowledge Net
    const allConcepts = IMLCO_PILLARS.flatMap((p) => p.concepts);
    const normLabels = allConcepts.map((c) => normalizeConceptLabel(c.label));

    const { data: existingNodes } = await supabase
      .from("knowledge_nodes")
      .select("*")
      .eq("user_id", userId)
      .in("normalized_label", normLabels);

    const existingByNorm = new Map(
      ((existingNodes ?? []) as KnowledgeNode[]).map((n) => [
        n.normalized_label,
        n,
      ])
    );

    const nodeIdByNorm = new Map<string, string>();
    let nodesSeeded = 0;
    const nowIso = new Date().toISOString();

    for (const c of allConcepts) {
      const norm = normalizeConceptLabel(c.label);
      const existing = existingByNorm.get(norm);
      const lessonId = lessonIdByConceptNorm.get(norm) ?? null;

      if (existing) {
        nodeIdByNorm.set(norm, existing.id);
        if (!existing.topic_id || !existing.lesson_id) {
          await supabase
            .from("knowledge_nodes")
            .update({
              topic_id: existing.topic_id ?? topicId,
              lesson_id: existing.lesson_id ?? lessonId,
              updated_at: nowIso,
            })
            .eq("id", existing.id)
            .eq("user_id", userId);
        }
      } else {
        const summaryWithFormula = c.formula
          ? `${c.summary} Key formula: $${c.formula}$.`
          : c.summary;
        const { data: inserted } = await supabase
          .from("knowledge_nodes")
          .insert({
            user_id: userId,
            topic_id: topicId,
            lesson_id: lessonId,
            label: c.label,
            normalized_label: norm,
            summary: summaryWithFormula,
            mastery: 0,
            category: c.category,
            updated_at: nowIso,
          })
          .select("id")
          .single();

        if (inserted) {
          nodeIdByNorm.set(norm, inserted.id);
          nodesSeeded++;
        }
      }
    }

    // 3. Wire curated prerequisite & cross-pillar analogy synapses
    const { data: existingEdges } = await supabase
      .from("knowledge_edges")
      .select("source_node_id, target_node_id")
      .eq("user_id", userId);

    const pairSet = new Set(
      (existingEdges ?? []).map((e) =>
        edgePairKey(e.source_node_id, e.target_node_id)
      )
    );

    let edgesSeeded = 0;
    for (const syn of IMLCO_SYNAPSES) {
      const srcId = nodeIdByNorm.get(normalizeConceptLabel(syn.sourceLabel));
      const tgtId = nodeIdByNorm.get(normalizeConceptLabel(syn.targetLabel));
      if (!srcId || !tgtId || srcId === tgtId) continue;
      const inserted = await insertEdgeIfMissing(
        supabase,
        userId,
        {
          source_node_id: srcId,
          target_node_id: tgtId,
          relation: syn.relation,
          strength: syn.strength,
          bridge_explanation: syn.bridgeExplanation,
        },
        pairSet
      );
      if (inserted) edgesSeeded++;
    }

    return NextResponse.json({
      topicId,
      createdTopic,
      nodesSeeded,
      edgesSeeded,
    });
  } catch (err) {
    console.error("IMLC seed error:", err);
    return NextResponse.json(
      { error: "Unable to seed IMLC syllabus." },
      { status: 500 }
    );
  }
}
