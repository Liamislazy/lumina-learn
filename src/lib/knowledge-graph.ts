import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  EdgeRelation,
  GeneratedBridge,
  GraphNodeView,
  KeyConcept,
  KnowledgeEdge,
  KnowledgeNode,
  LessonBridgeView,
} from "@/types/learning";

export function normalizeConceptLabel(label: string): string {
  return label.trim().toLowerCase().replace(/\s+/g, " ");
}

export function edgePairKey(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

export interface PriorKnowledgeSummary {
  id: string;
  label: string;
  summary: string;
  topicTitle: string;
  mastery: number;
}

export async function getPriorKnowledgeNodes(
  supabase: SupabaseClient,
  userId: string,
  excludeLessonId?: string,
  limit = 35
): Promise<PriorKnowledgeSummary[]> {
  const query = supabase
    .from("knowledge_nodes")
    .select("id, label, summary, mastery, topic_id, lesson_id")
    .eq("user_id", userId)
    .order("mastery", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(limit + 12);

  const { data: nodes } = await query;
  if (!nodes || nodes.length === 0) return [];

  const filtered = excludeLessonId
    ? nodes.filter((n) => n.lesson_id !== excludeLessonId)
    : nodes;

  const trimmed = filtered.slice(0, limit);
  if (trimmed.length === 0) return [];

  const topicIds = Array.from(
    new Set(trimmed.map((n) => n.topic_id).filter(Boolean) as string[])
  );

  const topicTitleMap = new Map<string, string>();
  if (topicIds.length > 0) {
    const { data: topics } = await supabase
      .from("topics")
      .select("id, title")
      .eq("user_id", userId)
      .in("id", topicIds);
    for (const t of topics ?? []) {
      topicTitleMap.set(t.id, t.title);
    }
  }

  return trimmed.map((n) => ({
    id: n.id,
    label: n.label,
    summary: n.summary ?? "",
    topicTitle: (n.topic_id && topicTitleMap.get(n.topic_id)) || "General Knowledge",
    mastery: Number(n.mastery ?? 0.3),
  }));
}

async function fetchExistingPairSet(
  supabase: SupabaseClient,
  userId: string
): Promise<Set<string>> {
  const { data: edges } = await supabase
    .from("knowledge_edges")
    .select("source_node_id, target_node_id")
    .eq("user_id", userId);

  const pairs = new Set<string>();
  for (const e of edges ?? []) {
    pairs.add(edgePairKey(e.source_node_id, e.target_node_id));
  }
  return pairs;
}

export async function insertEdgeIfMissing(
  supabase: SupabaseClient,
  userId: string,
  params: {
    source_node_id: string;
    target_node_id: string;
    relation: EdgeRelation;
    strength: number;
    bridge_explanation: string;
  },
  existingPairs?: Set<string>
): Promise<boolean> {
  if (params.source_node_id === params.target_node_id) return false;
  const key = edgePairKey(params.source_node_id, params.target_node_id);
  if (existingPairs?.has(key)) return false;

  const { error } = await supabase.from("knowledge_edges").insert({
    user_id: userId,
    source_node_id: params.source_node_id,
    target_node_id: params.target_node_id,
    relation: params.relation,
    strength: Math.min(1, Math.max(0.1, Number(params.strength.toFixed(2)))),
    bridge_explanation: params.bridge_explanation.trim(),
  });

  if (error) {
    // 23505 = unique violation on undirected pair index
    if (error.code === "23505") {
      existingPairs?.add(key);
      return false;
    }
    return false;
  }

  existingPairs?.add(key);
  return true;
}

export async function syncLessonKnowledge(params: {
  supabase: SupabaseClient;
  userId: string;
  topicId: string;
  lessonId: string;
  keyConcepts: KeyConcept[];
  bridges?: GeneratedBridge[];
  initialMastery?: number;
}): Promise<KnowledgeNode[]> {
  const { supabase, userId, topicId, lessonId, keyConcepts, bridges = [] } = params;
  const initialMastery = params.initialMastery ?? 0.35;
  if (!Array.isArray(keyConcepts) || keyConcepts.length === 0) return [];

  const normalizedLabels = keyConcepts
    .map((kc) => normalizeConceptLabel(kc.term))
    .filter(Boolean);

  const { data: existingNodes } = await supabase
    .from("knowledge_nodes")
    .select("*")
    .eq("user_id", userId)
    .in("normalized_label", normalizedLabels);

  const existingByNorm = new Map<string, KnowledgeNode>();
  for (const row of (existingNodes ?? []) as KnowledgeNode[]) {
    existingByNorm.set(row.normalized_label, row);
  }

  const upsertedNodes: KnowledgeNode[] = [];
  const nodeByNorm = new Map<string, KnowledgeNode>();
  const nowIso = new Date().toISOString();

  for (const kc of keyConcepts) {
    const label = kc.term.trim();
    const norm = normalizeConceptLabel(label);
    if (!norm || nodeByNorm.has(norm)) continue;

    const existing = existingByNorm.get(norm);
    if (existing) {
      const nextMastery = Math.max(Number(existing.mastery ?? 0), initialMastery);
      const { data: updated } = await supabase
        .from("knowledge_nodes")
        .update({
          summary: kc.explanation.trim() || existing.summary,
          mastery: nextMastery,
          topic_id: existing.topic_id ?? topicId,
          lesson_id: existing.lesson_id ?? lessonId,
          updated_at: nowIso,
        })
        .eq("id", existing.id)
        .eq("user_id", userId)
        .select("*")
        .single();

      if (updated) {
        const node = updated as KnowledgeNode;
        upsertedNodes.push(node);
        nodeByNorm.set(norm, node);
      }
    } else {
      const { data: inserted } = await supabase
        .from("knowledge_nodes")
        .insert({
          user_id: userId,
          topic_id: topicId,
          lesson_id: lessonId,
          label,
          normalized_label: norm,
          summary: kc.explanation.trim(),
          mastery: initialMastery,
          category: "concept",
          updated_at: nowIso,
        })
        .select("*")
        .single();

      if (inserted) {
        const node = inserted as KnowledgeNode;
        upsertedNodes.push(node);
        nodeByNorm.set(norm, node);
      }
    }
  }

  const existingPairs = await fetchExistingPairSet(supabase, userId);

  // Chain intra-lesson concepts so every generated lesson forms a local cluster
  for (let i = 0; i < upsertedNodes.length - 1; i++) {
    const a = upsertedNodes[i];
    const b = upsertedNodes[i + 1];
    await insertEdgeIfMissing(
      supabase,
      userId,
      {
        source_node_id: a.id,
        target_node_id: b.id,
        relation: "related",
        strength: 0.65,
        bridge_explanation: `Core concepts introduced together in the same lesson.`,
      },
      existingPairs
    );
  }

  // Insert AI-generated cross-lesson / cross-topic transfer bridges
  if (bridges.length > 0) {
    const candidateIds = Array.from(
      new Set(bridges.map((b) => b.existing_node_id))
    );
    const { data: ownedTargets } = await supabase
      .from("knowledge_nodes")
      .select("id")
      .eq("user_id", userId)
      .in("id", candidateIds);
    const validTargetIds = new Set((ownedTargets ?? []).map((t) => t.id));

    for (const bridge of bridges) {
      if (!validTargetIds.has(bridge.existing_node_id)) continue;
      const sourceNode =
        nodeByNorm.get(normalizeConceptLabel(bridge.new_concept_term)) ??
        upsertedNodes[0];
      if (!sourceNode || sourceNode.id === bridge.existing_node_id) continue;

      await insertEdgeIfMissing(
        supabase,
        userId,
        {
          source_node_id: sourceNode.id,
          target_node_id: bridge.existing_node_id,
          relation: bridge.relation,
          strength: bridge.strength,
          bridge_explanation: bridge.bridge_explanation,
        },
        existingPairs
      );
    }
  }

  return upsertedNodes;
}

export async function backfillMissingLessonNodes(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const [{ data: lessons }, { data: existingNodes }] = await Promise.all([
    supabase
      .from("lessons")
      .select("id, topic_id, status, key_concepts")
      .eq("user_id", userId)
      .not("content_markdown", "is", null),
    supabase
      .from("knowledge_nodes")
      .select("lesson_id")
      .eq("user_id", userId)
      .not("lesson_id", "is", null),
  ]);

  if (!lessons || lessons.length === 0) return;

  const syncedLessonIds = new Set(
    (existingNodes ?? []).map((n) => n.lesson_id).filter(Boolean) as string[]
  );

  for (const lesson of lessons) {
    if (syncedLessonIds.has(lesson.id)) continue;
    const concepts = Array.isArray(lesson.key_concepts)
      ? (lesson.key_concepts as KeyConcept[])
      : [];
    if (concepts.length === 0) continue;

    await syncLessonKnowledge({
      supabase,
      userId,
      topicId: lesson.topic_id,
      lessonId: lesson.id,
      keyConcepts: concepts,
      initialMastery: lesson.status === "completed" ? 1.0 : 0.4,
    });
  }
}

export async function updateLessonNodesMastery(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string,
  mastery: number
): Promise<void> {
  await supabase
    .from("knowledge_nodes")
    .update({
      mastery: Math.min(1, Math.max(0, mastery)),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("lesson_id", lessonId);
}

export async function getLessonBridges(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string
): Promise<LessonBridgeView[]> {
  const { data: lessonNodes } = await supabase
    .from("knowledge_nodes")
    .select("id, label")
    .eq("user_id", userId)
    .eq("lesson_id", lessonId);

  if (!lessonNodes || lessonNodes.length === 0) return [];

  const localIds = new Set(lessonNodes.map((n) => n.id));
  const localLabelById = new Map(lessonNodes.map((n) => [n.id, n.label]));
  const idList = Array.from(localIds);

  const [{ data: outEdges }, { data: inEdges }] = await Promise.all([
    supabase
      .from("knowledge_edges")
      .select("*")
      .eq("user_id", userId)
      .in("source_node_id", idList),
    supabase
      .from("knowledge_edges")
      .select("*")
      .eq("user_id", userId)
      .in("target_node_id", idList),
  ]);

  const combined = new Map<string, KnowledgeEdge>();
  for (const e of [...(outEdges ?? []), ...(inEdges ?? [])] as KnowledgeEdge[]) {
    combined.set(e.id, e);
  }

  const externalPairs: Array<{
    edge: KnowledgeEdge;
    localId: string;
    targetId: string;
  }> = [];

  for (const edge of combined.values()) {
    const srcLocal = localIds.has(edge.source_node_id);
    const tgtLocal = localIds.has(edge.target_node_id);
    if (srcLocal && tgtLocal) continue; // skip intra-lesson links
    if (srcLocal) {
      externalPairs.push({
        edge,
        localId: edge.source_node_id,
        targetId: edge.target_node_id,
      });
    } else if (tgtLocal) {
      externalPairs.push({
        edge,
        localId: edge.target_node_id,
        targetId: edge.source_node_id,
      });
    }
  }

  if (externalPairs.length === 0) return [];

  const targetIds = Array.from(new Set(externalPairs.map((p) => p.targetId)));
  const { data: targets } = await supabase
    .from("knowledge_nodes")
    .select("id, label, mastery, topic_id")
    .eq("user_id", userId)
    .in("id", targetIds);

  if (!targets || targets.length === 0) return [];
  const targetMap = new Map(targets.map((t) => [t.id, t]));

  const topicIds = Array.from(
    new Set(targets.map((t) => t.topic_id).filter(Boolean) as string[])
  );
  const topicMap = new Map<string, { title: string; accent_color: string }>();
  if (topicIds.length > 0) {
    const { data: topics } = await supabase
      .from("topics")
      .select("id, title, accent_color")
      .eq("user_id", userId)
      .in("id", topicIds);
    for (const t of topics ?? []) {
      topicMap.set(t.id, { title: t.title, accent_color: t.accent_color });
    }
  }

  const results: LessonBridgeView[] = [];
  for (const item of externalPairs) {
    const target = targetMap.get(item.targetId);
    if (!target) continue;
    const topicMeta = target.topic_id ? topicMap.get(target.topic_id) : undefined;
    results.push({
      edgeId: item.edge.id,
      localLabel: localLabelById.get(item.localId) ?? "This concept",
      targetNodeId: target.id,
      targetLabel: target.label,
      targetTopicTitle: topicMeta?.title ?? null,
      targetTopicAccentColor: topicMeta?.accent_color ?? null,
      targetMastery: Number(target.mastery ?? 0.3),
      relation: item.edge.relation,
      strength: Number(item.edge.strength ?? 0.7),
      bridgeExplanation: item.edge.bridge_explanation,
    });
  }

  return results.sort((a, b) => {
    // Prioritize analogies and higher mastery
    const scoreA =
      (a.relation === "analogy" ? 1 : a.relation === "prerequisite" ? 0.8 : 0.4) +
      a.targetMastery * 0.5 +
      a.strength * 0.3;
    const scoreB =
      (b.relation === "analogy" ? 1 : b.relation === "prerequisite" ? 0.8 : 0.4) +
      b.targetMastery * 0.5 +
      b.strength * 0.3;
    return scoreB - scoreA;
  });
}

export async function loadEnrichedGraph(
  supabase: SupabaseClient,
  userId: string
): Promise<{
  nodes: GraphNodeView[];
  edges: KnowledgeEdge[];
  topics: Array<{ id: string; title: string; accent_color: string }>;
}> {
  const [{ data: rawNodes }, { data: rawEdges }, { data: topics }, { data: lessons }] =
    await Promise.all([
      supabase
        .from("knowledge_nodes")
        .select("*")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
      supabase
        .from("knowledge_edges")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("topics")
        .select("id, title, accent_color")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
      supabase
        .from("lessons")
        .select("id, title")
        .eq("user_id", userId),
    ]);

  const topicMap = new Map(
    (topics ?? []).map((t) => [t.id, { title: t.title, accent_color: t.accent_color }])
  );
  const lessonMap = new Map((lessons ?? []).map((l) => [l.id, l.title]));

  const nodes: GraphNodeView[] = ((rawNodes ?? []) as KnowledgeNode[]).map((n) => {
    const tMeta = n.topic_id ? topicMap.get(n.topic_id) : undefined;
    return {
      ...n,
      mastery: Number(n.mastery ?? 0.3),
      stability_days: Number(n.stability_days ?? 1.0),
      difficulty: Number(n.difficulty ?? 0.3),
      review_count: Number(n.review_count ?? 0),
      last_reviewed_at: n.last_reviewed_at ?? null,
      next_review_at: n.next_review_at ?? n.created_at,
      topic_title: tMeta?.title ?? null,
      topic_accent_color: tMeta?.accent_color ?? null,
      lesson_title: n.lesson_id ? lessonMap.get(n.lesson_id) ?? null : null,
    };
  });

  const edges: KnowledgeEdge[] = ((rawEdges ?? []) as KnowledgeEdge[]).map((e) => ({
    ...e,
    strength: Number(e.strength ?? 0.7),
  }));

  return {
    nodes,
    edges,
    topics: topics ?? [],
  };
}

export function countDueNodes(nodes: GraphNodeView[]): number {
  const nowMs = Date.now();
  return nodes.filter((n) => new Date(n.next_review_at).getTime() <= nowMs).length;
}

export function getDueReviewCards(
  nodes: GraphNodeView[],
  edges: KnowledgeEdge[]
) {
  const nowMs = Date.now();
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const analogiesByNode = new Map<
    string,
    Array<{ targetLabel: string; relation: EdgeRelation; bridgeExplanation: string }>
  >();

  for (const edge of edges) {
    const push = (fromId: string, toId: string) => {
      const target = nodeMap.get(toId);
      if (!target) return;
      const list = analogiesByNode.get(fromId) ?? [];
      list.push({
        targetLabel: target.label,
        relation: edge.relation,
        bridgeExplanation: edge.bridge_explanation,
      });
      analogiesByNode.set(fromId, list);
    };
    push(edge.source_node_id, edge.target_node_id);
    push(edge.target_node_id, edge.source_node_id);
  }

  return nodes
    .filter((n) => new Date(n.next_review_at).getTime() <= nowMs)
    .sort(
      (a, b) =>
        new Date(a.next_review_at).getTime() -
        new Date(b.next_review_at).getTime()
    )
    .map((n) => {
      const raw = analogiesByNode.get(n.id) ?? [];
      raw.sort((a, b) => {
        const wa = a.relation === "analogy" ? 0 : a.relation === "prerequisite" ? 1 : 2;
        const wb = b.relation === "analogy" ? 0 : b.relation === "prerequisite" ? 1 : 2;
        return wa - wb;
      });
      return {
        id: n.id,
        label: n.label,
        summary: n.summary,
        category: n.category,
        topic_id: n.topic_id,
        topic_title: n.topic_title,
        topic_accent_color: n.topic_accent_color,
        lesson_id: n.lesson_id,
        mastery: n.mastery,
        stability_days: n.stability_days,
        difficulty: n.difficulty,
        review_count: n.review_count,
        last_reviewed_at: n.last_reviewed_at,
        next_review_at: n.next_review_at,
        analogies: raw.slice(0, 4),
      };
    });
}
