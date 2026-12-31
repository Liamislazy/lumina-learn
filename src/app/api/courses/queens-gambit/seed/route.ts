import { NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  QUEENS_GAMBIT_MODULES,
  QUEENS_GAMBIT_NEURONS,
  QUEENS_GAMBIT_SYNAPSES,
  QUEENS_GAMBIT_TOPIC_TITLE,
} from "@/lib/queens-gambit-course";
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

    // 1. Check or create the Queen's Gambit Mastery Course (100% pre-written, 0 API tokens)
    const { data: existingTopic } = await supabase
      .from("topics")
      .select("id")
      .eq("user_id", userId)
      .eq("title", QUEENS_GAMBIT_TOPIC_TITLE)
      .maybeSingle();

    let topicId = existingTopic?.id ?? null;
    let createdTopic = false;
    let lessonsSeeded = 0;
    const lessonIdByNorm = new Map<string, string>();
    const nowIso = new Date().toISOString();

    if (!topicId) {
      const { data: newTopic, error: topicError } = await supabase
        .from("topics")
        .insert({
          user_id: userId,
          title: QUEENS_GAMBIT_TOPIC_TITLE,
          goal: "Master White's premier classical opening (1.d4 d5 2.c4)—crushing QGD, QGA, Slav, Semi-Slav, Albin, and Tarrasch with Carlsbad Minority Attacks, IQP sieges, and an interactive chessboard drill trainer.",
          level: "beginner",
          summary:
            "5 modules · 15 pre-written lessons · 45 quiz questions · 8 interactive board lines + Caro-Kann bridges (0 AI tokens).",
          estimated_hours: 4.5,
          accent_color: "amber",
          status: "active",
        })
        .select("id")
        .single();

      if (topicError || !newTopic) {
        return NextResponse.json(
          { error: "Failed to create Queen's Gambit course." },
          { status: 500 }
        );
      }

      topicId = newTopic.id;
      createdTopic = true;

      for (let mIdx = 0; mIdx < QUEENS_GAMBIT_MODULES.length; mIdx++) {
        const mod = QUEENS_GAMBIT_MODULES[mIdx];
        const { data: modRow, error: modErr } = await supabase
          .from("modules")
          .insert({
            topic_id: topicId,
            user_id: userId,
            position: mIdx,
            title: mod.title,
            description: mod.description,
          })
          .select("id")
          .single();

        if (modErr || !modRow) continue;

        const lessonInserts = mod.lessons.map((l, lIdx) => ({
          module_id: modRow.id,
          topic_id: topicId,
          user_id: userId,
          position: lIdx,
          title: l.title,
          objective: l.objective,
          estimated_minutes: l.estimatedMinutes,
          status: "not_started" as const,
          content_markdown: l.content_markdown,
          key_concepts: l.key_concepts,
          check_questions: l.check_questions,
          updated_at: nowIso,
        }));

        const { data: insertedLessons } = await supabase
          .from("lessons")
          .insert(lessonInserts)
          .select("id, title");

        for (const l of insertedLessons ?? []) {
          lessonIdByNorm.set(normalizeConceptLabel(l.title), l.id);
          lessonsSeeded++;
        }
      }
    } else {
      const { data: existingLessons } = await supabase
        .from("lessons")
        .select("id, title, content_markdown")
        .eq("user_id", userId)
        .eq("topic_id", topicId);

      const seedByNorm = new Map(
        QUEENS_GAMBIT_MODULES.flatMap((m) => m.lessons).map((l) => [
          normalizeConceptLabel(l.title),
          l,
        ])
      );

      for (const l of existingLessons ?? []) {
        const norm = normalizeConceptLabel(l.title);
        lessonIdByNorm.set(norm, l.id);
        const seed = seedByNorm.get(norm);
        if (!l.content_markdown && seed) {
          await supabase
            .from("lessons")
            .update({
              content_markdown: seed.content_markdown,
              key_concepts: seed.key_concepts,
              check_questions: seed.check_questions,
              updated_at: nowIso,
            })
            .eq("id", l.id)
            .eq("user_id", userId);
          lessonsSeeded++;
        }
      }
    }

    // 2. Upsert 18 Queen's Gambit concepts into Knowledge Net (starting at mastery: 0)
    const crossCourseLabels = QUEENS_GAMBIT_SYNAPSES.flatMap((s) => [
      s.sourceLabel,
      s.targetLabel,
    ]);
    const allNorms = Array.from(
      new Set([
        ...QUEENS_GAMBIT_NEURONS.map((n) => normalizeConceptLabel(n.label)),
        ...crossCourseLabels.map((lbl) => normalizeConceptLabel(lbl)),
      ])
    );

    const { data: existingNodes } = await supabase
      .from("knowledge_nodes")
      .select("*")
      .eq("user_id", userId)
      .in("normalized_label", allNorms);

    const existingByNorm = new Map(
      ((existingNodes ?? []) as KnowledgeNode[]).map((n) => [
        n.normalized_label,
        n,
      ])
    );

    const nodeIdByNorm = new Map<string, string>();
    // Pre-populate existing nodes (including Caro-Kann bridge targets!)
    for (const [norm, node] of existingByNorm.entries()) {
      nodeIdByNorm.set(norm, node.id);
    }

    let nodesSeeded = 0;

    for (const c of QUEENS_GAMBIT_NEURONS) {
      const norm = normalizeConceptLabel(c.label);
      const existing = existingByNorm.get(norm);
      const lessonId =
        lessonIdByNorm.get(normalizeConceptLabel(c.lessonTitle)) ?? null;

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
        const { data: inserted } = await supabase
          .from("knowledge_nodes")
          .insert({
            user_id: userId,
            topic_id: topicId,
            lesson_id: lessonId,
            label: c.label,
            normalized_label: norm,
            summary: c.summary,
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

    // 3. Wire 19 internal + 3 cross-course Caro-Kann transfer synapses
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
    for (const syn of QUEENS_GAMBIT_SYNAPSES) {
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
      lessonsSeeded,
      nodesSeeded,
      edgesSeeded,
    });
  } catch (err) {
    console.error("Queen's Gambit seed error:", err);
    return NextResponse.json(
      { error: "Unable to add Queen's Gambit course." },
      { status: 500 }
    );
  }
}
