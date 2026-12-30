import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { discoverGraphConnections, MissingApiKeyError } from "@/lib/gemini";
import {
  backfillMissingLessonNodes,
  edgePairKey,
  insertEdgeIfMissing,
  loadEnrichedGraph,
} from "@/lib/knowledge-graph";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    await backfillMissingLessonNodes(supabase, userId);
    const current = await loadEnrichedGraph(supabase, userId);

    if (current.nodes.length < 2) {
      return NextResponse.json({
        addedCount: 0,
        nodes: current.nodes,
        edges: current.edges,
        topics: current.topics,
      });
    }

    const candidates = current.nodes.slice(0, 60);
    const validIds = new Set(candidates.map((n) => n.id));
    const existingPairs = new Set(
      current.edges.map((e) => edgePairKey(e.source_node_id, e.target_node_id))
    );

    const apiKey = request.headers.get("x-gemini-api-key");
    const discovered = await discoverGraphConnections({
      nodes: candidates.map((n) => ({
        id: n.id,
        label: n.label,
        summary: n.summary,
        topicTitle: n.topic_title ?? "General Knowledge",
        mastery: n.mastery,
      })),
      existingPairs: Array.from(existingPairs),
      apiKey,
    });

    let addedCount = 0;
    for (const conn of discovered) {
      if (
        !validIds.has(conn.source_node_id) ||
        !validIds.has(conn.target_node_id)
      ) {
        continue;
      }
      const inserted = await insertEdgeIfMissing(
        supabase,
        userId,
        conn,
        existingPairs
      );
      if (inserted) addedCount++;
    }

    const updated = await loadEnrichedGraph(supabase, userId);
    return NextResponse.json({
      addedCount,
      ...updated,
    });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Graph connect error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to auto-connect neurons.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
