import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { countDueNodes, loadEnrichedGraph } from "@/lib/knowledge-graph";
import {
  DEFAULT_HERO,
  type QuestHero,
  type QuestSessionRecord,
} from "@/lib/study-quest";
import { NavBar } from "@/components/nav-bar";
import { QuestClient } from "@/components/quest/quest-client";

export const dynamic = "force-dynamic";

export default async function StudyQuestPage() {
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const [{ data: profile }, { data: heroRow }, { data: sessionRows }, graph] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, streak_days")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("quest_hero")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("quest_sessions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
      loadEnrichedGraph(supabase, userId),
    ]);

  const initialHero: QuestHero = heroRow
    ? {
        ...(heroRow as QuestHero),
        owned_relics: Array.isArray(heroRow.owned_relics)
          ? heroRow.owned_relics
          : [],
      }
    : DEFAULT_HERO;

  const initialSessions: QuestSessionRecord[] = (sessionRows ?? []).map((s) => ({
    ...(s as QuestSessionRecord),
    parked_distractions: Array.isArray(s.parked_distractions)
      ? (s.parked_distractions as string[])
      : [],
    feynman_spells: Array.isArray(s.feynman_spells)
      ? (s.feynman_spells as string[])
      : [],
  }));

  const graphNodes = graph.nodes.map((n) => ({
    label: n.label,
    summary: n.summary,
  }));

  const dueReviewCount = countDueNodes(graph.nodes);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="quest"
        dueReviewCount={dueReviewCount}
      />
      <QuestClient
        initialHero={initialHero}
        initialSessions={initialSessions}
        graphNodes={graphNodes}
      />
    </div>
  );
}
