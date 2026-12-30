import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { updateLessonNotesSchema } from "@/types/learning";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const { lessonId } = await context.params;
  const supabase = await createClient();

  const body = await request.json().catch(() => null);
  const parsed = updateLessonNotesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid notes payload." },
      { status: 400 }
    );
  }

  const { data: lesson, error } = await supabase
    .from("lessons")
    .update({
      personal_notes: parsed.data.notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", lessonId)
    .eq("user_id", OWNER_USER_ID)
    .select("id, personal_notes")
    .maybeSingle();

  if (error || !lesson) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  return NextResponse.json({
    id: lesson.id,
    personal_notes: lesson.personal_notes ?? "",
  });
}
