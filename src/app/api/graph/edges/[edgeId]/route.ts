import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ edgeId: string }> }
) {
  const { edgeId } = await context.params;
  const supabase = await createClient();

  const { error } = await supabase
    .from("knowledge_edges")
    .delete()
    .eq("id", edgeId)
    .eq("user_id", OWNER_USER_ID);

  if (error) {
    return NextResponse.json(
      { error: "Failed to remove synapse." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
