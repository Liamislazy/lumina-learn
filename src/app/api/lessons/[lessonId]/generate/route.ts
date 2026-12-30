import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { generateLessonContent, MissingApiKeyError } from "@/lib/gemini";
import {
  getLessonBridges,
  getPriorKnowledgeNodes,
  syncLessonKnowledge,
} from "@/lib/knowledge-graph";
import type { LearningLevel, LearningStyle } from "@/types/learning";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => ({}));
    const force = Boolean(body?.force);

    const { data: lesson, error: lessonError } = await supabase
      .from("lessons")
      .select("*")
      .eq("id", lessonId)
      .eq("user_id", userId)
      .maybeSingle();

    if (lessonError || !lesson) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }

    if (lesson.content_markdown && !force) {
      const bridges = await getLessonBridges(supabase, userId, lesson.id);
      return NextResponse.json({ lesson, bridges });
    }

    const [
      { data: topic },
      { data: modules },
      { data: allLessons },
      { data: profile },
      priorKnowledge,
    ] = await Promise.all([
      supabase
        .from("topics")
        .select("id, title, goal, level")
        .eq("id", lesson.topic_id)
        .eq("user_id", userId)
        .single(),
      supabase
        .from("modules")
        .select("id, title, position")
        .eq("topic_id", lesson.topic_id)
        .eq("user_id", userId)
        .order("position", { ascending: true }),
      supabase
        .from("lessons")
        .select("id, module_id, title, position")
        .eq("topic_id", lesson.topic_id)
        .eq("user_id", userId),
      supabase
        .from("profiles")
        .select("learning_style")
        .eq("id", userId)
        .maybeSingle(),
      getPriorKnowledgeNodes(supabase, userId, lesson.id),
    ]);

    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    const currentModule = modules?.find((m) => m.id === lesson.module_id);
    const orderedModuleIds = new Map(
      (modules ?? []).map((m, idx) => [m.id, idx])
    );

    const sortedLessons = [...(allLessons ?? [])].sort((a, b) => {
      const mDiff =
        (orderedModuleIds.get(a.module_id) ?? 0) -
        (orderedModuleIds.get(b.module_id) ?? 0);
      return mDiff !== 0 ? mDiff : a.position - b.position;
    });

    const currentIdx = sortedLessons.findIndex((l) => l.id === lesson.id);
    const previousLessons =
      currentIdx > 0
        ? sortedLessons.slice(0, currentIdx).map((l) => l.title)
        : [];

    const apiKey = request.headers.get("x-gemini-api-key");
    const generated = await generateLessonContent({
      topicTitle: topic.title,
      topicGoal: topic.goal,
      moduleTitle: currentModule?.title ?? "Core Module",
      lessonTitle: lesson.title,
      lessonObjective: lesson.objective,
      level: (topic.level as LearningLevel) ?? "beginner",
      learningStyle:
        (profile?.learning_style as LearningStyle | undefined) ?? "balanced",
      previousLessons,
      priorKnowledge,
      apiKey,
    });

    const nextStatus =
      lesson.status === "not_started" ? "in_progress" : lesson.status;

    const { data: updatedLesson, error: updateError } = await supabase
      .from("lessons")
      .update({
        content_markdown: generated.content_markdown,
        key_concepts: generated.key_concepts,
        check_questions: generated.check_questions,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", lesson.id)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (updateError || !updatedLesson) {
      console.error("Failed to save lesson content:", updateError);
      return NextResponse.json(
        { error: "Failed to save generated lesson." },
        { status: 500 }
      );
    }

    await syncLessonKnowledge({
      supabase,
      userId,
      topicId: lesson.topic_id,
      lessonId: lesson.id,
      keyConcepts: generated.key_concepts,
      bridges: generated.knowledge_bridges,
      initialMastery: nextStatus === "completed" ? 1.0 : 0.35,
    });

    const bridges = await getLessonBridges(supabase, userId, lesson.id);

    await supabase
      .from("topics")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", lesson.topic_id)
      .eq("user_id", userId);

    return NextResponse.json({ lesson: updatedLesson, bridges });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Lesson generation error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to generate lesson content.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
