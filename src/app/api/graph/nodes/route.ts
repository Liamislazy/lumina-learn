import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  loadEnrichedGraph,
  normalizeConceptLabel,
} from "@/lib/knowledge-graph";
import { createNodeSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const body = await request.json().catch(() => null);
  const parsed = createNodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid concept data." },
      { status: 400 }
    );
  }

  const norm = normalizeConceptLabel(parsed.data.label);
  const { data: existing } = await supabase
    .from("knowledge_nodes")
    .select("*")
    .eq("user_id", userId)
    .eq("normalized_label", norm)
    .maybeSingle();

  let savedId: string;
  if (existing) {
    const { data: updated, error } = await supabase
      .from("knowledge_nodes")
      .update({
        summary: parsed.data.summary || existing.summary,
        mastery: Math.max(Number(existing.mastery ?? 0), parsed.data.mastery),
        category: parsed.data.category,
        topic_id: parsed.data.topic_id ?? existing.topic_id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .eq("user_id", userId)
      .select("id")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: "Failed to update existing concept node." },
        { status: 500 }
      );
    }
    savedId = updated.id;
  } else {
    const { data: inserted, error } = await supabase
      .from("knowledge_nodes")
      .insert({
        user_id: userId,
        label: parsed.data.label,
        normalized_label: norm,
        summary: parsed.data.summary,
        mastery: parsed.data.mastery,
        category: parsed.data.category,
        topic_id: parsed.data.topic_id ?? null,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: "Failed to create concept node." },
        { status: 500 }
      );
    }
    savedId = inserted.id;
  }

  const graph = await loadEnrichedGraph(supabase, userId);
  const node = graph.nodes.find((n) => n.id === savedId) ?? null;

  return NextResponse.json({ node, graph }, { status: existing ? 200 : 201 });
}
