import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { createEdgeSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const body = await request.json().catch(() => null);
  const parsed = createEdgeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid synapse data." },
      { status: 400 }
    );
  }

  const { source_node_id, target_node_id, relation, strength, bridge_explanation } =
    parsed.data;

  if (source_node_id === target_node_id) {
    return NextResponse.json(
      { error: "A concept cannot link to itself." },
      { status: 400 }
    );
  }

  const { data: nodes } = await supabase
    .from("knowledge_nodes")
    .select("id")
    .eq("user_id", userId)
    .in("id", [source_node_id, target_node_id]);

  if (!nodes || nodes.length < 2) {
    return NextResponse.json(
      { error: "One or both concept nodes were not found." },
      { status: 404 }
    );
  }

  const { data: edge, error } = await supabase
    .from("knowledge_edges")
    .insert({
      user_id: userId,
      source_node_id,
      target_node_id,
      relation,
      strength,
      bridge_explanation,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "These two concepts are already connected." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create synapse." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { edge: { ...edge, strength: Number(edge.strength) } },
    { status: 201 }
  );
}
