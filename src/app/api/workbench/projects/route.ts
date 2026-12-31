import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  workbenchProjectCreateSchema,
  workbenchProjectUpdateSchema,
} from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = workbenchProjectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project payload." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("workbench_projects")
      .insert({
        user_id: OWNER_USER_ID,
        topic_id: parsed.data.topicId ?? null,
        topic_title: parsed.data.topicTitle,
        template_key: parsed.data.templateKey ?? null,
        title: parsed.data.title,
        brief: parsed.data.brief,
        deliverables: parsed.data.deliverables,
        status: "in_progress",
      })
      .select("*")
      .single();

    if (error) {
      console.error("Create workbench_project failed:", error);
      return NextResponse.json(
        { error: "Failed to save mini-project." },
        { status: 500 }
      );
    }

    return NextResponse.json({ project: data }, { status: 201 });
  } catch (err) {
    console.error("POST /api/workbench/projects error:", err);
    return NextResponse.json(
      { error: "Unexpected error creating mini-project." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = workbenchProjectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (parsed.data.title !== undefined) patch.title = parsed.data.title;
    if (parsed.data.brief !== undefined) patch.brief = parsed.data.brief;
    if (parsed.data.deliverables !== undefined) {
      patch.deliverables = parsed.data.deliverables;
    }
    if (parsed.data.artifactUrl !== undefined) {
      patch.artifact_url = parsed.data.artifactUrl;
    }
    if (parsed.data.artifactNotes !== undefined) {
      patch.artifact_notes = parsed.data.artifactNotes;
    }
    if (parsed.data.status !== undefined) {
      patch.status = parsed.data.status;
      patch.shipped_at =
        parsed.data.status === "shipped" ? new Date().toISOString() : null;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("workbench_projects")
      .update(patch)
      .eq("id", parsed.data.id)
      .eq("user_id", OWNER_USER_ID)
      .select("*")
      .single();

    if (error) {
      console.error("Update workbench_project failed:", error);
      return NextResponse.json(
        { error: "Failed to update mini-project." },
        { status: 500 }
      );
    }

    return NextResponse.json({ project: data });
  } catch (err) {
    console.error("PATCH /api/workbench/projects error:", err);
    return NextResponse.json(
      { error: "Unexpected error updating mini-project." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing project id." }, { status: 400 });
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("workbench_projects")
      .delete()
      .eq("id", id)
      .eq("user_id", OWNER_USER_ID);

    if (error) {
      console.error("Delete workbench_project failed:", error);
      return NextResponse.json(
        { error: "Failed to delete mini-project." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/workbench/projects error:", err);
    return NextResponse.json(
      { error: "Unexpected error deleting mini-project." },
      { status: 500 }
    );
  }
}
