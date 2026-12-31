import { notFound } from "next/navigation";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  countDueNodes,
  getLessonBridges,
  loadEnrichedGraph,
  normalizeConceptLabel,
} from "@/lib/knowledge-graph";
import {
  IMLCO_PILLARS,
  IMLCO_TOPIC_TITLE,
  type ImlcoAttempt,
} from "@/lib/imlco-syllabus";
import { CARO_KANN_TOPIC_TITLE } from "@/lib/caro-kann-course";
import { QUEENS_GAMBIT_TOPIC_TITLE } from "@/lib/queens-gambit-course";
import { RUBIK_TOPIC_TITLE } from "@/lib/rubik-course";
import {
  getCourseBenchmarks,
  type DiagnosticAttemptRecord,
  type WorkbenchDeliverable,
  type WorkbenchProjectRecord,
} from "@/lib/workbench-catalog";
import { NavBar } from "@/components/nav-bar";
import { LearningStudio } from "@/components/studio/learning-studio";
import type { ImlcoConceptStatus } from "@/components/imlco/imlco-client";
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
  searchParams: Promise<{ lesson?: string; view?: string }>;
}) {
  const { topicId } = await params;
  const query = await searchParams;
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const [
    { data: profile },
    { data: topic },
    { data: modules },
    { data: lessons },
    { data: messages },
    { data: bonusProjectRows },
    { data: bonusAttemptRows },
    graph,
  ] = await Promise.all([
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
    supabase
      .from("workbench_projects")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("diagnostic_attempts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    loadEnrichedGraph(supabase, userId),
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

  let imlcoCourseData: {
    conceptStatus: Record<string, ImlcoConceptStatus>;
    attempts: ImlcoAttempt[];
  } | null = null;

  if (topic.title === IMLCO_TOPIC_TITLE) {
    const { data: attempts } = await supabase
      .from("imlco_attempts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(40);

    const nodeByNorm = new Map(graph.nodes.map((n) => [n.normalized_label, n]));
    const lessonByNorm = new Map(
      flatLessons.map((l) => [normalizeConceptLabel(l.title), l.id])
    );

    const conceptStatus: Record<string, ImlcoConceptStatus> = {};
    for (const pillar of IMLCO_PILLARS) {
      for (const concept of pillar.concepts) {
        const norm = normalizeConceptLabel(concept.label);
        const node = nodeByNorm.get(norm);
        const lessonId = lessonByNorm.get(norm) ?? node?.lesson_id ?? null;
        conceptStatus[concept.label] = {
          nodeId: node?.id ?? null,
          lessonId,
          mastery: node ? Number(node.mastery) : 0,
          seeded: Boolean(node),
        };
      }
    }

    imlcoCourseData = {
      conceptStatus,
      attempts: (attempts ?? []) as ImlcoAttempt[],
    };
  }

  const dueReviewCount = countDueNodes(graph.nodes);

  const topicLower = topic.title.toLowerCase();
  const initialBonusProjects: WorkbenchProjectRecord[] = (bonusProjectRows ?? [])
    .filter(
      (p) =>
        p.topic_id === topic.id ||
        String(p.topic_title ?? "").toLowerCase() === topicLower
    )
    .map((p) => ({
      ...(p as WorkbenchProjectRecord),
      deliverables: Array.isArray(p.deliverables)
        ? (p.deliverables as WorkbenchDeliverable[])
        : [],
    }));

  const initialBonusAttempts: DiagnosticAttemptRecord[] = (bonusAttemptRows ?? [])
    .filter(
      (a) =>
        a.topic_id === topic.id ||
        String(a.topic_title ?? "").toLowerCase() === topicLower
    )
    .map((a) => ({
      ...(a as DiagnosticAttemptRecord),
      weak_concepts: Array.isArray(a.weak_concepts)
        ? (a.weak_concepts as string[])
        : [],
    }));

  const courseBenchmarks = getCourseBenchmarks(
    { id: topic.id, title: topic.title },
    flatLessons.map((l) => ({
      title: l.title,
      check_questions: l.check_questions,
    }))
  );

  const initialView: "lessons" | "lab" | "bonus" =
    query.view === "lab"
      ? "lab"
      : query.view === "bonus"
      ? "bonus"
      : "lessons";

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="studio"
        dueReviewCount={dueReviewCount}
      />
      <LearningStudio
        topic={topic as Topic}
        initialModules={enrichedModules}
        initialLessonId={initialLesson?.id ?? null}
        initialMessagesByLesson={messagesByLesson}
        initialBridgesByLesson={bridgesByLesson}
        imlcoCourseData={imlcoCourseData}
        chessLabVariant={
          topic.title === CARO_KANN_TOPIC_TITLE
            ? "caro-kann"
            : topic.title === QUEENS_GAMBIT_TOPIC_TITLE
            ? "queens-gambit"
            : null
        }
        hasRubikLab={topic.title === RUBIK_TOPIC_TITLE}
        initialBonusProjects={initialBonusProjects}
        initialBonusAttempts={initialBonusAttempts}
        courseBenchmarks={courseBenchmarks}
        initialView={initialView}
      />
    </div>
  );
}
