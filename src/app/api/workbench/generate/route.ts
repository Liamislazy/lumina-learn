import { NextRequest, NextResponse } from "next/server";
import {
  generateDiagnosticBenchmark,
  generateMiniProject,
  MissingApiKeyError,
} from "@/lib/gemini";
import { workbenchGenerateRequestSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = workbenchGenerateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid generation request." },
        { status: 400 }
      );
    }

    const apiKey = request.headers.get("x-gemini-api-key");

    if (parsed.data.mode === "project") {
      const draft = await generateMiniProject({
        topicTitle: parsed.data.topicTitle,
        context: parsed.data.context,
        apiKey,
      });
      return NextResponse.json({ mode: "project", draft });
    }

    const benchmark = await generateDiagnosticBenchmark({
      topicTitle: parsed.data.topicTitle,
      context: parsed.data.context,
      apiKey,
    });
    return NextResponse.json({ mode: "benchmark", benchmark });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 400 }
      );
    }
    console.error("POST /api/workbench/generate error:", err);
    return NextResponse.json(
      { error: "Failed to generate Workbench item." },
      { status: 500 }
    );
  }
}
