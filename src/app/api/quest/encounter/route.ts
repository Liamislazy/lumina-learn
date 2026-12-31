import { NextRequest, NextResponse } from "next/server";
import { generateQuestEncounter, MissingApiKeyError } from "@/lib/gemini";
import { questEncounterRequestSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = questEncounterRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid encounter request." },
        { status: 400 }
      );
    }

    const apiKey = request.headers.get("x-gemini-api-key");
    const encounter = await generateQuestEncounter({
      studyTopic: parsed.data.studyTopic,
      difficulty: parsed.data.difficulty,
      previousPrompts: parsed.data.previousPrompts,
      apiKey,
    });

    return NextResponse.json({ encounter });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: 400 }
      );
    }
    console.error("Quest encounter generation error:", err);
    const message =
      err instanceof Error ? err.message : "Unable to generate encounter.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
