import { NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  backfillMissingLessonNodes,
  loadEnrichedGraph,
} from "@/lib/knowledge-graph";

export async function GET() {
  const supabase = await createClient();
  await backfillMissingLessonNodes(supabase, OWNER_USER_ID);
  const graph = await loadEnrichedGraph(supabase, OWNER_USER_ID);
  return NextResponse.json(graph);
}
