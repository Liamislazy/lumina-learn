import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { updateLessonNodesMastery } from "@/lib/knowledge-graph";
import { updateLessonSchema } from "@/types/learning";

function isSameUtcDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

function isYesterdayUtc(prev: Date, now: Date): boolean {
  const yesterday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1)
  );
  return isSameUtcDay(prev, yesterday);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const { lessonId } = await context.params;
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const body = await request.json().catch(() => null);
  const parsed = updateLessonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lesson status." }, { status: 400 });
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const nextStatus = parsed.data.status;

  const { data: lesson, error } = await supabase
    .from("lessons")
    .update({
      status: nextStatus,
      completed_at: nextStatus === "completed" ? nowIso : null,
      updated_at: nowIso,
    })
    .eq("id", lessonId)
    .eq("user_id", userId)
    .select("*")
    .maybeSingle();

  if (error || !lesson) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  const { data: siblingLessons } = await supabase
    .from("lessons")
    .select("status")
    .eq("topic_id", lesson.topic_id)
    .eq("user_id", userId);

  const allCompleted =
    (siblingLessons?.length ?? 0) > 0 &&
    siblingLessons!.every((l) => l.status === "completed");

  await supabase
    .from("topics")
    .update({
      status: allCompleted ? "completed" : "active",
      updated_at: nowIso,
    })
    .eq("id", lesson.topic_id)
    .eq("user_id", userId);

  await updateLessonNodesMastery(
    supabase,
    userId,
    lessonId,
    nextStatus === "completed" ? 1.0 : nextStatus === "in_progress" ? 0.45 : 0.3
  );

  if (nextStatus === "completed") {
    const { data: profile } = await supabase
      .from("profiles")
      .select("streak_days, last_studied_at")
      .eq("id", userId)
      .maybeSingle();

    let nextStreak = 1;
    if (profile?.last_studied_at) {
      const prevDate = new Date(profile.last_studied_at);
      if (isSameUtcDay(prevDate, now)) {
        nextStreak = Math.max(1, profile.streak_days ?? 1);
      } else if (isYesterdayUtc(prevDate, now)) {
        nextStreak = (profile.streak_days ?? 0) + 1;
      }
    }

    await supabase
      .from("profiles")
      .update({
        streak_days: nextStreak,
        last_studied_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", userId);
  }

  return NextResponse.json({
    lesson,
    topicStatus: allCompleted ? "completed" : "active",
  });
}
