import { redirect } from "next/navigation";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { IMLCO_TOPIC_TITLE } from "@/lib/imlco-syllabus";
import { NavBar } from "@/components/nav-bar";
import { ImlcoEnrollCard } from "@/components/imlco/imlco-enroll-card";

export const dynamic = "force-dynamic";

export default async function ImlcoCourseRedirectPage() {
  const supabase = await createClient();
  const userId = OWNER_USER_ID;

  const { data: imlcoTopic } = await supabase
    .from("topics")
    .select("id")
    .eq("user_id", userId)
    .eq("title", IMLCO_TOPIC_TITLE)
    .maybeSingle();

  if (imlcoTopic?.id) {
    redirect(`/topics/${imlcoTopic.id}?view=lab`);
  }

  const [{ data: profile }, { count: dueReviewCount }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, streak_days")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("knowledge_nodes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .lte("next_review_at", new Date().toISOString()),
  ]);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="dashboard"
        dueReviewCount={dueReviewCount ?? 0}
      />
      <ImlcoEnrollCard />
    </div>
  );
}
