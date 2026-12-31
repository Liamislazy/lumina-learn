import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import {
  DEFAULT_HERO,
  applyXpGain,
  computeHeroBonuses,
  getBossById,
  type QuestHero,
} from "@/lib/study-quest";
import { questSessionSaveSchema } from "@/types/learning";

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

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = questSessionSaveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid quest session." },
        { status: 400 }
      );
    }

    const { data: existingHero } = await supabase
      .from("quest_hero")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    const hero: QuestHero = existingHero
      ? {
          ...(existingHero as QuestHero),
          owned_relics: Array.isArray(existingHero.owned_relics)
            ? existingHero.owned_relics
            : [],
        }
      : { ...DEFAULT_HERO, user_id: userId };

    const boss = getBossById(parsed.data.bossId);
    const bonuses = computeHeroBonuses(hero.owned_relics);

    // Server-derived clamped loot so rewards stay fair & consistent
    const victoryBonus = parsed.data.outcome === "victory" ? 1 : 0.45;
    const encounterBonusXp = parsed.data.encountersCleared * 18;
    const spellBonusXp = parsed.data.feynmanSpells.length * 14;
    const minuteXp = Math.min(180, parsed.data.durationMinutes * 3);

    const rawXp = Math.round(
      (boss.rewardXp * victoryBonus + encounterBonusXp + spellBonusXp + minuteXp) *
        bonuses.xpMult
    );
    const rawGold = Math.round(
      (boss.rewardGold * victoryBonus + parsed.data.encountersCleared * 8) *
        bonuses.goldMult
    );

    const xpEarned = Math.max(10, Math.min(2000, rawXp));
    const goldEarned = Math.max(5, Math.min(1000, rawGold));

    const progression = applyXpGain(hero.level, hero.xp, xpEarned);
    const now = new Date();
    const nowIso = now.toISOString();

    const updatedHeroPayload = {
      user_id: userId,
      hero_name: hero.hero_name,
      level: progression.level,
      xp: progression.xp,
      gold: hero.gold + goldEarned,
      bosses_defeated:
        hero.bosses_defeated + (parsed.data.outcome === "victory" ? 1 : 0),
      total_focus_minutes:
        hero.total_focus_minutes + Math.max(0, parsed.data.durationMinutes),
      best_combo: Math.max(hero.best_combo, parsed.data.maxCombo),
      owned_relics: hero.owned_relics,
      updated_at: nowIso,
    };

    const { data: savedHero, error: heroErr } = await supabase
      .from("quest_hero")
      .upsert(updatedHeroPayload, { onConflict: "user_id" })
      .select("*")
      .single();

    if (heroErr || !savedHero) {
      console.error("Failed to save quest_hero:", heroErr);
      return NextResponse.json(
        { error: "Unable to save hero progress." },
        { status: 500 }
      );
    }

    const { data: savedSession, error: sessErr } = await supabase
      .from("quest_sessions")
      .insert({
        user_id: userId,
        study_topic: parsed.data.studyTopic,
        boss_id: parsed.data.bossId,
        boss_name: parsed.data.bossName,
        duration_minutes: parsed.data.durationMinutes,
        outcome: parsed.data.outcome,
        damage_dealt: parsed.data.damageDealt,
        max_combo: parsed.data.maxCombo,
        encounters_cleared: parsed.data.encountersCleared,
        xp_earned: xpEarned,
        gold_earned: goldEarned,
        parked_distractions: parsed.data.parkedDistractions,
        feynman_spells: parsed.data.feynmanSpells,
      })
      .select("*")
      .single();

    if (sessErr || !savedSession) {
      console.error("Failed to save quest_session:", sessErr);
      return NextResponse.json(
        { error: "Unable to save session log." },
        { status: 500 }
      );
    }

    // Maintain daily study streak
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

    return NextResponse.json({
      hero: savedHero,
      session: savedSession,
      levelsGained: progression.levelsGained,
      xpEarned,
      goldEarned,
    });
  } catch (err) {
    console.error("Study Quest session error:", err);
    return NextResponse.json(
      { error: "Unable to save quest session." },
      { status: 500 }
    );
  }
}
