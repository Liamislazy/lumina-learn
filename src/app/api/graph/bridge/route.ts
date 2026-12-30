import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { MissingApiKeyError, synthesizeKnowledgeBridge } from "@/lib/gemini";
import {
  synthesizeBridgeSchema,
  type LearningStyle,
} from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = synthesizeBridgeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Select two valid concepts to bridge." },
        { status: 400 }
      );
    }

    const { sourceNodeId, targetNodeId } = parsed.data;
    if (sourceNodeId === targetNodeId) {
      return NextResponse.json(
        { error: "Pick two different concepts to synthesize a bridge." },
        { status: 400 }
      );
    }

    const [{ data: nodes }, { data: profile }] = await Promise.all([
      supabase
        .from("knowledge_nodes")
        .select("id, label, summary, topic_id")
        .eq("user_id", userId)
        .in("id", [sourceNodeId, targetNodeId]),
      supabase
        .from("profiles")
        .select("learning_style")
        .eq("id", userId)
        .maybeSingle(),
    ]);

    const sourceNode = nodes?.find((n) => n.id === sourceNodeId);
    const targetNode = nodes?.find((n) => n.id === targetNodeId);
    if (!sourceNode || !targetNode) {
      return NextResponse.json(
        { error: "One or both concepts were not found." },
        { status: 404 }
      );
    }

    const topicIds = Array.from(
      new Set([sourceNode.topic_id, targetNode.topic_id].filter(Boolean) as string[])
    );
    const topicTitleMap = new Map<string, string>();
    if (topicIds.length > 0) {
      const { data: topics } = await supabase
        .from("topics")
        .select("id, title")
        .eq("user_id", userId)
        .in("id", topicIds);
      for (const t of topics ?? []) topicTitleMap.set(t.id, t.title);
    }

    const apiKey = request.headers.get("x-gemini-api-key");
    const synthesis = await synthesizeKnowledgeBridge({
      sourceNode: {
        label: sourceNode.label,
        summary: sourceNode.summary ?? "",
        topicTitle:
          (sourceNode.topic_id && topicTitleMap.get(sourceNode.topic_id)) ||
          "General Knowledge",
      },
      targetNode: {
        label: targetNode.label,
        summary: targetNode.summary ?? "",
        topicTitle:
          (targetNode.topic_id && topicTitleMap.get(targetNode.topic_id)) ||
          "General Knowledge",
      },
      learningStyle:
        (profile?.learning_style as LearningStyle | undefined) ?? "balanced",
      apiKey,
    });

    const { data: existingEdges } = await supabase
      .from("knowledge_edges")
      .select("*")
      .eq("user_id", userId)
      .or(
        `and(source_node_id.eq.${sourceNodeId},target_node_id.eq.${targetNodeId}),and(source_node_id.eq.${targetNodeId},target_node_id.eq.${sourceNodeId})`
      );

    let savedEdge;
    if (existingEdges && existingEdges.length > 0) {
      const { data: updated, error } = await supabase
        .from("knowledge_edges")
        .update({
          relation: synthesis.relation,
          strength: Number(synthesis.strength.toFixed(2)),
          bridge_explanation: synthesis.bridge_explanation,
        })
        .eq("id", existingEdges[0].id)
        .eq("user_id", userId)
        .select("*")
        .single();
      if (error) {
        return NextResponse.json(
          { error: "Failed to update synapse." },
          { status: 500 }
        );
      }
      savedEdge = updated;
    } else {
      const { data: inserted, error } = await supabase
        .from("knowledge_edges")
        .insert({
          user_id: userId,
          source_node_id: sourceNodeId,
          target_node_id: targetNodeId,
          relation: synthesis.relation,
          strength: Number(synthesis.strength.toFixed(2)),
          bridge_explanation: synthesis.bridge_explanation,
        })
        .select("*")
        .single();
      if (error) {
        return NextResponse.json(
          { error: "Failed to save synapse." },
          { status: 500 }
        );
      }
      savedEdge = inserted;
    }

    return NextResponse.json({
      edge: { ...savedEdge, strength: Number(savedEdge.strength) },
      deepTransferGuide: synthesis.deep_transfer_guide,
    });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Bridge synthesis error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to synthesize knowledge bridge.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
