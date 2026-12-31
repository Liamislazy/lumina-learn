"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  BookOpen,
  Check,
  Coins,
  Copy,
  Crown,
  Flame,
  Hourglass,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
  Feather,
  Gem,
  CircleDot,
} from "lucide-react";
import {
  QUEST_BOSSES,
  QUEST_RELICS,
  computeHeroBonuses,
  getBossById,
  getScholarRank,
  pickOfflineEncounter,
  xpForNextLevel,
  type BossId,
  type QuestBoss,
  type QuestEncounter,
  type QuestHero,
  type QuestOutcome,
  type QuestRelic,
  type QuestSessionRecord,
} from "@/lib/study-quest";
import { QuestAudioEngine, type AmbientMode } from "@/lib/quest-audio";
import { getAiRequestHeaders } from "@/lib/client-key";
import { InlineMathText } from "@/components/inline-math";
import { BattleCanvas, type BattleCanvasHandle } from "./battle-canvas";

interface QuestClientProps {
  initialHero: QuestHero;
  initialSessions: QuestSessionRecord[];
  graphNodes: Array<{ label: string; summary: string }>;
}

type Phase = "lobby" | "battle" | "debrief";
type EncounterSource = "offline" | "ai";

const TOPIC_CHIPS = [
  "IMLC Transformers",
  "Calculus & Derivations",
  "Reading Textbook",
  "Algorithms & Coding",
];

function formatTimer(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function RelicIcon({ icon, className }: { icon: QuestRelic["icon"]; className?: string }) {
  switch (icon) {
    case "quill":
      return <Feather className={className} />;
    case "crystal":
      return <Gem className={className} />;
    case "amulet":
      return <Shield className={className} />;
    case "hourglass":
      return <Hourglass className={className} />;
    case "ring":
      return <CircleDot className={className} />;
    case "crown":
      return <Crown className={className} />;
  }
}

function bossAccentClasses(accent: QuestBoss["accent"], selected: boolean) {
  if (!selected) {
    return "border-[#E4E4E7] bg-white hover:border-zinc-300";
  }
  switch (accent) {
    case "emerald":
      return "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-200";
    case "amber":
      return "border-amber-500 bg-amber-50/70 ring-2 ring-amber-200";
    case "violet":
      return "border-violet-500 bg-violet-50/70 ring-2 ring-violet-200";
    case "rose":
      return "border-rose-500 bg-rose-50/70 ring-2 ring-rose-200";
  }
}

export function QuestClient({
  initialHero,
  initialSessions,
  graphNodes,
}: QuestClientProps) {
  const [hero, setHero] = useState<QuestHero>(initialHero);
  const [sessions, setSessions] = useState<QuestSessionRecord[]>(initialSessions);

  // Lobby setup
  const [phase, setPhase] = useState<Phase>("lobby");
  const [studyTopic, setStudyTopic] = useState("IMLC Transformers");
  const [selectedBossId, setSelectedBossId] = useState<BossId>("slime");
  const [encounterSource, setEncounterSource] = useState<EncounterSource>("offline");
  const [focusShield, setFocusShield] = useState(true);
  const [buyingRelicId, setBuyingRelicId] = useState<string | null>(null);
  const [shopMsg, setShopMsg] = useState<string | null>(null);

  // Active battle state
  const [bossHp, setBossHp] = useState(300);
  const [heroHp, setHeroHp] = useState(100);
  const [heroMp, setHeroMp] = useState(40);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [damageDealt, setDamageDealt] = useState(0);
  const [encountersCleared, setEncountersCleared] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [pulsePct, setPulsePct] = useState(0);
  const [paused, setPaused] = useState(false);
  const [wardActive, setWardActive] = useState(false);
  const [surgeTicksLeft, setSurgeTicksLeft] = useState(0);
  const [checkpointDue, setCheckpointDue] = useState(false);
  const [victory, setVictory] = useState(false);
  const [outcome, setOutcome] = useState<QuestOutcome>("retreat");

  // Audio controls
  const [ambientMode, setAmbientMode] = useState<AmbientMode>("off");
  const [sfxMuted, setSfxMuted] = useState(false);

  // Interactive deck state
  const [encounterOpen, setEncounterOpen] = useState(false);
  const [loadingEncounter, setLoadingEncounter] = useState(false);
  const [encounterError, setEncounterError] = useState<string | null>(null);
  const [activeEncounter, setActiveEncounter] = useState<QuestEncounter | null>(null);
  const [encounterIdx, setEncounterIdx] = useState(0);
  const [askedPrompts, setAskedPrompts] = useState<string[]>([]);
  const [encounterPick, setEncounterPick] = useState<number | null>(null);

  const [feynmanDraft, setFeynmanDraft] = useState("");
  const [feynmanSpells, setFeynmanSpells] = useState<string[]>([]);

  const [distractionDraft, setDistractionDraft] = useState("");
  const [parkedDistractions, setParkedDistractions] = useState<string[]>([]);

  const [combatLog, setCombatLog] = useState<string[]>([]);

  // Debrief & Save state
  const [savingSession, setSavingSession] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedSummary, setSavedSummary] = useState<{
    xpEarned: number;
    goldEarned: number;
    levelsGained: number;
  } | null>(null);
  const [copiedScroll, setCopiedScroll] = useState(false);

  const canvasRef = useRef<BattleCanvasHandle | null>(null);
  const audioRef = useRef<QuestAudioEngine | null>(null);
  const endedRef = useRef(false);
  const hiddenAtRef = useRef<number | null>(null);

  const boss = getBossById(selectedBossId);
  const bonuses = useMemo(
    () => computeHeroBonuses(hero.owned_relics),
    [hero.owned_relics]
  );
  const heroMaxHp = 100 + bonuses.maxHpBonus;
  const heroMaxMp = 100;

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new QuestAudioEngine();
    }
    return audioRef.current;
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const pushLog = useCallback((entry: string) => {
    setCombatLog((prev) => [entry, ...prev].slice(0, 6));
  }, []);

  // Keep live battle snapshot in ref for 1s interval & visibility handler
  const liveRef = useRef({
    phase,
    paused,
    bossHp,
    heroHp,
    heroMp,
    combo,
    maxCombo,
    damageDealt,
    secondsLeft,
    elapsedSeconds,
    wardActive,
    surgeTicksLeft,
    focusShield,
    boss,
    bonuses,
    heroMaxHp,
    victory,
  });

  useEffect(() => {
    liveRef.current = {
      phase,
      paused,
      bossHp,
      heroHp,
      heroMp,
      combo,
      maxCombo,
      damageDealt,
      secondsLeft,
      elapsedSeconds,
      wardActive,
      surgeTicksLeft,
      focusShield,
      boss,
      bonuses,
      heroMaxHp,
      victory,
    };
  }, [
    phase,
    paused,
    bossHp,
    heroHp,
    heroMp,
    combo,
    maxCombo,
    damageDealt,
    secondsLeft,
    elapsedSeconds,
    wardActive,
    surgeTicksLeft,
    focusShield,
    boss,
    bonuses,
    heroMaxHp,
    victory,
  ]);

  const finishBattle = useCallback(
    (finalOutcome: QuestOutcome) => {
      if (endedRef.current) return;
      endedRef.current = true;
      setOutcome(finalOutcome);
      setPaused(false);
      if (finalOutcome === "victory") {
        setVictory(true);
        canvasRef.current?.triggerVictory();
        getAudio().playVictory();
        pushLog(`VICTORY! You defeated ${liveRef.current.boss.name}!`);
      } else if (finalOutcome === "defeat") {
        pushLog("Your Scholar fell — review your weak spots and strike again!");
      } else {
        pushLog("Session ended early. You still keep partial focus loot!");
      }
      audioRef.current?.setAmbient("off", 0);
      setPhase("debrief");
    },
    [getAudio, pushLog]
  );

  const dealDamageToBoss = useCallback(
    (
      baseDamage: number,
      isCrit: boolean,
      style: "beam" | "lightning" | "feynman",
      label: string
    ) => {
      const snap = liveRef.current;
      if (snap.phase !== "battle" || endedRef.current) return;

      const comboMult = 1 + Math.min(0.6, snap.combo * 0.08);
      const surgeMult = snap.surgeTicksLeft > 0 ? 2 : 1;
      const dmg = Math.max(1, Math.round(baseDamage * comboMult * surgeMult));

      canvasRef.current?.triggerHeroAttack(dmg, isCrit, style);
      if (isCrit) {
        getAudio().playCrit();
      } else if (style === "feynman" || style === "lightning") {
        getAudio().playSpell();
      } else {
        getAudio().playHit();
      }

      const nextHp = Math.max(0, snap.bossHp - dmg);
      liveRef.current.bossHp = nextHp;
      setBossHp(nextHp);
      setDamageDealt((prev) => prev + dmg);
      pushLog(`${label} dealt ${dmg} DMG${isCrit ? " (CRIT!)" : ""}.`);

      if (nextHp <= 0) {
        finishBattle("victory");
      }
    },
    [finishBattle, getAudio, pushLog]
  );

  const damageHero = useCallback(
    (amount: number, reason: string) => {
      const snap = liveRef.current;
      if (snap.phase !== "battle" || endedRef.current) return;

      if (snap.wardActive) {
        setWardActive(false);
        liveRef.current.wardActive = false;
        canvasRef.current?.triggerBossAttack(0, true);
        getAudio().playSpell();
        pushLog(`Aegis Ward BLOCKED ${reason}!`);
        return;
      }

      canvasRef.current?.triggerBossAttack(amount, false);
      getAudio().playDamage();
      const nextHeroHp = Math.max(0, snap.heroHp - amount);
      liveRef.current.heroHp = nextHeroHp;
      setHeroHp(nextHeroHp);
      setCombo(0);
      liveRef.current.combo = 0;
      pushLog(`${reason} hit you for -${amount} HP (combo reset).`);

      if (nextHeroHp <= 0) {
        finishBattle("defeat");
      }
    },
    [finishBattle, getAudio, pushLog]
  );

  // Passive Focus Engine (1s tick)
  useEffect(() => {
    if (phase !== "battle" || paused) return;
    const id = setInterval(() => {
      const snap = liveRef.current;
      if (endedRef.current || snap.phase !== "battle" || snap.paused) return;

      const nextElapsed = snap.elapsedSeconds + 1;
      const nextLeft = Math.max(0, snap.secondsLeft - 1);
      setElapsedSeconds(nextElapsed);
      setSecondsLeft(nextLeft);

      if (snap.surgeTicksLeft > 0) {
        setSurgeTicksLeft((prev) => Math.max(0, prev - 1));
      }

      // Passive Mana regen every 3s
      if (nextElapsed % 3 === 0) {
        const gain = Math.round(3 * snap.bonuses.manaMult);
        setHeroMp((prev) => Math.min(heroMaxMp, prev + gain));
      }

      // Focus pulse bar fills every 10s
      const mod10 = nextElapsed % 10;
      setPulsePct(mod10 === 0 ? 100 : mod10 * 10);
      if (mod10 === 0) {
        const passiveBase = Math.round(14 * snap.bonuses.passiveDpsMult);
        dealDamageToBoss(passiveBase, false, "beam", "Focus Pulse");
      }

      // Combo ticks up every 60s of unbroken focus
      if (nextElapsed % 60 === 0) {
        const nextCombo = snap.combo + 1;
        setCombo(nextCombo);
        setMaxCombo((prev) => Math.max(prev, nextCombo));
        pushLog(`Focus streak rose to ${nextCombo}× Combo!`);
      }

      // 5-minute active recall nudge
      if (nextElapsed % 300 === 0) {
        setCheckpointDue(true);
        pushLog("5-minute checkpoint! Cast a Feynman Spell or Strike Boss.");
      }

      // Boss timer ended
      if (nextLeft === 0 && !endedRef.current) {
        if (liveRef.current.bossHp <= 0) {
          finishBattle("victory");
        } else {
          finishBattle("retreat");
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [phase, paused, dealDamageToBoss, finishBattle, pushLog]);

  // Tab-Visibility Focus Shield
  useEffect(() => {
    if (phase !== "battle" || !focusShield) return;
    const onVis = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current) {
        const awaySec = (Date.now() - hiddenAtRef.current) / 1000;
        hiddenAtRef.current = null;
        if (awaySec >= 4 && !liveRef.current.paused && !endedRef.current) {
          damageHero(12, `Tab-switch ambush (${Math.round(awaySec)}s away)`);
        }
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [phase, focusShield, damageHero]);

  function startSession() {
    const cleanTopic = studyTopic.trim() || "Focused Study Session";
    setStudyTopic(cleanTopic);
    const chosen = getBossById(selectedBossId);
    endedRef.current = false;
    setVictory(false);
    setOutcome("retreat");
    setBossHp(chosen.maxHp);
    setHeroHp(heroMaxHp);
    setHeroMp(45);
    setCombo(0);
    setMaxCombo(0);
    setDamageDealt(0);
    setEncountersCleared(0);
    setSecondsLeft(chosen.durationMinutes * 60);
    setElapsedSeconds(0);
    setPulsePct(0);
    setPaused(false);
    setWardActive(false);
    setSurgeTicksLeft(0);
    setCheckpointDue(false);
    setEncounterOpen(false);
    setActiveEncounter(null);
    setEncounterPick(null);
    setEncounterError(null);
    setFeynmanDraft("");
    setFeynmanSpells([]);
    setDistractionDraft("");
    setParkedDistractions([]);
    setSavedSummary(null);
    setSaveError(null);
    setCopiedScroll(false);
    setCombatLog([`Entered dungeon to face ${chosen.name}!`]);
    getAudio().setSfxMuted(sfxMuted);
    if (ambientMode !== "off") {
      getAudio().setAmbient(ambientMode, 0.25);
    }
    setPhase("battle");
  }

  async function openEncounter() {
    setEncounterOpen(true);
    setEncounterPick(null);
    setEncounterError(null);
    setCheckpointDue(false);

    if (encounterSource === "ai") {
      setLoadingEncounter(true);
      try {
        const res = await fetch("/api/quest/encounter", {
          method: "POST",
          headers: getAiRequestHeaders(),
          body: JSON.stringify({
            studyTopic: studyTopic.trim() || "Machine Learning",
            difficulty: boss.difficulty,
            previousPrompts: askedPrompts,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setEncounterError(
            `${data?.error ?? "AI encounter failed."} Falling back to offline quiz.`
          );
          const fallback = pickOfflineEncounter(encounterIdx, graphNodes);
          setActiveEncounter(fallback);
          setEncounterIdx((prev) => prev + 1);
          return;
        }
        const enc = data.encounter as QuestEncounter;
        setActiveEncounter(enc);
        setAskedPrompts((prev) => [...prev, enc.prompt].slice(-10));
      } catch {
        setEncounterError("Network error — switched to offline encounter.");
        const fallback = pickOfflineEncounter(encounterIdx, graphNodes);
        setActiveEncounter(fallback);
        setEncounterIdx((prev) => prev + 1);
      } finally {
        setLoadingEncounter(false);
      }
      return;
    }

    const enc = pickOfflineEncounter(encounterIdx, graphNodes);
    setActiveEncounter(enc);
    setEncounterIdx((prev) => prev + 1);
  }

  function handleAnswerEncounter(optionIdx: number) {
    if (!activeEncounter || encounterPick !== null) return;
    setEncounterPick(optionIdx);

    if (optionIdx === activeEncounter.correctIndex) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setEncountersCleared((prev) => prev + 1);
      const mpGain = Math.round(20 * bonuses.manaMult);
      setHeroMp((prev) => Math.min(heroMaxMp, prev + mpGain));
      dealDamageToBoss(
        105,
        true,
        "lightning",
        `Strike (${activeEncounter.conceptLabel})`
      );
    } else {
      damageHero(15, `${boss.name} counter-attack`);
    }
  }

  function handleCastFeynman() {
    const clean = feynmanDraft.trim();
    if (clean.length < 15) return;
    setFeynmanSpells((prev) => [...prev, clean]);
    setFeynmanDraft("");
    setCheckpointDue(false);
    const mpGain = Math.round(15 * bonuses.manaMult);
    setHeroMp((prev) => Math.min(heroMaxMp, prev + mpGain));
    const dmg = Math.round(85 * bonuses.feynmanDmgMult);
    dealDamageToBoss(dmg, true, "feynman", "Feynman Arcane Blast");
  }

  function handleBanishDistraction() {
    const clean = distractionDraft.trim();
    if (!clean) return;
    setParkedDistractions((prev) => [...prev, clean]);
    setDistractionDraft("");
    const heal = 10 + bonuses.banishHealBonus;
    setHeroHp((prev) => Math.min(heroMaxHp, prev + heal));
    const mpGain = Math.round(8 * bonuses.manaMult);
    setHeroMp((prev) => Math.min(heroMaxMp, prev + mpGain));
    canvasRef.current?.triggerHeal(heal);
    getAudio().playSpell();
    pushLog(`Banished distraction to Parking Lot (+${heal} HP, +${mpGain} MP).`);
  }

  function castHeroSpell(spell: "lightning" | "ward" | "surge") {
    if (spell === "lightning") {
      if (heroMp < 30) return;
      setHeroMp((prev) => prev - 30);
      dealDamageToBoss(115, true, "lightning", "Chain Lightning");
    } else if (spell === "ward") {
      if (heroMp < 25 || wardActive) return;
      setHeroMp((prev) => prev - 25);
      setWardActive(true);
      getAudio().playSpell();
      pushLog("Aegis Ward raised! Next boss attack will be blocked.");
    } else if (spell === "surge") {
      if (heroMp < 40) return;
      setHeroMp((prev) => prev - 40);
      setSurgeTicksLeft(45);
      getAudio().playSpell();
      pushLog("Focus Surge active! 2× damage for 45 seconds.");
    }
  }

  async function handleClaimLoot() {
    if (savingSession || savedSummary) return;
    setSavingSession(true);
    setSaveError(null);
    try {
      const minutes = Math.max(1, Math.round(elapsedSeconds / 60));
      const res = await fetch("/api/quest/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studyTopic,
          bossId: boss.id,
          bossName: boss.name,
          durationMinutes: minutes,
          outcome,
          damageDealt,
          maxCombo,
          encountersCleared,
          parkedDistractions,
          feynmanSpells,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveError(data?.error ?? "Unable to save quest session.");
        return;
      }
      if (data.hero) setHero(data.hero as QuestHero);
      if (data.session) setSessions((prev) => [data.session as QuestSessionRecord, ...prev]);
      const lvls = Number(data.levelsGained ?? 0);
      if (lvls > 0) getAudio().playLevelUp();
      setSavedSummary({
        xpEarned: Number(data.xpEarned ?? 0),
        goldEarned: Number(data.goldEarned ?? 0),
        levelsGained: lvls,
      });
    } catch {
      setSaveError("Network error while saving quest.");
    } finally {
      setSavingSession(false);
    }
  }

  async function handleBuyRelic(relic: QuestRelic) {
    if (buyingRelicId) return;
    setBuyingRelicId(relic.id);
    setShopMsg(null);
    try {
      const res = await fetch("/api/quest/relic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relicId: relic.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setShopMsg(data?.error ?? "Unable to purchase relic.");
        return;
      }
      if (data.hero) {
        setHero(data.hero as QuestHero);
        getAudio().playLevelUp();
        setShopMsg(`Equipped ${relic.name}!`);
      }
    } catch {
      setShopMsg("Network error purchasing relic.");
    } finally {
      setBuyingRelicId(null);
    }
  }

  function handleAmbientChange(mode: AmbientMode) {
    setAmbientMode(mode);
    getAudio().setAmbient(mode, 0.25);
  }

  function handleToggleSfx() {
    setSfxMuted((prev) => {
      const next = !prev;
      getAudio().setSfxMuted(next);
      return next;
    });
  }

  function handleCopyScroll() {
    const md = [
      `# Study Quest Scroll — ${studyTopic}`,
      `Boss: ${boss.name} (${outcome}) | Damage: ${damageDealt} | Max Combo: ${maxCombo}x`,
      "",
      "## Feynman Summaries",
      ...(feynmanSpells.length > 0
        ? feynmanSpells.map((s, i) => `${i + 1}. ${s}`)
        : ["(none)"]),
      "",
      "## Parked Distractions",
      ...(parkedDistractions.length > 0
        ? parkedDistractions.map((d) => `- [ ] ${d}`)
        : ["(none)"]),
    ].join("\n");
    void navigator.clipboard.writeText(md).then(() => {
      setCopiedScroll(true);
      setTimeout(() => setCopiedScroll(false), 1800);
    });
  }

  const nextLevelXp = xpForNextLevel(hero.level);
  const xpPct = Math.min(100, Math.round((hero.xp / nextLevelXp) * 100));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* === LOBBY PHASE === */}
      {phase === "lobby" && (
        <div className="space-y-6">
          {/* Hero Header Banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#13142c] via-[#1f1e4f] to-[#2d1a4e] p-6 text-white shadow-md sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/30 bg-violet-400/15 px-3 py-1 text-xs font-semibold text-violet-200">
                  <Swords className="h-3.5 w-3.5" />
                  <span>Study Quest · RPG Focus Arena</span>
                </div>
                <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                  Turn every study session into a boss fight.
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-indigo-100/90">
                  Deal passive Focus DPS by staying locked in, land critical hits with Recall Quizzes and 1-sentence Feynman spells, banish distractions to your parking lot, and earn Gold for permanent relics.
                </p>

                {/* XP Bar */}
                <div className="mt-5 max-w-md">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-amber-300">
                      Lv. {hero.level} · {getScholarRank(hero.level)}
                    </span>
                    <span className="font-mono text-indigo-200">
                      {hero.xp} / {nextLevelXp} XP
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-300"
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
                  <div className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-200">
                    <Coins className="h-3.5 w-3.5" />
                    Gold
                  </div>
                  <div className="mt-0.5 font-serif text-2xl font-semibold text-amber-300">
                    {hero.gold}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
                  <div className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-200">
                    <Trophy className="h-3.5 w-3.5" />
                    Bosses
                  </div>
                  <div className="mt-0.5 font-serif text-2xl font-semibold text-white">
                    {hero.bosses_defeated}
                  </div>
                </div>
                <div className="col-span-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2 text-center text-xs text-indigo-100 backdrop-blur-sm sm:col-span-1 lg:col-span-2">
                  <strong>{hero.total_focus_minutes}m</strong> focused · Best combo{" "}
                  <strong>{hero.best_combo}×</strong>
                </div>
              </div>
            </div>
          </section>

          {/* Mission Setup */}
          <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
            <h2 className="font-serif text-2xl font-semibold text-[#18181B]">
              1. Configure Your Quest
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                  What are you studying this session?
                </label>
                <input
                  type="text"
                  value={studyTopic}
                  onChange={(e) => setStudyTopic(e.target.value)}
                  placeholder="e.g., Transformers, Linear Algebra, Organic Chemistry..."
                  className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#18181B] focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TOPIC_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setStudyTopic(chip)}
                      className="rounded-full border border-[#E4E4E7] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#52525B] hover:border-violet-300 hover:text-violet-700"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 lg:col-span-5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                  Boss Quiz Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEncounterSource("offline")}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      encounterSource === "offline"
                        ? "border-violet-500 bg-violet-50 text-violet-900"
                        : "border-[#E4E4E7] bg-[#FAF9F6] text-[#52525B]"
                    }`}
                  >
                    <div>Offline Quiz (0 tokens)</div>
                    <div className="mt-0.5 text-[10px] font-normal opacity-80">
                      IMLC + Knowledge Net
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEncounterSource("ai")}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      encounterSource === "ai"
                        ? "border-violet-500 bg-violet-50 text-violet-900"
                        : "border-[#E4E4E7] bg-[#FAF9F6] text-[#52525B]"
                    }`}
                  >
                    <div>AI Custom Boss</div>
                    <div className="mt-0.5 text-[10px] font-normal opacity-80">
                      Questions on your topic
                    </div>
                  </button>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#52525B]">
                  <input
                    type="checkbox"
                    checked={focusShield}
                    onChange={(e) => setFocusShield(e.target.checked)}
                    className="h-4 w-4 rounded accent-violet-600"
                  />
                  <span>Guard combo against tab switching (&gt;4s away = ambush)</span>
                </label>
              </div>
            </div>

            {/* 4 Boss Cards */}
            <h3 className="mt-6 font-serif text-xl font-semibold text-[#18181B]">
              2. Choose Your Boss
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {QUEST_BOSSES.map((b) => {
                const selected = b.id === selectedBossId;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBossId(b.id)}
                    className={`flex flex-col rounded-2xl border p-4 text-left transition ${bossAccentClasses(
                      b.accent,
                      selected
                    )}`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="uppercase tracking-wider text-zinc-500">
                        {b.difficulty}
                      </span>
                      <span className="font-mono text-[#18181B]">
                        {b.durationMinutes} min
                      </span>
                    </div>
                    <div className="mt-2 font-serif text-lg font-semibold leading-snug text-[#18181B]">
                      {b.name}
                    </div>
                    <p className="mt-1 text-[11px] text-[#52525B]">{b.subtitle}</p>
                    <div className="mt-auto flex items-center justify-between pt-3 text-[11px] font-semibold">
                      <span className="font-mono text-rose-700">{b.maxHp} HP</span>
                      <span className="text-amber-700">
                        +{b.rewardXp} XP · {b.rewardGold}g
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#52525B]">
                Selected: <strong className="text-[#18181B]">{boss.name}</strong> ({boss.durationMinutes}m · {boss.maxHp} HP)
              </div>
              <button
                type="button"
                onClick={startSession}
                className="inline-flex items-center gap-2 rounded-2xl bg-violet-700 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-violet-800"
              >
                <Swords className="h-4 w-4" />
                <span>Enter Dungeon &amp; Start Session</span>
              </button>
            </div>
          </section>

          {/* Relic Forge (Shop) */}
          <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#18181B]">
                  Relic Forge (Permanent Upgrades)
                </h2>
                <p className="text-xs text-[#52525B]">
                  Spend Gold earned from bosses to power up future study sessions.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                <Coins className="h-3.5 w-3.5" />
                {hero.gold} Gold available
              </span>
            </div>

            {shopMsg && (
              <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-950">
                {shopMsg}
              </p>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {QUEST_RELICS.map((r) => {
                const owned = hero.owned_relics.includes(r.id);
                const canAfford = hero.gold >= r.cost;
                return (
                  <div
                    key={r.id}
                    className={`flex flex-col rounded-xl border p-4 ${
                      owned
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-[#E4E4E7] bg-[#FAF9F6]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-violet-700 ring-1 ring-[#E4E4E7]">
                          <RelicIcon icon={r.icon} className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-xs font-bold text-[#18181B]">
                            {r.name}
                          </div>
                          <div className="text-[10px] font-semibold text-violet-700">
                            {r.effectLabel}
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#52525B]">
                      {r.description}
                    </p>
                    <div className="mt-auto pt-3">
                      {owned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                          <Check className="h-3 w-3" />
                          Owned &amp; Equipped
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford || buyingRelicId === r.id}
                          onClick={() => handleBuyRelic(r)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:bg-zinc-300 disabled:text-zinc-500"
                        >
                          <Coins className="h-3.5 w-3.5" />
                          {buyingRelicId === r.id ? "Forging..." : `Buy · ${r.cost}g`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Quests Log */}
          {sessions.length > 0 && (
            <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
              <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                Recent Quests ({sessions.length})
              </h2>
              <div className="mt-3 space-y-2">
                {sessions.slice(0, 8).map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#18181B]">
                        {s.study_topic}
                      </span>{" "}
                      <span className="text-zinc-500">vs {s.boss_name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          s.outcome === "victory"
                            ? "bg-emerald-100 text-emerald-800"
                            : s.outcome === "defeat"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-zinc-200 text-zinc-700"
                        }`}
                      >
                        {s.outcome}
                      </span>
                      <span className="font-mono text-zinc-600">
                        {s.duration_minutes}m · +{s.xp_earned} XP · +{s.gold_earned}g
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* === BATTLE PHASE === */}
      {phase === "battle" && (
        <div className="space-y-4">
          {/* Session Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white px-4 py-3 shadow-xs">
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-violet-700">
                Quest: {studyTopic}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-bold text-[#18181B]">
                  {formatTimer(secondsLeft)}
                </span>
                <span className="text-[11px] text-zinc-500">
                  Focus Pulse {pulsePct}%
                </span>
              </div>
            </div>

            {/* Ambient Soundscape Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(["off", "rain", "space", "lofi"] as AmbientMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleAmbientChange(m)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                    ambientMode === m
                      ? "border-violet-500 bg-violet-50 text-violet-800"
                      : "border-[#E4E4E7] bg-[#FAF9F6] text-zinc-600 hover:border-zinc-300"
                  }`}
                >
                  {m === "off" ? "Silent" : m}
                </button>
              ))}
              <button
                type="button"
                onClick={handleToggleSfx}
                aria-label={sfxMuted ? "Unmute SFX" : "Mute SFX"}
                className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-zinc-600 hover:bg-zinc-100"
              >
                {sfxMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setPaused((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-zinc-100"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                <span>{paused ? "Resume" : "Pause"}</span>
              </button>
              <button
                type="button"
                onClick={() => finishBattle("retreat")}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
              >
                Finish / Retreat
              </button>
            </div>
          </div>

          {/* Focus Pulse Bar */}
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
              style={{ width: `${pulsePct}%` }}
            />
          </div>

          {/* 60 FPS Battle Canvas */}
          <BattleCanvas
            ref={canvasRef}
            bossId={boss.id}
            bossName={boss.name}
            heroHp={heroHp}
            heroMaxHp={heroMaxHp}
            heroMp={heroMp}
            heroMaxMp={heroMaxMp}
            bossHp={bossHp}
            bossMaxHp={boss.maxHp}
            combo={combo}
            hasAstralAura={bonuses.hasAstralAura}
            wardActive={wardActive}
            surgeActive={surgeTicksLeft > 0}
            paused={paused}
            victory={victory}
          />

          {/* 5-Minute Checkpoint Banner */}
          {checkpointDue && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
              <span>
                <strong>5-minute focus checkpoint!</strong> Check your retention with a Recall Quiz or cast a 1-sentence Feynman Spell.
              </span>
              <button
                type="button"
                onClick={openEncounter}
                className="rounded-lg bg-amber-700 px-3 py-1 font-semibold text-white hover:bg-amber-800"
              >
                Strike Boss Now
              </button>
            </div>
          )}

          {/* Hero Spell Bar & Combat Log */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E4E4E7] bg-white p-3.5 shadow-xs lg:col-span-7">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-zinc-400">
                Spells
              </span>
              <button
                type="button"
                disabled={heroMp < 30}
                onClick={() => castHeroSpell("lightning")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:bg-zinc-200 disabled:text-zinc-400"
              >
                <Zap className="h-3.5 w-3.5" />
                Chain Lightning · 30 MP
              </button>
              <button
                type="button"
                disabled={heroMp < 25 || wardActive}
                onClick={() => castHeroSpell("ward")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-cyan-700 disabled:bg-zinc-200 disabled:text-zinc-400"
              >
                <Shield className="h-3.5 w-3.5" />
                {wardActive ? "Ward Active" : "Aegis Ward · 25 MP"}
              </button>
              <button
                type="button"
                disabled={heroMp < 40}
                onClick={() => castHeroSpell("surge")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-orange-700 disabled:bg-zinc-200 disabled:text-zinc-400"
              >
                <Flame className="h-3.5 w-3.5" />
                {surgeTicksLeft > 0 ? `Surge (${surgeTicksLeft}s)` : "2× Surge · 40 MP"}
              </button>
            </div>

            <div className="rounded-2xl border border-[#E4E4E7] bg-white px-4 py-2.5 shadow-xs lg:col-span-5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-zinc-400">
                Combat Log
              </div>
              <ul className="mt-1 space-y-0.5 text-[11px] text-[#52525B]">
                {combatLog.slice(0, 3).map((line, idx) => (
                  <li key={`${line}-${idx}`} className="truncate">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3-Card Active Study Deck */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Card 1: Strike Boss (Recall Quiz) */}
            <div className="flex flex-col rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
                <Zap className="h-4 w-4" />
                <span>Strike Boss (Recall Quiz)</span>
              </div>
              <p className="mt-1 text-xs text-[#52525B]">
                Right answer lands a <strong>105+ CRIT</strong> &amp; +20 MP. Wrong answer triggers a boss counter-attack!
              </p>

              {!encounterOpen ? (
                <button
                  type="button"
                  onClick={openEncounter}
                  className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Swords className="h-3.5 w-3.5" />
                  <span>Draw Quiz Encounter</span>
                </button>
              ) : (
                <div className="mt-3 space-y-2.5 text-xs">
                  {loadingEncounter && (
                    <div className="flex items-center gap-2 text-indigo-700">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating boss question...
                    </div>
                  )}
                  {encounterError && (
                    <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
                      {encounterError}
                    </p>
                  )}
                  {activeEncounter && !loadingEncounter && (
                    <>
                      <div className="lumina-prose text-xs font-medium text-[#18181B]">
                        <ReactMarkdown
                          remarkPlugins={[remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {activeEncounter.prompt}
                        </ReactMarkdown>
                      </div>
                      <div className="space-y-1.5">
                        {activeEncounter.options.map((opt, idx) => {
                          const picked = encounterPick === idx;
                          const isCorrect = idx === activeEncounter.correctIndex;
                          let cls =
                            "border-[#E4E4E7] bg-[#FAF9F6] text-[#27272A] hover:border-indigo-300";
                          if (encounterPick !== null) {
                            if (isCorrect)
                              cls = "border-emerald-400 bg-emerald-50 text-emerald-950";
                            else if (picked)
                              cls = "border-rose-400 bg-rose-50 text-rose-950";
                            else cls = "border-[#E4E4E7] bg-white opacity-60";
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={encounterPick !== null}
                              onClick={() => handleAnswerEncounter(idx)}
                              className={`block w-full rounded-xl border px-3 py-2 text-left text-[11px] font-medium transition ${cls}`}
                            >
                              <InlineMathText text={opt} />
                            </button>
                          );
                        })}
                      </div>
                      {encounterPick !== null && (
                        <div className="space-y-2 rounded-lg bg-zinc-50 p-2.5 text-[11px] text-[#27272A]">
                          <InlineMathText text={activeEncounter.explanation} />
                          <button
                            type="button"
                            onClick={openEncounter}
                            className="block rounded-lg bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-700"
                          >
                            Next Encounter
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Card 2: Feynman Spell */}
            <div className="flex flex-col rounded-2xl border border-violet-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-violet-700">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" />
                  Cast Feynman Spell
                </span>
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px]">
                  {feynmanSpells.length} cast
                </span>
              </div>
              <p className="mt-1 text-xs text-[#52525B]">
                Summarize what you <em>just</em> learned in 1–2 sentences (≥15 chars) for an Arcane Blast!
              </p>
              <textarea
                rows={3}
                value={feynmanDraft}
                onChange={(e) => setFeynmanDraft(e.target.value)}
                placeholder="e.g., Self-attention scales dot products by sqrt(d_k) so softmax gradients do not vanish."
                className="mt-3 w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#18181B] focus:border-violet-500 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                disabled={feynmanDraft.trim().length < 15}
                onClick={handleCastFeynman}
                className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-violet-800 disabled:bg-zinc-200 disabled:text-zinc-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Unleash Blast ({Math.round(85 * bonuses.feynmanDmgMult)} DMG)</span>
              </button>
            </div>

            {/* Card 3: Distraction Parking Lot */}
            <div className="flex flex-col rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" />
                  Banish Distraction
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px]">
                  {parkedDistractions.length} trapped
                </span>
              </div>
              <p className="mt-1 text-xs text-[#52525B]">
                Lock random thoughts here for break time and gain <strong>+{10 + bonuses.banishHealBonus} HP</strong> &amp; Mana.
              </p>
              <input
                type="text"
                value={distractionDraft}
                onChange={(e) => setDistractionDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleBanishDistraction();
                  }
                }}
                placeholder="e.g., Check Discord messages..."
                className="mt-3 w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#18181B] focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              {parkedDistractions.length > 0 && (
                <ul className="mt-2 max-h-16 space-y-1 overflow-y-auto text-[11px] text-zinc-500">
                  {parkedDistractions.map((d, i) => (
                    <li key={i} className="truncate">
                      • {d}
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                disabled={!distractionDraft.trim()}
                onClick={handleBanishDistraction}
                className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:bg-zinc-200 disabled:text-zinc-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Trap Thought (+HP)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === DEBRIEF PHASE === */}
      {phase === "debrief" && (
        <div className="space-y-5">
          <section className="rounded-3xl border border-[#E4E4E7] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E4E7] pb-5">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase ${
                    outcome === "victory"
                      ? "bg-emerald-100 text-emerald-800"
                      : outcome === "defeat"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5" />
                  {outcome === "victory"
                    ? "Boss Defeated!"
                    : outcome === "defeat"
                    ? "Scholar Defeated"
                    : "Session Complete"}
                </span>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#18181B]">
                  {boss.name} — {studyTopic}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={savingSession || Boolean(savedSummary)}
                  onClick={handleClaimLoot}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-violet-800 disabled:opacity-50"
                >
                  <Coins className="h-4 w-4" />
                  <span>
                    {savedSummary
                      ? "Loot Claimed!"
                      : savingSession
                      ? "Saving..."
                      : "Claim Loot & Save Session"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase("lobby")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-semibold text-[#18181B] hover:border-zinc-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Return to Tavern
                </button>
              </div>
            </div>

            {savedSummary && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
                Earned <strong>+{savedSummary.xpEarned} XP</strong> and{" "}
                <strong>+{savedSummary.goldEarned} Gold</strong>!
                {savedSummary.levelsGained > 0 && (
                  <span className="ml-2 rounded-full bg-amber-300 px-2.5 py-0.5 text-amber-950">
                    🎉 LEVEL UP +{savedSummary.levelsGained}!
                  </span>
                )}
              </div>
            )}
            {saveError && (
              <p className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-xs text-rose-800">
                {saveError}
              </p>
            )}

            {/* Stats Grid */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5">
                <div className="text-[11px] text-zinc-500">Damage Dealt</div>
                <div className="font-mono text-xl font-bold text-[#18181B]">
                  {damageDealt}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5">
                <div className="text-[11px] text-zinc-500">Max Combo</div>
                <div className="font-mono text-xl font-bold text-amber-600">
                  {maxCombo}×
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5">
                <div className="text-[11px] text-zinc-500">Quizzes Cleared</div>
                <div className="font-mono text-xl font-bold text-indigo-700">
                  {encountersCleared}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] p-3.5">
                <div className="text-[11px] text-zinc-500">Time Focused</div>
                <div className="font-mono text-xl font-bold text-emerald-700">
                  {formatTimer(elapsedSeconds)}
                </div>
              </div>
            </div>

            {/* Session Scroll & Distractions */}
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-violet-200 bg-violet-50/40 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-[#18181B]">
                    Your Session Scroll ({feynmanSpells.length})
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyScroll}
                    className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-700 hover:bg-violet-50"
                  >
                    {copiedScroll ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedScroll ? "Copied" : "Copy Markdown"}
                  </button>
                </div>
                {feynmanSpells.length === 0 ? (
                  <p className="mt-2 text-xs text-zinc-500">
                    No Feynman spells cast this run.
                  </p>
                ) : (
                  <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs text-[#27272A]">
                    {feynmanSpells.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
                <h3 className="font-serif text-lg font-semibold text-[#18181B]">
                  Parked Distractions ({parkedDistractions.length})
                </h3>
                {parkedDistractions.length === 0 ? (
                  <p className="mt-2 text-xs text-zinc-500">
                    Zero distractions banished — razor-sharp focus!
                  </p>
                ) : (
                  <ul className="mt-3 space-y-1.5 text-xs text-[#27272A]">
                    {parkedDistractions.map((d, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-3.5 w-3.5 rounded border border-emerald-400 bg-white" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
