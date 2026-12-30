import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { normalizeConceptLabel } from "@/lib/knowledge-graph";
import { updateNodeSchema } from "@/types/learning";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ nodeId: string }> }
) {
  const { nodeId } = await context.params;
  const supabase = await createClient();

  const body = await request.json().catch(() => null);
  const parsed = updateNodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update data." },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (parsed.data.label !== undefined) {
    updatePayload.label = parsed.data.label;
    updatePayload.normalized_label = normalizeConceptLabel(parsed.data.label);
  }
  if (parsed.data.summary !== undefined) updatePayload.summary = parsed.data.summary;
  if (parsed.data.mastery !== undefined) updatePayload.mastery = parsed.data.mastery;
  if (parsed.data.category !== undefined) updatePayload.category = parsed.data.category;

  const { data: node, error } = await supabase
    .from("knowledge_nodes")
    .update(updatePayload)
    .eq("id", nodeId)
    .eq("user_id", OWNER_USER_ID)
    .select("*")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Another neuron already uses that name." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update concept node." },
      { status: 500 }
    );
  }

  if (!node) {
    return NextResponse.json({ error: "Concept node not found." }, { status: 404 });
  }

  return NextResponse.json({ node: { ...node, mastery: Number(node.mastery) } });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ nodeId: string }> }
) {
  const { nodeId } = await context.params;
  const supabase = await createClient();

  const { error } = await supabase
    .from("knowledge_nodes")
    .delete()
    .eq("id", nodeId)
    .eq("user_id", OWNER_USER_ID);

  if (error) {
    return NextResponse.json(
      { error: "Failed to delete concept node." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
