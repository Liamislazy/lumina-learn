import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { updateProfileSchema } from "@/types/learning";

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();

  const body = await request.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
      { status: 400 }
    );
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .upsert({
      id: OWNER_USER_ID,
      display_name: parsed.data.display_name || null,
      learning_style: parsed.data.learning_style,
      daily_goal_minutes: parsed.data.daily_goal_minutes,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error || !profile) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }

  return NextResponse.json({ profile });
}
