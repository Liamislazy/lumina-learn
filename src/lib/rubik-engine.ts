export type FaceKey = "U" | "R" | "F" | "D" | "L" | "B";
export type FaceColor = "Y" | "R" | "G" | "W" | "O" | "B";

export type CubeState = Record<FaceKey, FaceColor[]>;

export const COLOR_HEX: Record<FaceColor, string> = {
  Y: "#FACC15", // Yellow (Up)
  W: "#FFFFFF", // White (Down)
  G: "#16A34A", // Green (Front)
  R: "#DC2626", // Red (Right)
  B: "#2563EB", // Blue (Back)
  O: "#EA580C", // Orange (Left)
};

export const COLOR_NAME: Record<FaceColor, string> = {
  Y: "Yellow",
  W: "White",
  G: "Green",
  R: "Red",
  B: "Blue",
  O: "Orange",
};

export function createSolvedCube(): CubeState {
  return {
    U: Array<FaceColor>(9).fill("Y"),
    D: Array<FaceColor>(9).fill("W"),
    F: Array<FaceColor>(9).fill("G"),
    R: Array<FaceColor>(9).fill("R"),
    B: Array<FaceColor>(9).fill("B"),
    L: Array<FaceColor>(9).fill("O"),
  };
}

export function cloneCube(c: CubeState): CubeState {
  return {
    U: [...c.U],
    R: [...c.R],
    F: [...c.F],
    D: [...c.D],
    L: [...c.L],
    B: [...c.B],
  };
}

export function isSolved(c: CubeState): boolean {
  const faces: FaceKey[] = ["U", "R", "F", "D", "L", "B"];
  return faces.every((f) => {
    const arr = c[f];
    const center = arr[4];
    return arr.every((s) => s === center);
  });
}

function rotateFaceCW(face: FaceColor[]): FaceColor[] {
  return [
    face[6],
    face[3],
    face[0],
    face[7],
    face[4],
    face[1],
    face[8],
    face[5],
    face[2],
  ];
}

function applyBaseCW(cube: CubeState, base: string): CubeState {
  const s = cloneCube(cube);
  const c = cube;

  switch (base) {
    case "U":
      s.U = rotateFaceCW(c.U);
      [s.F[0], s.F[1], s.F[2]] = [c.R[0], c.R[1], c.R[2]];
      [s.L[0], s.L[1], s.L[2]] = [c.F[0], c.F[1], c.F[2]];
      [s.B[0], s.B[1], s.B[2]] = [c.L[0], c.L[1], c.L[2]];
      [s.R[0], s.R[1], s.R[2]] = [c.B[0], c.B[1], c.B[2]];
      return s;

    case "D":
      s.D = rotateFaceCW(c.D);
      [s.F[6], s.F[7], s.F[8]] = [c.L[6], c.L[7], c.L[8]];
      [s.R[6], s.R[7], s.R[8]] = [c.F[6], c.F[7], c.F[8]];
      [s.B[6], s.B[7], s.B[8]] = [c.R[6], c.R[7], c.R[8]];
      [s.L[6], s.L[7], s.L[8]] = [c.B[6], c.B[7], c.B[8]];
      return s;

    case "R":
      s.R = rotateFaceCW(c.R);
      [s.U[2], s.U[5], s.U[8]] = [c.F[2], c.F[5], c.F[8]];
      [s.B[6], s.B[3], s.B[0]] = [c.U[2], c.U[5], c.U[8]];
      [s.D[2], s.D[5], s.D[8]] = [c.B[6], c.B[3], c.B[0]];
      [s.F[2], s.F[5], s.F[8]] = [c.D[2], c.D[5], c.D[8]];
      return s;

    case "L":
      s.L = rotateFaceCW(c.L);
      [s.F[0], s.F[3], s.F[6]] = [c.U[0], c.U[3], c.U[6]];
      [s.D[0], s.D[3], s.D[6]] = [c.F[0], c.F[3], c.F[6]];
      [s.B[8], s.B[5], s.B[2]] = [c.D[0], c.D[3], c.D[6]];
      [s.U[0], s.U[3], s.U[6]] = [c.B[8], c.B[5], c.B[2]];
      return s;

    case "F":
      s.F = rotateFaceCW(c.F);
      [s.R[0], s.R[3], s.R[6]] = [c.U[6], c.U[7], c.U[8]];
      [s.D[2], s.D[1], s.D[0]] = [c.R[0], c.R[3], c.R[6]];
      [s.L[8], s.L[5], s.L[2]] = [c.D[2], c.D[1], c.D[0]];
      [s.U[6], s.U[7], s.U[8]] = [c.L[8], c.L[5], c.L[2]];
      return s;

    case "B":
      s.B = rotateFaceCW(c.B);
      [s.L[6], s.L[3], s.L[0]] = [c.U[0], c.U[1], c.U[2]];
      [s.D[8], s.D[7], s.D[6]] = [c.L[6], c.L[3], c.L[0]];
      [s.R[2], s.R[5], s.R[8]] = [c.D[8], c.D[7], c.D[6]];
      [s.U[0], s.U[1], s.U[2]] = [c.R[2], c.R[5], c.R[8]];
      return s;

    case "M":
      // Follows L direction
      [s.F[1], s.F[4], s.F[7]] = [c.U[1], c.U[4], c.U[7]];
      [s.D[1], s.D[4], s.D[7]] = [c.F[1], c.F[4], c.F[7]];
      [s.B[7], s.B[4], s.B[1]] = [c.D[1], c.D[4], c.D[7]];
      [s.U[1], s.U[4], s.U[7]] = [c.B[7], c.B[4], c.B[1]];
      return s;

    case "S":
      // Follows F direction
      [s.R[1], s.R[4], s.R[7]] = [c.U[3], c.U[4], c.U[5]];
      [s.D[5], s.D[4], s.D[3]] = [c.R[1], c.R[4], c.R[7]];
      [s.L[7], s.L[4], s.L[1]] = [c.D[5], c.D[4], c.D[3]];
      [s.U[3], s.U[4], s.U[5]] = [c.L[7], c.L[4], c.L[1]];
      return s;

    case "E":
      // Follows D direction
      [s.F[3], s.F[4], s.F[5]] = [c.L[3], c.L[4], c.L[5]];
      [s.R[3], s.R[4], s.R[5]] = [c.F[3], c.F[4], c.F[5]];
      [s.B[3], s.B[4], s.B[5]] = [c.R[3], c.R[4], c.R[5]];
      [s.L[3], s.L[4], s.L[5]] = [c.B[3], c.B[4], c.B[5]];
      return s;

    case "r":
      return applyBaseCW(
        applyBaseCW(applyBaseCW(applyBaseCW(c, "R"), "M"), "M"),
        "M"
      );

    case "f":
      return applyBaseCW(applyBaseCW(c, "F"), "S");

    case "u":
      return applyBaseCW(
        applyBaseCW(applyBaseCW(applyBaseCW(c, "U"), "E"), "E"),
        "E"
      );

    case "l":
      return applyBaseCW(applyBaseCW(c, "L"), "M");

    default:
      return s;
  }
}

export function parseMoves(alg: string): string[] {
  return alg
    .replace(/[()]/g, " ")
    .split(/\s+/)
    .map((m) => m.trim())
    .filter(Boolean);
}

export function applyMove(cube: CubeState, move: string): CubeState {
  const token = move.trim();
  if (!token) return cube;
  const base = token[0];
  const mod = token.slice(1);
  const turns = mod === "2" ? 2 : mod === "'" ? 3 : 1;
  let next = cube;
  for (let i = 0; i < turns; i++) {
    next = applyBaseCW(next, base);
  }
  return next;
}

export function applyAlg(cube: CubeState, alg: string): CubeState {
  let next = cube;
  for (const m of parseMoves(alg)) {
    next = applyMove(next, m);
  }
  return next;
}

export function invertMove(move: string): string {
  const token = move.trim();
  if (!token) return token;
  const base = token[0];
  const mod = token.slice(1);
  if (mod === "2") return token;
  if (mod === "'") return base;
  return `${base}'`;
}

export function invertAlg(alg: string): string {
  return parseMoves(alg).reverse().map(invertMove).join(" ");
}

const SCRAMBLE_FACES = ["U", "D", "R", "L", "F", "B"] as const;
const SCRAMBLE_MODS = ["", "'", "2"] as const;
const OPPOSITE_AXIS: Record<string, string> = {
  U: "UD",
  D: "UD",
  R: "RL",
  L: "RL",
  F: "FB",
  B: "FB",
};

export function generateScramble(length = 20, seed?: number): string {
  let s = seed !== undefined ? seed : Math.floor(Math.random() * 1e9) + 1;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const out: string[] = [];
  let prevFace = "";
  let prevAxis = "";

  for (let i = 0; i < length; i++) {
    let face = "";
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate =
        SCRAMBLE_FACES[Math.floor(rand() * SCRAMBLE_FACES.length)];
      if (candidate === prevFace) continue;
      if (
        out.length >= 2 &&
        OPPOSITE_AXIS[candidate] === prevAxis &&
        OPPOSITE_AXIS[out[out.length - 2][0]] === prevAxis
      ) {
        continue;
      }
      face = candidate;
      break;
    }
    if (!face) face = "R";
    const mod = SCRAMBLE_MODS[Math.floor(rand() * SCRAMBLE_MODS.length)];
    out.push(`${face}${mod}`);
    prevFace = face;
    prevAxis = OPPOSITE_AXIS[face];
  }

  return out.join(" ");
}

export type RubikAlgGroup = "Trigger" | "2-Look OLL" | "2-Look PLL";

export interface RubikAlgorithm {
  id: string;
  name: string;
  group: RubikAlgGroup;
  alg: string;
  recognition: string;
  fingertrick: string;
  targetSec: string;
}

export const RUBIK_ALGORITHMS: RubikAlgorithm[] = [
  // --- TRIGGERS (3) ---
  {
    id: "trig-sexy",
    name: "Sexy Move",
    group: "Trigger",
    alg: "R U R' U'",
    recognition: "The #1 speedcubing building block—repeat 6 times to return to solved.",
    fingertrick: "Right wrist up (R), right index push (U), right wrist down (R'), left index flick (U').",
    targetSec: "< 0.6s",
  },
  {
    id: "trig-inv-sexy",
    name: "Inverse Sexy",
    group: "Trigger",
    alg: "U R U' R'",
    recognition: "Essential F2L insert for placing a ready pair into the front-right slot.",
    fingertrick: "Right index flick (U) then smooth wrist R, left index U', wrist R'.",
    targetSec: "< 0.7s",
  },
  {
    id: "trig-sledge",
    name: "Sledgehammer",
    group: "Trigger",
    alg: "R' F R F'",
    recognition: "F2L alternative insert that flips top-layer yellow edges into a cross!",
    fingertrick: "Right wrist down (R'), right index push F, right wrist up (R), thumb up F'.",
    targetSec: "< 0.8s",
  },

  // --- 2-LOOK OLL (6) ---
  {
    id: "oll-line",
    name: "OLL Cross: Line",
    group: "2-Look OLL",
    alg: "F R U R' U' F'",
    recognition: "Hold the horizontal yellow line left-to-right across the top center.",
    fingertrick: "Start F with right index, burst one Sexy Move, undo F' with right thumb.",
    targetSec: "< 1.3s",
  },
  {
    id: "oll-l-shape",
    name: "OLL Cross: L-Shape",
    group: "2-Look OLL",
    alg: "f R U R' U' f'",
    recognition: "Hold the yellow L-shape pointing at 9 o'clock and 12 o'clock (or front-right 2×2 wide turn).",
    fingertrick: "Wide f turn grabs Front + middle S slice together, then Sexy Move, then f'!",
    targetSec: "< 1.4s",
  },
  {
    id: "oll-sune",
    name: "OLL Corner: Sune",
    group: "2-Look OLL",
    alg: "R U R' U R U2 R'",
    recognition: "Yellow fish shape pointing down-left; front-right yellow sticker faces right/front.",
    fingertrick: "Smooth regripless right-hand flow! Double-flick U2 with index + middle.",
    targetSec: "< 1.2s",
  },
  {
    id: "oll-antisune",
    name: "OLL Corner: Antisune",
    group: "2-Look OLL",
    alg: "R U2 R' U' R U' R'",
    recognition: "Mirror fish pointing top-right; yellow sticker on front-right faces straight at you.",
    fingertrick: "Exact reverse of Sune—practice both back-to-back for instant recall.",
    targetSec: "< 1.3s",
  },
  {
    id: "oll-h",
    name: "OLL Corner: H (Double Sune)",
    group: "2-Look OLL",
    alg: "R U R' U R U' R' U R U2 R'",
    recognition: "Yellow cross with 2 headlights on front AND 2 headlights on back.",
    fingertrick: "Literally two connected Sunes with zero regrips!",
    targetSec: "< 2.0s",
  },
  {
    id: "oll-pi",
    name: "OLL Corner: Pi",
    group: "2-Look OLL",
    alg: "R U2 R2 U' R2 U' R2 U2 R",
    recognition: "Yellow cross with 2 headlights on the left and 2 stickers facing opposite sides on right.",
    fingertrick: "Keep your left thumb anchored on F; double-flick every U2 smoothly.",
    targetSec: "< 2.1s",
  },

  // --- 2-LOOK PLL (6) ---
  {
    id: "pll-t",
    name: "PLL Corners: T-Perm",
    group: "2-Look PLL",
    alg: "R U R' U' R' F R2 U' R' U' R U R' F'",
    recognition: "Adjacent headlights on the LEFT—swaps the two RIGHT corners.",
    fingertrick: "Think: Sexy Move -> R' F -> R2 U' R' U' -> R U R' F'!",
    targetSec: "< 2.4s",
  },
  {
    id: "pll-y",
    name: "PLL Corners: Y-Perm",
    group: "2-Look PLL",
    alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    recognition: "NO headlights on any side—swaps two DIAGONAL corners.",
    fingertrick: "Two halves: first half ends with F', second half is Sexy Move + Sledgehammer!",
    targetSec: "< 3.0s",
  },
  {
    id: "pll-ua",
    name: "PLL Edges: Ua-Perm (CCW)",
    group: "2-Look PLL",
    alg: "R U' R U R U R U' R' U' R2",
    recognition: "Solved bar in the BACK; front edge cycles counter-clockwise (right→front→left).",
    fingertrick: "All R & U moves—keep right wrist loose and finish with R2!",
    targetSec: "< 1.8s",
  },
  {
    id: "pll-ub",
    name: "PLL Edges: Ub-Perm (CW)",
    group: "2-Look PLL",
    alg: "R2 U R U R' U' R' U' R' U R'",
    recognition: "Solved bar in the BACK; edges cycle clockwise (left→front→right).",
    fingertrick: "Exact inverse of Ua-Perm—easy to learn as a pair.",
    targetSec: "< 1.8s",
  },
  {
    id: "pll-h",
    name: "PLL Edges: H-Perm",
    group: "2-Look PLL",
    alg: "M2 U M2 U2 M2 U M2",
    recognition: "Opposite checkerboard edges on all 4 sides—swaps F↔B and L↔R.",
    fingertrick: "Flick M2 using left ring + middle fingers while right index hits U/U2!",
    targetSec: "< 1.5s",
  },
  {
    id: "pll-z",
    name: "PLL Edges: Z-Perm",
    group: "2-Look PLL",
    alg: "M' U M2 U M2 U M' U2 M2",
    recognition: "Adjacent edge swaps (F↔R and B↔L).",
    fingertrick: "Same rhythm as H-Perm—push M' with ring finger pushing up from back-bottom.",
    targetSec: "< 2.0s",
  },
];
