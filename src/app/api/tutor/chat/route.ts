import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { MissingApiKeyError, streamTutorReply } from "@/lib/gemini";
import { getLessonBridges } from "@/lib/knowledge-graph";
import {
  tutorChatRequestSchema,
  type LearningLevel,
  type LearningStyle,
} from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = tutorChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid message." },
        { status: 400 }
      );
    }

    const { topicId, lessonId, message, mode } = parsed.data;

    const [{ data: topic }, { data: profile }] = await Promise.all([
      supabase
        .from("topics")
        .select("id, title, level")
        .eq("id", topicId)
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select("learning_style")
        .eq("id", userId)
        .maybeSingle(),
    ]);

    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    let lessonTitle: string | null = null;
    let lessonObjective: string | null = null;
    let lessonExcerpt: string | null = null;

    if (lessonId) {
      const { data: lesson } = await supabase
        .from("lessons")
        .select("id, title, objective, content_markdown")
        .eq("id", lessonId)
        .eq("topic_id", topicId)
        .eq("user_id", userId)
        .maybeSingle();

      if (!lesson) {
        return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
      }
      lessonTitle = lesson.title;
      lessonObjective = lesson.objective;
      lessonExcerpt = lesson.content_markdown;
    }

    let historyQuery = supabase
      .from("tutor_messages")
      .select("role, content")
      .eq("topic_id", topicId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(12);

    if (lessonId) {
      historyQuery = historyQuery.eq("lesson_id", lessonId);
    } else {
      historyQuery = historyQuery.is("lesson_id", null);
    }

    const { data: recentRows } = await historyQuery;
    const history = [...(recentRows ?? [])].reverse() as Array<{
      role: "user" | "assistant";
      content: string;
    }>;

    const knownAnalogies = lessonId
      ? await getLessonBridges(supabase, userId, lessonId)
      : [];

    const apiKey = request.headers.get("x-gemini-api-key");
    const stream = await streamTutorReply({
      topicTitle: topic.title,
      level: (topic.level as LearningLevel) ?? "beginner",
      learningStyle:
        (profile?.learning_style as LearningStyle | undefined) ?? "balanced",
      lessonTitle,
      lessonObjective,
      lessonExcerpt,
      knownAnalogies: knownAnalogies.map((b) => ({
        localLabel: b.localLabel,
        targetLabel: b.targetLabel,
        targetTopicTitle: b.targetTopicTitle,
        relation: b.relation,
        bridgeExplanation: b.bridgeExplanation,
      })),
      history,
      userMessage: message,
      mode,
      apiKey,
    });

    await supabase.from("tutor_messages").insert({
      user_id: userId,
      topic_id: topicId,
      lesson_id: lessonId ?? null,
      role: "user",
      content: message,
      mode,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let fullText = "";
        try {
          for await (const chunk of stream) {
            fullText += chunk;
            controller.enqueue(encoder.encode(chunk));
          }
          if (fullText.trim().length > 0) {
            await supabase.from("tutor_messages").insert({
              user_id: userId,
              topic_id: topicId,
              lesson_id: lessonId ?? null,
              role: "assistant",
              content: fullText,
              mode,
            });
          }
        } catch (streamErr) {
          console.error("Tutor stream error:", streamErr);
          if (!fullText) {
            const errMsg =
              streamErr instanceof Error
                ? `\n\n_Error: ${streamErr.message}_`
                : "\n\n_Sorry, something went wrong while replying._";
            controller.enqueue(encoder.encode(errMsg));
          }
        } finally {
          controller.close();
        }
      },
    });

    return new NextResponse(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Tutor chat error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to reach AI tutor.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient();

  const { searchParams } = new URL(request.url);
  const lessonId = searchParams.get("lessonId");
  const topicId = searchParams.get("topicId");

  if (!lessonId && !topicId) {
    return NextResponse.json(
      { error: "Provide lessonId or topicId." },
      { status: 400 }
    );
  }

  let query = supabase
    .from("tutor_messages")
    .delete()
    .eq("user_id", OWNER_USER_ID);

  if (lessonId) {
    query = query.eq("lesson_id", lessonId);
  } else if (topicId) {
    query = query.eq("topic_id", topicId);
  }

  const { error } = await query;
  if (error) {
    console.error("Clear tutor messages error:", error);
    return NextResponse.json(
      { error: "Failed to clear messages." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
