import { NextRequest, NextResponse } from "next/server";
import { createClient, OWNER_USER_ID } from "@/lib/supabase/server";
import { getRelicById, type QuestHero } from "@/lib/study-quest";
import { questRelicPurchaseSchema } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const userId = OWNER_USER_ID;

    const body = await request.json().catch(() => null);
    const parsed = questRelicPurchaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid relic purchase request." },
        { status: 400 }
      );
    }

    const relic = getRelicById(parsed.data.relicId);
    if (!relic) {
      return NextResponse.json({ error: "Relic not found." }, { status: 404 });
    }

    const { data: existingHero } = await supabase
      .from("quest_hero")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (!existingHero) {
      return NextResponse.json(
        { error: "Not enough gold yet — defeat a boss to earn gold first!" },
        { status: 400 }
      );
    }

    const hero = existingHero as QuestHero;
    const owned = Array.isArray(hero.owned_relics) ? hero.owned_relics : [];
    if (owned.includes(relic.id)) {
      return NextResponse.json(
        { error: "You already own this relic." },
        { status: 409 }
      );
    }
    if (hero.gold < relic.cost) {
      return NextResponse.json(
        { error: `Need ${relic.cost} gold (you have ${hero.gold}).` },
        { status: 400 }
      );
    }

    const { data: updatedHero, error: updateErr } = await supabase
      .from("quest_hero")
      .update({
        gold: hero.gold - relic.cost,
        owned_relics: [...owned, relic.id],
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .select("*")
      .single();

    if (updateErr || !updatedHero) {
      return NextResponse.json(
        { error: "Unable to purchase relic." },
        { status: 500 }
      );
    }

    return NextResponse.json({ hero: updatedHero });
  } catch (err) {
    console.error("Relic purchase error:", err);
    return NextResponse.json(
      { error: "Unable to complete purchase." },
      { status: 500 }
    );
  }
}
