import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { generateRoadmap, MissingApiKeyError } from "@/lib/gemini";
import {
  generateRoadmapRequestSchema,
  type LearningStyle,
} from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = generateRoadmapRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input." },
        { status: 400 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("learning_style")
      .eq("id", userId)
      .maybeSingle();

    const learningStyle: LearningStyle =
      (profile?.learning_style as LearningStyle | undefined) ?? "balanced";
    const apiKey = request.headers.get("x-gemini-api-key");

    const roadmap = await generateRoadmap({
      topic: parsed.data.topic,
      goal: parsed.data.goal,
      level: parsed.data.level,
      learningStyle,
      apiKey,
    });

    const { data: topicRow, error: topicError } = await supabase
      .from("topics")
      .insert({
        user_id: userId,
        title: roadmap.title,
        goal: parsed.data.goal || `Master ${parsed.data.topic}`,
        level: parsed.data.level,
        summary: roadmap.summary,
        estimated_hours: roadmap.estimated_hours,
        accent_color: roadmap.accent_color,
        status: "active",
      })
      .select("id")
      .single();

    if (topicError || !topicRow) {
      console.error("Failed to insert topic:", topicError);
      return NextResponse.json(
        { error: "Failed to save learning roadmap." },
        { status: 500 }
      );
    }

    for (let mIndex = 0; mIndex < roadmap.modules.length; mIndex++) {
      const mod = roadmap.modules[mIndex];
      const { data: moduleRow, error: moduleError } = await supabase
        .from("modules")
        .insert({
          topic_id: topicRow.id,
          user_id: userId,
          position: mIndex,
          title: mod.title,
          description: mod.description,
        })
        .select("id")
        .single();

      if (moduleError || !moduleRow) {
        console.error("Failed to insert module:", moduleError);
        await supabase.from("topics").delete().eq("id", topicRow.id);
        return NextResponse.json(
          { error: "Failed to save roadmap modules." },
          { status: 500 }
        );
      }

      const lessonInserts = mod.lessons.map((lesson, lIndex) => ({
        module_id: moduleRow.id,
        topic_id: topicRow.id,
        user_id: userId,
        position: lIndex,
        title: lesson.title,
        objective: lesson.objective,
        estimated_minutes: lesson.estimated_minutes,
        status: "not_started" as const,
      }));

      const { error: lessonsError } = await supabase
        .from("lessons")
        .insert(lessonInserts);

      if (lessonsError) {
        console.error("Failed to insert lessons:", lessonsError);
        await supabase.from("topics").delete().eq("id", topicRow.id);
        return NextResponse.json(
          { error: "Failed to save roadmap lessons." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ topicId: topicRow.id }, { status: 201 });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Roadmap generation error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to generate roadmap.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
