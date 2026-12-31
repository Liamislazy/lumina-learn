import { IMLCO_SPRINT_QUESTIONS } from "./imlco-sprint";

export type BossId = "slime" | "golem" | "hydra" | "dragon";
export type QuestOutcome = "victory" | "retreat" | "defeat";

export interface QuestBoss {
  id: BossId;
  name: string;
  subtitle: string;
  durationMinutes: number;
  maxHp: number;
  rewardXp: number;
  rewardGold: number;
  difficulty: "Novice" | "Adept" | "Master" | "Legend";
  accent: "emerald" | "amber" | "violet" | "rose";
  taunts: string[];
}

export interface QuestRelic {
  id: string;
  name: string;
  cost: number;
  effectLabel: string;
  description: string;
  icon: "quill" | "crystal" | "amulet" | "hourglass" | "ring" | "crown";
}

export interface QuestHero {
  user_id: string;
  hero_name: string;
  level: number;
  xp: number;
  gold: number;
  bosses_defeated: number;
  total_focus_minutes: number;
  best_combo: number;
  owned_relics: string[];
  updated_at?: string;
}

export interface QuestSessionRecord {
  id: string;
  study_topic: string;
  boss_id: string;
  boss_name: string;
  duration_minutes: number;
  outcome: QuestOutcome;
  damage_dealt: number;
  max_combo: number;
  encounters_cleared: number;
  xp_earned: number;
  gold_earned: number;
  parked_distractions: string[];
  feynman_spells: string[];
  created_at: string;
}

export interface QuestEncounter {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  conceptLabel: string;
}

export const DEFAULT_HERO: QuestHero = {
  user_id: "00000000-0000-0000-0000-000000000001",
  hero_name: "Scholar",
  level: 1,
  xp: 0,
  gold: 0,
  bosses_defeated: 0,
  total_focus_minutes: 0,
  best_combo: 0,
  owned_relics: [],
};

export const QUEST_BOSSES: QuestBoss[] = [
  {
    id: "slime",
    name: "Slime of Procrastination",
    subtitle: "Quick 15m warmup skirmish",
    durationMinutes: 15,
    maxHp: 300,
    rewardXp: 120,
    rewardGold: 45,
    difficulty: "Novice",
    accent: "emerald",
    taunts: [
      "Just one more scroll... I dare you!",
      "Maybe we can start in five minutes?",
      "Ooh, your phone just buzzed!",
    ],
  },
  {
    id: "golem",
    name: "Golem of Overfitting",
    subtitle: "Classic 25m Pomodoro siege",
    durationMinutes: 25,
    maxHp: 550,
    rewardXp: 220,
    rewardGold: 90,
    difficulty: "Adept",
    accent: "amber",
    taunts: [
      "Memorize everything, understand nothing!",
      "My armor is forged from 0.001 train loss!",
      "Wait till validation day, Scholar!",
    ],
  },
  {
    id: "hydra",
    name: "Hydra of Vanishing Gradients",
    subtitle: "Deep 45m flow-state dungeon",
    durationMinutes: 45,
    maxHp: 1000,
    rewardXp: 420,
    rewardGold: 175,
    difficulty: "Master",
    accent: "violet",
    taunts: [
      "Your signal shrinks with every layer!",
      "Three heads, zero backward signal!",
      "Can you keep your combo alive?",
    ],
  },
  {
    id: "dragon",
    name: "Dragon of the Final Exam",
    subtitle: "Epic 60m boss gauntlet",
    durationMinutes: 60,
    maxHp: 1400,
    rewardXp: 650,
    rewardGold: 280,
    difficulty: "Legend",
    accent: "rose",
    taunts: [
      "One hour of pure focus stands between us!",
      "Forward-only, Scholar. No turning back!",
      "Show me true mastery—not passive reading!",
    ],
  },
];

export const QUEST_RELICS: QuestRelic[] = [
  {
    id: "scholars_quill",
    name: "Scholar's Quill",
    cost: 60,
    effectLabel: "+20% Passive Focus DPS",
    description: "Every 10-second focus pulse strikes deeper into boss armor.",
    icon: "quill",
  },
  {
    id: "feynman_crystal",
    name: "Feynman Crystal",
    cost: 90,
    effectLabel: "+30% Feynman Spell DMG",
    description: "Amplifies arcane blasts cast from your 1-sentence summaries.",
    icon: "crystal",
  },
  {
    id: "iron_will_amulet",
    name: "Iron Will Amulet",
    cost: 80,
    effectLabel: "+35 Max HP · +5 Shield",
    description: "Raises maximum Hero HP and boosts HP recovered when banishing distractions.",
    icon: "amulet",
  },
  {
    id: "chrono_hourglass",
    name: "Chrono Hourglass",
    cost: 120,
    effectLabel: "+25% Bonus XP",
    description: "Accelerates Scholar rank leveling after every completed quest.",
    icon: "hourglass",
  },
  {
    id: "aether_ring",
    name: "Aether Ring",
    cost: 110,
    effectLabel: "+35% Faster Mana Gain",
    description: "Recharges your MP bar quicker so you can unleash more spells.",
    icon: "ring",
  },
  {
    id: "astral_crown",
    name: "Astral Crown",
    cost: 160,
    effectLabel: "Golden Aura · +15% Gold",
    description: "Surrounds your Hero in a radiant golden arena aura and boosts gold loot.",
    icon: "crown",
  },
];

export function xpForNextLevel(level: number): number {
  const safe = Math.max(1, Math.floor(level));
  return 100 + (safe - 1) * 75;
}

export function applyXpGain(
  currentLevel: number,
  currentXp: number,
  xpGain: number
): { level: number; xp: number; levelsGained: number } {
  let level = Math.max(1, Math.floor(currentLevel));
  let xp = Math.max(0, Math.floor(currentXp)) + Math.max(0, Math.floor(xpGain));
  let levelsGained = 0;

  while (xp >= xpForNextLevel(level)) {
    xp -= xpForNextLevel(level);
    level += 1;
    levelsGained += 1;
  }

  return { level, xp, levelsGained };
}

export function getScholarRank(level: number): string {
  if (level >= 15) return "Grand Archmage of Insight";
  if (level >= 11) return "Mythic Sage";
  if (level >= 8) return "Master Tactician";
  if (level >= 5) return "Arcane Researcher";
  if (level >= 3) return "Focused Adept";
  return "Apprentice Scholar";
}

export function computeHeroBonuses(ownedRelics: string[]) {
  const set = new Set(ownedRelics);
  return {
    passiveDpsMult: set.has("scholars_quill") ? 1.2 : 1.0,
    feynmanDmgMult: set.has("feynman_crystal") ? 1.3 : 1.0,
    maxHpBonus: set.has("iron_will_amulet") ? 35 : 0,
    banishHealBonus: set.has("iron_will_amulet") ? 5 : 0,
    xpMult: set.has("chrono_hourglass") ? 1.25 : 1.0,
    manaMult: set.has("aether_ring") ? 1.35 : 1.0,
    goldMult: set.has("astral_crown") ? 1.15 : 1.0,
    hasAstralAura: set.has("astral_crown"),
  };
}

export function getBossById(id: string): QuestBoss {
  return QUEST_BOSSES.find((b) => b.id === id) ?? QUEST_BOSSES[0];
}

export function getRelicById(id: string): QuestRelic | undefined {
  return QUEST_RELICS.find((r) => r.id === id);
}

const IMLCO_MCQ_POOL = IMLCO_SPRINT_QUESTIONS.filter(
  (q) => q.type === "mcq" && q.options && q.options.length === 4 && q.correctOptionIndex !== undefined
);

export function pickOfflineEncounter(
  index: number,
  nodes: Array<{ label: string; summary: string }>
): QuestEncounter {
  const safeIdx = Math.max(0, Math.floor(index));
  const usableNodes = nodes.filter(
    (n) => n.label.trim().length > 0 && n.summary.trim().length >= 16
  );

  // Alternate between Knowledge Net concept checks (when >= 4 nodes exist) and IMLC MCQs
  const useNode = usableNodes.length >= 4 && safeIdx % 2 === 1;
  if (useNode) {
    const targetIdx = Math.floor(safeIdx / 2) % usableNodes.length;
    const target = usableNodes[targetIdx];
    const distractors: string[] = [];
    for (let step = 1; step < usableNodes.length && distractors.length < 3; step++) {
      const candidate = usableNodes[(targetIdx + step * 3) % usableNodes.length];
      if (candidate.label !== target.label && !distractors.includes(candidate.label)) {
        distractors.push(candidate.label);
      }
    }
    if (distractors.length === 3) {
      const correctPos = safeIdx % 4;
      const options = [...distractors];
      options.splice(correctPos, 0, target.label);
      const shortSummary =
        target.summary.length > 220
          ? `${target.summary.slice(0, 217).trim()}...`
          : target.summary;

      return {
        prompt: `Which concept from your Knowledge Net matches this description?\n\n> ${shortSummary}`,
        options: options as [string, string, string, string],
        correctIndex: correctPos,
        explanation: `That describes **${target.label}**.`,
        conceptLabel: target.label,
      };
    }
  }

  const mcq = IMLCO_MCQ_POOL[safeIdx % IMLCO_MCQ_POOL.length];
  return {
    prompt: mcq.promptMarkdown,
    options: mcq.options as [string, string, string, string],
    correctIndex: mcq.correctOptionIndex ?? 0,
    explanation: mcq.explanationMarkdown,
    conceptLabel: mcq.relatedConcepts[0] ?? "Machine Learning",
  };
}
