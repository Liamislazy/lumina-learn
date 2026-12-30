import { notFound } from "next/navigation";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { getLessonBridges } from "@/lib/knowledge-graph";
import { NavBar } from "@/components/nav-bar";
import { LearningStudio } from "@/components/studio/learning-studio";
import type {
  Lesson,
  LessonBridgeView,
  ModuleWithLessons,
  Topic,
  TutorMessage,
} from "@/types/learning";

export const dynamic = "force-dynamic";

export default async function TopicStudioPage({
  params,
  searchParams,
}: {
  params: Promise<{ topicId: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const { topicId } = await params;
  const query = await searchParams;
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const [{ data: profile }, { data: topic }, { data: modules }, { data: lessons }, { data: messages }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, streak_days")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("topics")
        .select("*")
        .eq("id", topicId)
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("modules")
        .select("*")
        .eq("topic_id", topicId)
        .eq("user_id", userId)
        .order("position", { ascending: true }),
      supabase
        .from("lessons")
        .select("*")
        .eq("topic_id", topicId)
        .eq("user_id", userId)
        .order("position", { ascending: true }),
      supabase
        .from("tutor_messages")
        .select("*")
        .eq("topic_id", topicId)
        .eq("user_id", userId)
        .order("created_at", { ascending: true }),
    ]);

  if (!topic) {
    notFound();
  }

  const lessonsByModule = new Map<string, Lesson[]>();
  for (const lesson of (lessons ?? []) as Lesson[]) {
    const arr = lessonsByModule.get(lesson.module_id) ?? [];
    arr.push(lesson);
    lessonsByModule.set(lesson.module_id, arr);
  }

  const enrichedModules: ModuleWithLessons[] = (modules ?? []).map((mod) => ({
    ...mod,
    lessons: (lessonsByModule.get(mod.id) ?? []).sort(
      (a, b) => a.position - b.position
    ),
  }));

  const flatLessons = enrichedModules.flatMap((m) => m.lessons);
  const requestedLesson = query.lesson
    ? flatLessons.find((l) => l.id === query.lesson)
    : undefined;
  const initialLesson =
    requestedLesson ??
    flatLessons.find((l) => l.status !== "completed") ??
    flatLessons[0] ??
    null;

  const messagesByLesson: Record<string, TutorMessage[]> = {};
  for (const msg of (messages ?? []) as TutorMessage[]) {
    if (!msg.lesson_id) continue;
    if (!messagesByLesson[msg.lesson_id]) {
      messagesByLesson[msg.lesson_id] = [];
    }
    messagesByLesson[msg.lesson_id].push(msg);
  }

  const bridgesByLesson: Record<string, LessonBridgeView[]> = {};
  const generatedLessons = flatLessons.filter((l) => Boolean(l.content_markdown));
  if (generatedLessons.length > 0) {
    const bridgeResults = await Promise.all(
      generatedLessons.map(async (l) => ({
        lessonId: l.id,
        bridges: await getLessonBridges(supabase, userId, l.id),
      }))
    );
    for (const r of bridgeResults) {
      bridgesByLesson[r.lessonId] = r.bridges;
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="studio"
      />
      <LearningStudio
        topic={topic as Topic}
        initialModules={enrichedModules}
        initialLessonId={initialLesson?.id ?? null}
        initialMessagesByLesson={messagesByLesson}
        initialBridgesByLesson={bridgesByLesson}
      />
    </div>
  );
}
