import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { NavBar } from "@/components/nav-bar";
import { SettingsClient } from "@/components/settings/settings-client";
import type { Profile } from "@/types/learning";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", OWNER_USER_ID)
    .maybeSingle();

  const hasServerKey = Boolean(process.env.GEMINI_API_KEY?.trim());

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <NavBar
        displayName={profile?.display_name}
        streakDays={profile?.streak_days ?? 0}
        activePath="settings"
      />
      <SettingsClient
        initialProfile={(profile as Profile | null) ?? null}
        hasServerKey={hasServerKey}
      />
    </div>
  );
}
