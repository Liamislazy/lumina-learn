import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  backfillMissingLessonNodes,
  getDueReviewCards,
  loadEnrichedGraph,
} from "@/lib/knowledge-graph";
import { NavBar } from "@/components/nav-bar";
import { ReviewClient } from "@/components/review/review-client";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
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

  const cards = getDueReviewCards(graph.nodes, graph.edges);

  const avgStabilityDays =
    graph.nodes.length > 0
      ? Number(
          (
            graph.nodes.reduce((sum, n) => sum + n.stability_days, 0) /
            graph.nodes.length
          ).toFixed(1)
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="review"
        dueReviewCount={cards.length}
      />
      <ReviewClient
        initialCards={cards}
        totalNodes={graph.nodes.length}
        initialAvgStabilityDays={avgStabilityDays}
      />
    </div>
  );
}
