import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { NavBar } from "@/components/nav-bar";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import type { TopicWithProgress } from "@/types/learning";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const [
    { data: profile },
    { data: topics },
    { data: modules },
    { data: lessons },
    { count: neuronCount },
    { count: synapseCount },
    { count: dueReviewCount },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, streak_days")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("topics")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("modules")
      .select("id, topic_id, position")
      .eq("user_id", userId)
      .order("position", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, topic_id, module_id, position, status")
      .eq("user_id", userId)
      .order("position", { ascending: true }),
    supabase
      .from("knowledge_nodes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("knowledge_edges")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("knowledge_nodes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .lte("next_review_at", new Date().toISOString()),
  ]);

  const moduleOrderById = new Map<string, number>();
  for (const mod of modules ?? []) {
    moduleOrderById.set(mod.id, mod.position);
  }

  const lessonsByTopic = new Map<
    string,
    Array<{ id: string; module_id: string; position: number; status: string }>
  >();
  for (const lesson of lessons ?? []) {
    const list = lessonsByTopic.get(lesson.topic_id) ?? [];
    list.push(lesson);
    lessonsByTopic.set(lesson.topic_id, list);
  }

  const enrichedTopics: TopicWithProgress[] = (topics ?? []).map((t) => {
    const topicLessons = (lessonsByTopic.get(t.id) ?? []).sort((a, b) => {
      const mDiff =
        (moduleOrderById.get(a.module_id) ?? 0) -
        (moduleOrderById.get(b.module_id) ?? 0);
      return mDiff !== 0 ? mDiff : a.position - b.position;
    });
    const completed = topicLessons.filter((l) => l.status === "completed").length;
    const nextLesson =
      topicLessons.find((l) => l.status !== "completed") ?? topicLessons[0] ?? null;

    return {
      ...t,
      total_lessons: topicLessons.length,
      completed_lessons: completed,
      next_lesson_id: nextLesson?.id ?? null,
    };
  });

  const hasServerKey = Boolean(process.env.GEMINI_API_KEY?.trim());

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="dashboard"
        dueReviewCount={dueReviewCount ?? 0}
      />
      <DashboardClient
        displayName={profile?.display_name ?? null}
        initialTopics={enrichedTopics}
        initialTopicQuery={params.topic ?? ""}
        hasServerKey={hasServerKey}
        neuronCount={neuronCount ?? 0}
        synapseCount={synapseCount ?? 0}
        dueReviewCount={dueReviewCount ?? 0}
      />
    </div>
  );
}
