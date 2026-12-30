import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  backfillMissingLessonNodes,
  countDueNodes,
  loadEnrichedGraph,
} from "@/lib/knowledge-graph";
import { NavBar } from "@/components/nav-bar";
import { KnowledgeGraphClient } from "@/components/graph/knowledge-graph-client";

export const dynamic = "force-dynamic";

export default async function KnowledgeGraphPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  await backfillMissingLessonNodes(supabase, userId);

  const [{ data: profile }, graph] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, streak_days")
      .eq("id", userId)
      .maybeSingle(),
    loadEnrichedGraph(supabase, userId),
  ]);

  const dueReviewCount = countDueNodes(graph.nodes);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="graph"
        dueReviewCount={dueReviewCount}
      />
      <KnowledgeGraphClient
        initialNodes={graph.nodes}
        initialEdges={graph.edges}
        topics={graph.topics}
        initialFocusNodeId={params.focus ?? null}
      />
    </div>
  );
}
