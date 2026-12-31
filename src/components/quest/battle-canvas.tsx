"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { Shield, Flame, Zap } from "lucide-react";
import type { BossId } from "@/lib/study-quest";

export type HeroAttackStyle = "beam" | "lightning" | "feynman";

export interface BattleCanvasHandle {
  triggerHeroAttack: (damage: number, isCrit: boolean, style: HeroAttackStyle) => void;
  triggerBossAttack: (damage: number, blocked: boolean) => void;
  triggerHeal: (amount: number) => void;
  triggerVictory: () => void;
}

interface BattleCanvasProps {
  ref?: Ref<BattleCanvasHandle>;
  bossId: BossId;
  bossName: string;
  heroHp: number;
  heroMaxHp: number;
  heroMp: number;
  heroMaxMp: number;
  bossHp: number;
  bossMaxHp: number;
  combo: number;
  hasAstralAura: boolean;
  wardActive: boolean;
  surgeActive: boolean;
  paused: boolean;
  victory: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface Projectile {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  speed: number;
  style: "beam" | "lightning" | "feynman" | "boss_fire";
  damage: number;
  isCrit: boolean;
  blocked: boolean;
}

interface AnimState {
  t: number;
  shake: number;
  heroLunge: number;
  bossLunge: number;
  heroHitFlash: number;
  bossHitFlash: number;
  bossDissolve: number;
  particles: Particle[];
  texts: FloatingText[];
  projectiles: Projectile[];
  stars: Array<{ x: number; y: number; r: number; phase: number }>;
}

function makeStars() {
  const out: Array<{ x: number; y: number; r: number; phase: number }> = [];
  for (let i = 0; i < 48; i++) {
    out.push({
      x: ((i * 73) % 97) / 97,
      y: ((i * 41) % 53) / 100,
      r: 0.9 + (i % 3) * 0.55,
      phase: i * 1.17,
    });
  }
  return out;
}

export function BattleCanvas({
  ref,
  bossId,
  bossName,
  heroHp,
  heroMaxHp,
  heroMp,
  heroMaxMp,
  bossHp,
  bossMaxHp,
  combo,
  hasAstralAura,
  wardActive,
  surgeActive,
  paused,
  victory,
}: BattleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    bossId,
    hasAstralAura,
    wardActive,
    surgeActive,
    paused,
    victory,
  });

  useEffect(() => {
    propsRef.current = {
      bossId,
      hasAstralAura,
      wardActive,
      surgeActive,
      paused,
      victory,
    };
  }, [bossId, hasAstralAura, wardActive, surgeActive, paused, victory]);

  const animRef = useRef<AnimState>({
    t: 0,
    shake: 0,
    heroLunge: 0,
    bossLunge: 0,
    heroHitFlash: 0,
    bossHitFlash: 0,
    bossDissolve: 0,
    particles: [],
    texts: [],
    projectiles: [],
    stars: makeStars(),
  });

  function spawnBurst(
    a: AnimState,
    x: number,
    y: number,
    count: number,
    colors: string[],
    speed = 170,
    gravity = 120
  ) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const mag = speed * (0.45 + Math.random() * 0.7);
      a.particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - 30,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: 2.5 + Math.random() * 3.8,
        color: colors[i % colors.length],
        gravity,
      });
    }
  }

  useImperativeHandle(
    ref,
    () => ({
      triggerHeroAttack(damage, isCrit, style) {
        const a = animRef.current;
        a.heroLunge = 1.0;
        a.projectiles.push({
          fromX: 0.25,
          fromY: 0.62,
          toX: 0.74,
          toY: 0.56,
          progress: 0,
          speed: style === "lightning" ? 3.8 : style === "feynman" ? 2.4 : 3.2,
          style,
          damage,
          isCrit,
          blocked: false,
        });
      },
      triggerBossAttack(damage, blocked) {
        const a = animRef.current;
        a.bossLunge = 1.0;
        a.projectiles.push({
          fromX: 0.72,
          fromY: 0.55,
          toX: 0.22,
          toY: 0.64,
          progress: 0,
          speed: 2.9,
          style: "boss_fire",
          damage,
          isCrit: false,
          blocked,
        });
      },
      triggerHeal(amount) {
        const a = animRef.current;
        const canvas = canvasRef.current;
        const w = canvas ? canvas.clientWidth : 800;
        const h = canvas ? canvas.clientHeight : 320;
        spawnBurst(a, w * 0.22, h * 0.62, 16, ["#34d399", "#67e8f9", "#a7f3d0"], 110, -60);
        a.texts.push({
          x: w * 0.22,
          y: h * 0.48,
          vy: -42,
          text: `+${amount} HP`,
          color: "#6ee7b7",
          life: 0,
          maxLife: 1.15,
          scale: 1.05,
        });
      },
      triggerVictory() {
        const a = animRef.current;
        const canvas = canvasRef.current;
        const w = canvas ? canvas.clientWidth : 800;
        const h = canvas ? canvas.clientHeight : 320;
        a.shake = 12;
        spawnBurst(
          a,
          w * 0.74,
          h * 0.56,
          46,
          ["#fbbf24", "#fde68a", "#818cf8", "#34d399", "#f472b6"],
          260,
          160
        );
        a.texts.push({
          x: w * 0.5,
          y: h * 0.4,
          vy: -18,
          text: "VICTORY!",
          color: "#fde047",
          life: 0,
          maxLife: 2.2,
          scale: 1.85,
        });
      },
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let width = 800;
    let height = 310;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width || 800);
      height = Math.max(220, rect.height || 310);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    function drawBackground(a: AnimState, w: number, h: number) {
      // Midnight arcane dungeon sky
      const sky = ctx!.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#0f1024");
      sky.addColorStop(0.62, "#191c3a");
      sky.addColorStop(1, "#0d0f1d");
      ctx!.fillStyle = sky;
      ctx!.fillRect(0, 0, w, h);

      // Subtle moon/portal halo
      const moonGrad = ctx!.createRadialGradient(w * 0.5, h * 0.28, 12, w * 0.5, h * 0.28, 165);
      moonGrad.addColorStop(0, "rgba(129, 140, 248, 0.26)");
      moonGrad.addColorStop(0.55, "rgba(99, 102, 241, 0.08)");
      moonGrad.addColorStop(1, "rgba(99, 102, 241, 0)");
      ctx!.fillStyle = moonGrad;
      ctx!.beginPath();
      ctx!.arc(w * 0.5, h * 0.28, 165, 0, Math.PI * 2);
      ctx!.fill();

      // Twinkling stars
      for (const s of a.stars) {
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(a.t * 2.1 + s.phase));
        ctx!.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
        ctx!.beginPath();
        ctx!.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Twin wall torchlight glows
      const flicker = 0.92 + 0.08 * Math.sin(a.t * 11);
      for (const tx of [w * 0.14, w * 0.86]) {
        const tGrad = ctx!.createRadialGradient(tx, h * 0.44, 4, tx, h * 0.44, 95 * flicker);
        tGrad.addColorStop(0, "rgba(251, 191, 36, 0.34)");
        tGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.08)");
        tGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx!.fillStyle = tGrad;
        ctx!.beginPath();
        ctx!.arc(tx, h * 0.44, 95 * flicker, 0, Math.PI * 2);
        ctx!.fill();

        // Torch pillar silhouette
        ctx!.fillStyle = "#1e223d";
        ctx!.fillRect(tx - 6, h * 0.44, 12, h * 0.34);
        ctx!.fillStyle = "#fbbf24";
        ctx!.beginPath();
        ctx!.arc(tx, h * 0.43, 5 * flicker, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Stone arena floor
      const floorY = h * 0.74;
      const floorGrad = ctx!.createLinearGradient(0, floorY, 0, h);
      floorGrad.addColorStop(0, "#1f2442");
      floorGrad.addColorStop(1, "#0b0d1a");
      ctx!.fillStyle = floorGrad;
      ctx!.fillRect(0, floorY, w, h - floorY);

      ctx!.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(0, floorY);
      ctx!.lineTo(w, floorY);
      ctx!.stroke();

      // Perspective floor tile lines
      for (let i = -5; i <= 5; i++) {
        ctx!.beginPath();
        ctx!.moveTo(w * 0.5 + i * (w * 0.075), floorY);
        ctx!.lineTo(w * 0.5 + i * (w * 0.145), h);
        ctx!.stroke();
      }

      // Hero summoning circle
      ctx!.save();
      ctx!.translate(w * 0.22, floorY + 12);
      ctx!.scale(1, 0.28);
      ctx!.strokeStyle = "rgba(129, 140, 248, 0.42)";
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      ctx!.arc(0, 0, 56, 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx!.beginPath();
      ctx!.arc(0, 0, 42, a.t * 0.6, a.t * 0.6 + Math.PI * 1.4);
      ctx!.stroke();
      ctx!.restore();
    }

    function drawHero(a: AnimState, w: number, h: number) {
      const p = propsRef.current;
      const bob = Math.sin(a.t * 3.1) * 4.5;
      const lunge = Math.sin(a.heroLunge * Math.PI) * 34;
      const hx = w * 0.22 + lunge;
      const hy = h * 0.64 + bob;

      ctx!.save();
      ctx!.translate(hx, hy);

      // Golden Astral Crown Aura
      if (p.hasAstralAura) {
        ctx!.save();
        ctx!.rotate(a.t * 0.8);
        const aura = ctx!.createRadialGradient(0, -10, 12, 0, -10, 58);
        aura.addColorStop(0, "rgba(253, 224, 71, 0.34)");
        aura.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx!.fillStyle = aura;
        ctx!.beginPath();
        ctx!.arc(0, -10, 58, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.strokeStyle = "rgba(250, 204, 21, 0.55)";
        ctx!.setLineDash([6, 6]);
        ctx!.lineWidth = 2;
        ctx!.beginPath();
        ctx!.arc(0, -10, 44, 0, Math.PI * 2);
        ctx!.stroke();
        ctx!.restore();
      }

      // Focus Surge flame aura
      if (p.surgeActive) {
        const sGrad = ctx!.createRadialGradient(0, -4, 10, 0, -4, 52);
        sGrad.addColorStop(0, "rgba(251, 146, 60, 0.35)");
        sGrad.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx!.fillStyle = sGrad;
        ctx!.beginPath();
        ctx!.arc(0, -4, 52, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Shadow
      ctx!.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx!.beginPath();
      ctx!.ellipse(0, 34 - bob * 0.4, 24, 6, 0, 0, Math.PI * 2);
      ctx!.fill();

      // Cloak body
      ctx!.fillStyle = a.heroHitFlash > 0 ? "#ef4444" : "#3730a3";
      ctx!.beginPath();
      ctx!.moveTo(0, -26);
      ctx!.lineTo(22, 26);
      ctx!.lineTo(-24, 26);
      ctx!.closePath();
      ctx!.fill();

      // Cloak inner trim
      ctx!.fillStyle = a.heroHitFlash > 0 ? "#fca5a5" : "#4f46e5";
      ctx!.beginPath();
      ctx!.moveTo(0, -16);
      ctx!.lineTo(10, 26);
      ctx!.lineTo(-10, 26);
      ctx!.closePath();
      ctx!.fill();

      // Hood & glowing eyes
      ctx!.fillStyle = "#1e1b4b";
      ctx!.beginPath();
      ctx!.arc(0, -26, 15, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.fillStyle = "#312e81";
      ctx!.beginPath();
      ctx!.moveTo(-18, -22);
      ctx!.lineTo(0, -48);
      ctx!.lineTo(18, -22);
      ctx!.closePath();
      ctx!.fill();

      // Eyes
      ctx!.fillStyle = "#67e8f9";
      ctx!.beginPath();
      ctx!.arc(-4, -24, 2.2, 0, Math.PI * 2);
      ctx!.arc(6, -24, 2.2, 0, Math.PI * 2);
      ctx!.fill();

      // Arcane Staff
      ctx!.strokeStyle = "#cbd5e1";
      ctx!.lineWidth = 3.5;
      ctx!.beginPath();
      ctx!.moveTo(16, 26);
      ctx!.lineTo(28, -32);
      ctx!.stroke();

      const orbPulse = 0.85 + 0.15 * Math.sin(a.t * 6);
      ctx!.fillStyle = "#818cf8";
      ctx!.beginPath();
      ctx!.arc(29, -36, 7.5 * orbPulse, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = "#e0e7ff";
      ctx!.beginPath();
      ctx!.arc(29, -36, 3.8 * orbPulse, 0, Math.PI * 2);
      ctx!.fill();

      // Floating Spellbook
      const bookBob = Math.sin(a.t * 4.2 + 1) * 5;
      ctx!.fillStyle = "#f59e0b";
      ctx!.fillRect(-34, -8 + bookBob, 14, 10);
      ctx!.fillStyle = "#fef3c7";
      ctx!.fillRect(-32, -6 + bookBob, 10, 6);

      // Aegis Ward Dome
      if (p.wardActive) {
        ctx!.strokeStyle = "rgba(34, 211, 238, 0.85)";
        ctx!.fillStyle = "rgba(34, 211, 238, 0.12)";
        ctx!.lineWidth = 2.5;
        ctx!.beginPath();
        ctx!.arc(4, -6, 52, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.stroke();
      }

      ctx!.restore();
    }

    function drawBoss(a: AnimState, w: number, h: number) {
      const p = propsRef.current;
      const alpha = Math.max(0, 1 - a.bossDissolve);
      if (alpha <= 0.02) return;

      const lunge = -Math.sin(a.bossLunge * Math.PI) * 38;
      const bx = w * 0.74 + lunge;
      const by = h * 0.62;
      const hitWhite = a.bossHitFlash > 0;

      ctx!.save();
      ctx!.globalAlpha = alpha;
      ctx!.translate(bx, by);

      // Floor shadow
      ctx!.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx!.beginPath();
      ctx!.ellipse(0, 42, 48, 9, 0, 0, Math.PI * 2);
      ctx!.fill();

      if (p.bossId === "slime") {
        const squash = 1 + Math.sin(a.t * 4) * 0.06;
        const stretch = 1 - Math.sin(a.t * 4) * 0.06;
        ctx!.scale(squash, stretch);

        const slimeGrad = ctx!.createRadialGradient(-14, -18, 6, 0, 4, 58);
        slimeGrad.addColorStop(0, hitWhite ? "#ffffff" : "#6ee7b7");
        slimeGrad.addColorStop(0.55, hitWhite ? "#e2e8f0" : "#10b981");
        slimeGrad.addColorStop(1, hitWhite ? "#cbd5e1" : "#065f46");
        ctx!.fillStyle = slimeGrad;
        ctx!.beginPath();
        ctx!.moveTo(-48, 36);
        ctx!.quadraticCurveTo(-50, -34, 0, -40);
        ctx!.quadraticCurveTo(50, -34, 48, 36);
        ctx!.closePath();
        ctx!.fill();

        // Specular shine
        ctx!.fillStyle = "rgba(255,255,255,0.45)";
        ctx!.beginPath();
        ctx!.ellipse(-18, -14, 10, 5, -0.5, 0, Math.PI * 2);
        ctx!.fill();

        // Golden mini crown
        ctx!.fillStyle = "#fbbf24";
        ctx!.beginPath();
        ctx!.moveTo(-16, -34);
        ctx!.lineTo(-14, -52);
        ctx!.lineTo(-4, -40);
        ctx!.lineTo(2, -55);
        ctx!.lineTo(10, -40);
        ctx!.lineTo(18, -50);
        ctx!.lineTo(16, -34);
        ctx!.closePath();
        ctx!.fill();

        // Eyes
        ctx!.fillStyle = "#052e16";
        ctx!.beginPath();
        ctx!.arc(-14, -2, 6, 0, Math.PI * 2);
        ctx!.arc(14, -2, 6, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = "#fef08a";
        ctx!.beginPath();
        ctx!.arc(-16, -4, 2.2, 0, Math.PI * 2);
        ctx!.arc(12, -4, 2.2, 0, Math.PI * 2);
        ctx!.fill();
      } else if (p.bossId === "golem") {
        const hover = Math.sin(a.t * 2.2) * 3.5;
        ctx!.translate(0, hover);

        // Orbiting boulders
        for (let i = 0; i < 3; i++) {
          const ang = a.t * 1.4 + (i * Math.PI * 2) / 3;
          ctx!.fillStyle = "#475569";
          ctx!.fillRect(Math.cos(ang) * 58 - 7, Math.sin(ang) * 20 - 8, 14, 14);
        }

        // Body blocks
        ctx!.fillStyle = hitWhite ? "#ffffff" : "#334155";
        ctx!.fillRect(-38, -28, 76, 62);
        ctx!.fillStyle = hitWhite ? "#f8fafc" : "#1e293b";
        ctx!.fillRect(-26, -54, 52, 28);
        // Shoulders/arms
        ctx!.fillStyle = hitWhite ? "#f1f5f9" : "#475569";
        ctx!.fillRect(-56, -24, 18, 48);
        ctx!.fillRect(38, -24, 18, 48);

        // Glowing amber core
        ctx!.fillStyle = "#f59e0b";
        ctx!.beginPath();
        ctx!.arc(0, 2, 11 + Math.sin(a.t * 5) * 1.5, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = "#fef3c7";
        ctx!.beginPath();
        ctx!.arc(0, 2, 5, 0, Math.PI * 2);
        ctx!.fill();

        // Eyes
        ctx!.fillStyle = "#fbbf24";
        ctx!.fillRect(-14, -44, 10, 5);
        ctx!.fillRect(4, -44, 10, 5);
      } else if (p.bossId === "hydra") {
        // 3 sinusoidal violet necks
        const heads = [
          { xOff: -34, yOff: -46, phase: 0 },
          { xOff: 0, yOff: -62, phase: 1.7 },
          { xOff: 34, yOff: -44, phase: 3.1 },
        ];
        // Base body
        ctx!.fillStyle = hitWhite ? "#ffffff" : "#4c1d95";
        ctx!.beginPath();
        ctx!.ellipse(0, 18, 44, 24, 0, 0, Math.PI * 2);
        ctx!.fill();

        for (const hd of heads) {
          const sway = Math.sin(a.t * 3 + hd.phase) * 9;
          ctx!.strokeStyle = hitWhite ? "#f8fafc" : "#6d28d9";
          ctx!.lineWidth = 14;
          ctx!.lineCap = "round";
          ctx!.beginPath();
          ctx!.moveTo(hd.xOff * 0.35, 10);
          ctx!.quadraticCurveTo(hd.xOff + sway * 1.3, -12, hd.xOff + sway, hd.yOff);
          ctx!.stroke();

          // Head
          ctx!.fillStyle = hitWhite ? "#ffffff" : "#7c3aed";
          ctx!.beginPath();
          ctx!.ellipse(hd.xOff + sway, hd.yOff, 14, 11, 0, 0, Math.PI * 2);
          ctx!.fill();

          // Glowing cyan eye
          ctx!.fillStyle = "#22d3ee";
          ctx!.beginPath();
          ctx!.arc(hd.xOff + sway - 5, hd.yOff - 2, 3, 0, Math.PI * 2);
          ctx!.fill();
        }
      } else {
        // Dragon of the Final Exam
        const wingFlap = Math.sin(a.t * 3.8) * 14;
        // Wings
        ctx!.fillStyle = hitWhite ? "#fecaca" : "#7f1d1d";
        ctx!.beginPath();
        ctx!.moveTo(0, -14);
        ctx!.lineTo(-64, -56 + wingFlap);
        ctx!.lineTo(-38, -2);
        ctx!.closePath();
        ctx!.fill();

        ctx!.beginPath();
        ctx!.moveTo(10, -14);
        ctx!.lineTo(66, -60 - wingFlap * 0.8);
        ctx!.lineTo(44, 0);
        ctx!.closePath();
        ctx!.fill();

        // Body
        ctx!.fillStyle = hitWhite ? "#ffffff" : "#b91c1c";
        ctx!.beginPath();
        ctx!.ellipse(0, 6, 36, 28, 0, 0, Math.PI * 2);
        ctx!.fill();

        // Head
        ctx!.fillStyle = hitWhite ? "#ffffff" : "#991b1b";
        ctx!.beginPath();
        ctx!.ellipse(-20, -34, 24, 17, -0.15, 0, Math.PI * 2);
        ctx!.fill();

        // Golden horns
        ctx!.fillStyle = "#fbbf24";
        ctx!.beginPath();
        ctx!.moveTo(-10, -46);
        ctx!.lineTo(8, -68);
        ctx!.lineTo(2, -44);
        ctx!.closePath();
        ctx!.fill();

        // Glowing eye
        ctx!.fillStyle = "#fde047";
        ctx!.beginPath();
        ctx!.arc(-28, -36, 4.2, 0, Math.PI * 2);
        ctx!.fill();
      }

      ctx!.restore();
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const a = animRef.current;
      const p = propsRef.current;

      if (!p.paused) {
        a.t += dt;
      }

      a.shake = Math.max(0, a.shake - dt * 28);
      a.heroLunge = Math.max(0, a.heroLunge - dt * 3.4);
      a.bossLunge = Math.max(0, a.bossLunge - dt * 3.4);
      a.heroHitFlash = Math.max(0, a.heroHitFlash - dt * 4.5);
      a.bossHitFlash = Math.max(0, a.bossHitFlash - dt * 4.5);

      if (p.victory) {
        a.bossDissolve = Math.min(1, a.bossDissolve + dt * 0.9);
      } else {
        a.bossDissolve = 0;
      }

      // Advance projectiles
      const nextProj: Projectile[] = [];
      for (const pr of a.projectiles) {
        pr.progress += dt * pr.speed;
        if (pr.progress >= 1) {
          const tx = pr.toX * width;
          const ty = pr.toY * height;
          if (pr.style === "boss_fire") {
            if (pr.blocked) {
              spawnBurst(a, tx, ty, 16, ["#22d3ee", "#a5f3fc", "#ffffff"], 150, 40);
              a.texts.push({
                x: tx,
                y: ty - 40,
                vy: -36,
                text: "BLOCKED!",
                color: "#67e8f9",
                life: 0,
                maxLife: 1.0,
                scale: 1.15,
              });
            } else {
              a.heroHitFlash = 1.0;
              a.shake = 7;
              spawnBurst(a, tx, ty, 18, ["#f43f5e", "#fb923c", "#fde047"], 170, 90);
              a.texts.push({
                x: tx,
                y: ty - 42,
                vy: -38,
                text: `-${pr.damage}`,
                color: "#fda4af",
                life: 0,
                maxLife: 1.05,
                scale: 1.15,
              });
            }
          } else {
            a.bossHitFlash = 1.0;
            a.shake = pr.isCrit ? 10 : 5;
            const colors =
              pr.style === "lightning"
                ? ["#fde047", "#ffffff", "#38bdf8"]
                : pr.style === "feynman"
                ? ["#c084fc", "#818cf8", "#fde68a"]
                : ["#818cf8", "#38bdf8", "#e0e7ff"];
            spawnBurst(a, tx, ty, pr.isCrit ? 26 : 16, colors, pr.isCrit ? 230 : 160, 110);
            a.texts.push({
              x: tx + (Math.random() - 0.5) * 24,
              y: ty - 46,
              vy: -44,
              text: pr.isCrit ? `-${pr.damage} CRIT!` : `-${pr.damage}`,
              color: pr.isCrit ? "#fde047" : "#a5b4fc",
              life: 0,
              maxLife: pr.isCrit ? 1.3 : 1.0,
              scale: pr.isCrit ? 1.35 : 1.05,
            });
          }
        } else {
          nextProj.push(pr);
        }
      }
      a.projectiles = nextProj;

      // Advance particles
      a.particles = a.particles.filter((pt) => {
        pt.life += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
        return pt.life < pt.maxLife;
      });

      // Advance floating texts
      a.texts = a.texts.filter((ft) => {
        ft.life += dt;
        ft.y += ft.vy * dt;
        return ft.life < ft.maxLife;
      });

      // Draw frame with shake
      ctx.save();
      if (a.shake > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * a.shake,
          (Math.random() - 0.5) * a.shake
        );
      }
      drawBackground(a, width, height);
      drawHero(a, width, height);
      drawBoss(a, width, height);

      // Draw projectiles
      for (const pr of a.projectiles) {
        const px = (pr.fromX + (pr.toX - pr.fromX) * pr.progress) * width;
        const py =
          (pr.fromY + (pr.toY - pr.fromY) * pr.progress) * height -
          Math.sin(pr.progress * Math.PI) * (pr.style === "feynman" ? 36 : 12);

        if (pr.style === "lightning") {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(pr.fromX * width, pr.fromY * height);
          const midX = (pr.fromX * width + px) * 0.5;
          const midY = (pr.fromY * height + py) * 0.5 + (Math.random() - 0.5) * 28;
          ctx.lineTo(midX, midY);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          const glow =
            pr.style === "boss_fire"
              ? "#f43f5e"
              : pr.style === "feynman"
              ? "#c084fc"
              : "#6366f1";
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, pr.style === "feynman" ? 13 : 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(px, py, pr.style === "feynman" ? 6 : 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw particles
      for (const pt of a.particles) {
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw floating texts
      for (const ft of a.texts) {
        const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
        ctx.globalAlpha = alpha;
        ctx.font = `800 ${Math.round(18 * ft.scale)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.strokeStyle = "rgba(15, 16, 36, 0.85)";
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const heroHpPct = Math.max(0, Math.min(100, (heroHp / Math.max(1, heroMaxHp)) * 100));
  const heroMpPct = Math.max(0, Math.min(100, (heroMp / Math.max(1, heroMaxMp)) * 100));
  const bossHpPct = Math.max(0, Math.min(100, (bossHp / Math.max(1, bossMaxHp)) * 100));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-900/40 bg-[#0f1024] shadow-lg">
      <canvas
        ref={canvasRef}
        className="block h-[260px] w-full sm:h-[310px]"
        aria-label={`Study Quest battle arena against ${bossName}`}
      />

      {/* Top HUD Overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-3 p-3.5 sm:p-4">
        {/* Hero HUD */}
        <div className="w-44 rounded-xl border border-white/15 bg-slate-950/65 p-2.5 backdrop-blur-sm sm:w-56">
          <div className="flex items-center justify-between text-[11px] font-bold text-white">
            <span>Scholar</span>
            <span className="font-mono text-emerald-300">
              {heroHp}/{heroMaxHp} HP
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-300"
              style={{ width: `${heroHpPct}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] font-semibold text-indigo-200">
            <span>Mana</span>
            <span className="font-mono">
              {heroMp}/{heroMaxMp} MP
            </span>
          </div>
          <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all duration-300"
              style={{ width: `${heroMpPct}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px]">
            {combo > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-2 py-0.5 font-bold text-amber-300 ring-1 ring-amber-400/40">
                <Flame className="h-2.5 w-2.5" />
                {combo}× Combo
              </span>
            )}
            {wardActive && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-cyan-500/20 px-2 py-0.5 font-bold text-cyan-200 ring-1 ring-cyan-400/40">
                <Shield className="h-2.5 w-2.5" />
                Ward
              </span>
            )}
            {surgeActive && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/20 px-2 py-0.5 font-bold text-orange-200 ring-1 ring-orange-400/40">
                <Zap className="h-2.5 w-2.5" />
                2× DPS
              </span>
            )}
          </div>
        </div>

        {/* Boss HUD */}
        <div className="w-48 rounded-xl border border-rose-400/25 bg-slate-950/65 p-2.5 backdrop-blur-sm sm:w-64">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-white">
            <span className="truncate">{bossName}</span>
            <span className="shrink-0 font-mono text-rose-300">
              {bossHp}/{bossMaxHp}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400 transition-all duration-300"
              style={{ width: `${bossHpPct}%` }}
            />
          </div>
        </div>
      </div>

      {paused && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px]">
          <div className="rounded-2xl border border-white/20 bg-slate-900/90 px-6 py-3 text-sm font-bold tracking-wide text-white shadow-xl">
            ⏸ SESSION PAUSED — RESUME TO KEEP ATTACKING
          </div>
        </div>
      )}
    </div>
  );
}
