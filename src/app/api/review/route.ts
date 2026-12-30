import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { computeNextReview, type ReviewRating } from "@/lib/fsrs";
import {
  backfillMissingLessonNodes,
  loadEnrichedGraph,
} from "@/lib/knowledge-graph";
import {
  reviewSubmitSchema,
  type ReviewCardAnalogy,
  type ReviewCardView,
} from "@/types/learning";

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

export async function GET() {
  const supabase = await createClient();
  const userId = OWNER_USER_ID;
  await backfillMissingLessonNodes(supabase, userId);

  const graph = await loadEnrichedGraph(supabase, userId);
  const nowMs = Date.now();
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));

  const analogiesByNode = new Map<string, ReviewCardAnalogy[]>();
  for (const edge of graph.edges) {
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

  const dueNodes = graph.nodes
    .filter((n) => new Date(n.next_review_at).getTime() <= nowMs)
    .sort(
      (a, b) =>
        new Date(a.next_review_at).getTime() -
        new Date(b.next_review_at).getTime()
    );

  const cards: ReviewCardView[] = dueNodes.map((n) => {
    const rawAnalogies = analogiesByNode.get(n.id) ?? [];
    rawAnalogies.sort((a, b) => {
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
      analogies: rawAnalogies.slice(0, 4),
    };
  });

  const avgStabilityDays =
    graph.nodes.length > 0
      ? Number(
          (
            graph.nodes.reduce((sum, n) => sum + n.stability_days, 0) /
            graph.nodes.length
          ).toFixed(1)
        )
      : 0;

  return NextResponse.json({
    cards,
    dueCount: cards.length,
    totalNodes: graph.nodes.length,
    avgStabilityDays,
  });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const body = await request.json().catch(() => null);
  const parsed = reviewSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid nodeId and rating (1-4)." },
      { status: 400 }
    );
  }

  const { data: node, error: fetchError } = await supabase
    .from("knowledge_nodes")
    .select("*")
    .eq("id", parsed.data.nodeId)
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError || !node) {
    return NextResponse.json({ error: "Neuron not found." }, { status: 404 });
  }

  const now = new Date();
  const outcome = computeNextReview(
    {
      stability_days: Number(node.stability_days ?? 1.0),
      difficulty: Number(node.difficulty ?? 0.3),
      mastery: Number(node.mastery ?? 0.3),
      review_count: Number(node.review_count ?? 0),
      last_reviewed_at: node.last_reviewed_at ?? null,
      next_review_at: node.next_review_at ?? now.toISOString(),
    },
    parsed.data.rating as ReviewRating,
    now
  );

  const { data: updated, error: updateError } = await supabase
    .from("knowledge_nodes")
    .update({
      stability_days: outcome.stability_days,
      difficulty: outcome.difficulty,
      mastery: outcome.mastery,
      review_count: outcome.review_count,
      last_reviewed_at: outcome.last_reviewed_at,
      next_review_at: outcome.next_review_at,
      updated_at: now.toISOString(),
    })
    .eq("id", node.id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: "Failed to save review." },
      { status: 500 }
    );
  }

  // Update daily study streak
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
      last_studied_at: now.toISOString(),
      updated_at: now.toISOString(),
    })
    .eq("id", userId);

  return NextResponse.json({
    node: updated,
    intervalLabel: outcome.intervalLabel,
    streakDays: nextStreak,
  });
}
