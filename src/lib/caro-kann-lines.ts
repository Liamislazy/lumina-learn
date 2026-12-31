export type PieceCode =
  | "wK"
  | "wQ"
  | "wR"
  | "wB"
  | "wN"
  | "wP"
  | "bK"
  | "bQ"
  | "bR"
  | "bB"
  | "bN"
  | "bP";

export type BoardMap = Record<string, PieceCode>;

export interface ChessLineMove {
  from: string;
  to: string;
  san: string;
  side: "w" | "b";
  comment: string;
}

export interface ChessOpeningLine {
  id: string;
  title: string;
  subtitle: string;
  tag: "Core" | "Trap Defense" | "Dynamic" | "Anti-Caro";
  moves: ChessLineMove[];
}

export type CaroKannLine = ChessOpeningLine;

export const INITIAL_BOARD: BoardMap = {
  a8: "bR",
  b8: "bN",
  c8: "bB",
  d8: "bQ",
  e8: "bK",
  f8: "bB",
  g8: "bN",
  h8: "bR",
  a7: "bP",
  b7: "bP",
  c7: "bP",
  d7: "bP",
  e7: "bP",
  f7: "bP",
  g7: "bP",
  h7: "bP",
  a2: "wP",
  b2: "wP",
  c2: "wP",
  d2: "wP",
  e2: "wP",
  f2: "wP",
  g2: "wP",
  h2: "wP",
  a1: "wR",
  b1: "wN",
  c1: "wB",
  d1: "wQ",
  e1: "wK",
  f1: "wB",
  g1: "wN",
  h1: "wR",
};

export function applyLineMove(board: BoardMap, move: ChessLineMove): BoardMap {
  const next: BoardMap = { ...board };
  const piece = next[move.from];
  if (!piece) return next;

  delete next[move.from];
  next[move.to] = piece;

  // Handle castling rook shift
  if (piece === "wK" && move.from === "e1" && move.to === "g1" && next.h1 === "wR") {
    delete next.h1;
    next.f1 = "wR";
  } else if (piece === "wK" && move.from === "e1" && move.to === "c1" && next.a1 === "wR") {
    delete next.a1;
    next.d1 = "wR";
  } else if (piece === "bK" && move.from === "e8" && move.to === "g8" && next.h8 === "bR") {
    delete next.h8;
    next.f8 = "bR";
  } else if (piece === "bK" && move.from === "e8" && move.to === "c8" && next.a8 === "bR") {
    delete next.a8;
    next.d8 = "bR";
  }

  return next;
}

export function computeBoardAtPly(moves: ChessLineMove[], ply: number): BoardMap {
  let board = INITIAL_BOARD;
  const limit = Math.max(0, Math.min(ply, moves.length));
  for (let i = 0; i < limit; i++) {
    board = applyLineMove(board, moves[i]);
  }
  return board;
}

export const PIECE_GLYPHS: Record<PieceCode, string> = {
  wK: "♔",
  wQ: "♕",
  wR: "♖",
  wB: "♗",
  wN: "♘",
  wP: "♙",
  bK: "♚",
  bQ: "♛",
  bR: "♜",
  bB: "♝",
  bN: "♞",
  bP: "♟",
};

export const CARO_KANN_LINES: CaroKannLine[] = [
  {
    id: "classical-bf5",
    title: "Classical Main Line (4...Bf5)",
    subtitle: "1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6!",
    tag: "Core",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "White claims the center with the king's pawn." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Welcome to the Caro-Kann! Preparing ...d5 while keeping the c8 bishop free." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "White grabs full central control." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Direct central challenge—supported solidly by the c6 pawn." },
      { from: "b1", to: "c3", san: "Nc3", side: "w", comment: "Most principled classical move, defending e4." },
      { from: "d5", to: "e4", san: "dxe4", side: "b", comment: "Trade to pull White's knight into the open." },
      { from: "c3", to: "e4", san: "Nxe4", side: "w", comment: "White centralizes the knight." },
      { from: "c8", to: "f5", san: "Bf5", side: "b", comment: "Golden Rule! Develop the light-squared bishop with tempo against the knight." },
      { from: "e4", to: "g3", san: "Ng3", side: "w", comment: "Gains a tempo back by poking the bishop." },
      { from: "f5", to: "g6", san: "Bg6", side: "b", comment: "Safe retreat eyeing the gorgeous h7-b1 diagonal." },
      { from: "h2", to: "h4", san: "h4", side: "w", comment: "Threatens 7.h5 trapping the bishop on g6!" },
      { from: "h7", to: "h6", san: "h6!", side: "b", comment: "Essential reflex! Creates the h7 bunker so 7.h5 achieves nothing." },
      { from: "g1", to: "f3", san: "Nf3", side: "w", comment: "Standard development preparing Bd3 and Ne5." },
      { from: "b8", to: "d7", san: "Nd7", side: "b", comment: "Controls e5 smoothly before playing ...Ngf6 and ...e6." },
    ],
  },
  {
    id: "advance-short",
    title: "Advance: Short System (5...c5!)",
    subtitle: "1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5!",
    tag: "Core",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "White opens with e4." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Preparing the Caro-Kann d5 strike." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "White occupies the center." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Fighting for d5 immediately." },
      { from: "e4", to: "e5", san: "e5", side: "w", comment: "Advance Variation—most common online try against the Caro-Kann." },
      { from: "c8", to: "f5", san: "Bf5", side: "b", comment: "Golden Rule! Bishop gets OUTSIDE the pawn chain before ...e6." },
      { from: "g1", to: "f3", san: "Nf3", side: "w", comment: "Hallmark of Nigel Short's quiet positional system." },
      { from: "e7", to: "e6", san: "e6", side: "b", comment: "Now lock in the fortress with the bishop happily outside on f5." },
      { from: "f1", to: "e2", san: "Be2", side: "w", comment: "Prepares O-O cleanly." },
      { from: "c6", to: "c5", san: "c5!", side: "b", comment: "Key pawn break! Attacks the d4 base of White's pawn chain." },
      { from: "c1", to: "e3", san: "Be3", side: "w", comment: "Reinforces d4." },
      { from: "c5", to: "d4", san: "cxd4", side: "b", comment: "Opens the c-file for ...Rc8 later." },
      { from: "f3", to: "d4", san: "Nxd4", side: "w", comment: "Recaptures and eyes the f5 bishop." },
      { from: "g8", to: "e7", san: "Ne7!", side: "b", comment: "Flexible master move—covers f5 and plans ...Nbc6 attacking e5." },
    ],
  },
  {
    id: "advance-tal",
    title: "Advance: Tal Variation (4...h5!)",
    subtitle: "1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 h5!",
    tag: "Trap Defense",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "Standard 1.e4." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Caro-Kann Defense." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "Center control." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Challenge e4." },
      { from: "e4", to: "e5", san: "e5", side: "w", comment: "Advance Variation." },
      { from: "c8", to: "f5", san: "Bf5", side: "b", comment: "Free the bishop before ...e6." },
      { from: "h2", to: "h4", san: "h4", side: "w", comment: "Tal Variation! Sets the vicious 5.g4 bishop trap." },
      { from: "h7", to: "h5", san: "h5!", side: "b", comment: "Stops g4 cold! If 4...e6?? then 5.g4 Bg6 6.h5 Be4 7.f3 traps the bishop." },
      { from: "c2", to: "c4", san: "c4", side: "w", comment: "White tries to break open the center." },
      { from: "e7", to: "e6", san: "e6", side: "b", comment: "Solid fortress with the f5 bishop safe and proud." },
      { from: "b1", to: "c3", san: "Nc3", side: "w", comment: "Adds pressure on d5." },
      { from: "b8", to: "d7", san: "Nd7", side: "b", comment: "Flexible development preparing ...Ne7 or ...c5." },
    ],
  },
  {
    id: "karpov-safe",
    title: "Karpov (4...Nd7) — Dodge Nd6#",
    subtitle: "1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Ng5 Ngf6",
    tag: "Trap Defense",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "White opens e4." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Caro-Kann Defense." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "White builds center." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Immediate central strike." },
      { from: "b1", to: "c3", san: "Nc3", side: "w", comment: "Classical defense of e4." },
      { from: "d5", to: "e4", san: "dxe4", side: "b", comment: "Trade to simplify." },
      { from: "c3", to: "e4", san: "Nxe4", side: "w", comment: "Centralized knight." },
      { from: "b8", to: "d7", san: "Nd7", side: "b", comment: "Karpov Variation! Note: if White plays 5.Qe2, NEVER play 5...Ngf6?? (6.Nd6#)." },
      { from: "e4", to: "g5", san: "Ng5", side: "w", comment: "Aggressive leap eyeing f7 and e6." },
      { from: "g8", to: "f6", san: "Ngf6", side: "b", comment: "Safe here because White's queen is on d1, not e2! Covers e4 and h7." },
      { from: "f1", to: "d3", san: "Bd3", side: "w", comment: "Points at h7." },
      { from: "e7", to: "e6", san: "e6", side: "b", comment: "Rock-solid fortress preparing ...Bd6, ...h6, and ...c5!" },
    ],
  },
  {
    id: "tartakower",
    title: "Tartakower (4...Nf6 5.Nxf6+ exf6)",
    subtitle: "Accept doubled f-pawns for rapid piece play & open e-file",
    tag: "Dynamic",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "White plays e4." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Caro-Kann Defense." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "Central expansion." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Central strike." },
      { from: "b1", to: "c3", san: "Nc3", side: "w", comment: "Classical move." },
      { from: "d5", to: "e4", san: "dxe4", side: "b", comment: "Trade pawns." },
      { from: "c3", to: "e4", san: "Nxe4", side: "w", comment: "Knight lands on e4." },
      { from: "g8", to: "f6", san: "Nf6", side: "b", comment: "Immediate challenge to the knight!" },
      { from: "e4", to: "f6", san: "Nxf6+", side: "w", comment: "White doubles Black's f-pawns with check." },
      { from: "e7", to: "f6", san: "exf6!", side: "b", comment: "Dynamic recapture! Opens the e-file and unleashes BOTH bishops fast." },
      { from: "c2", to: "c3", san: "c3", side: "w", comment: "Solid central support." },
      { from: "f8", to: "d6", san: "Bd6", side: "b", comment: "Active diagonal eyeing kingside squares." },
      { from: "f1", to: "d3", san: "Bd3", side: "w", comment: "Mirroring bishop development." },
      { from: "e8", to: "g8", san: "O-O", side: "b", comment: "King safe by move 7! Next comes ...Re8 seizing the open e-file." },
    ],
  },
  {
    id: "exchange-carlsbad",
    title: "Exchange Variation (3.exd5 cxd5)",
    subtitle: "Carlsbad structure — prepare the Minority Attack (...b5-b4)",
    tag: "Core",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "King's pawn opening." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Caro-Kann Defense." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "Claiming center." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Contesting center." },
      { from: "e4", to: "d5", san: "exd5", side: "w", comment: "Exchange Variation—gives a Carlsbad pawn structure." },
      { from: "c6", to: "d5", san: "cxd5", side: "b", comment: "Symmetrical central control while leaving c8 bishop wide open." },
      { from: "f1", to: "d3", san: "Bd3", side: "w", comment: "Most active diagonal for White." },
      { from: "b8", to: "c6", san: "Nc6!", side: "b", comment: "Hits d4 immediately, forcing White's c3 reply." },
      { from: "c2", to: "c3", san: "c3", side: "w", comment: "Defends d4 solidly." },
      { from: "g8", to: "f6", san: "Nf6", side: "b", comment: "Textbook piece development." },
      { from: "c1", to: "f4", san: "Bf4", side: "w", comment: "Develops actively outside the chain." },
      { from: "c8", to: "g4", san: "Bg4!", side: "b", comment: "Golden Rule! Active pin before ...e6 and Minority Attack (...b5-b4)." },
    ],
  },
  {
    id: "panov-iqp",
    title: "Panov-Botvinnik vs IQP (4.c4)",
    subtitle: "Pin c3, blockade d5 with a knight, and trade toward the endgame",
    tag: "Anti-Caro",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "Standard e4." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Caro-Kann Defense." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "Center pawn." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Strike e4." },
      { from: "e4", to: "d5", san: "exd5", side: "w", comment: "Exchange opening." },
      { from: "c6", to: "d5", san: "cxd5", side: "b", comment: "Recapture with c-pawn." },
      { from: "c2", to: "c4", san: "c4!", side: "w", comment: "Panov-Botvinnik Attack! Plays dynamically with an IQP on d4." },
      { from: "g8", to: "f6", san: "Nf6", side: "b", comment: "Immediately fights for the d5 blockade square!" },
      { from: "b1", to: "c3", san: "Nc3", side: "w", comment: "Pressuring d5." },
      { from: "e7", to: "e6", san: "e6", side: "b", comment: "Rock-solid guard over d5." },
      { from: "g1", to: "f3", san: "Nf3", side: "w", comment: "Smooth development." },
      { from: "f8", to: "b4", san: "Bb4!", side: "b", comment: "Pins the c3 knight fighting for d5 and prepares rapid castling." },
    ],
  },
  {
    id: "fantasy-counter",
    title: "Fantasy Counterstrike (3.f3 e5!)",
    subtitle: "Blow open White's weakened e1-h4 diagonal after 3.f3",
    tag: "Anti-Caro",
    moves: [
      { from: "e2", to: "e4", san: "e4", side: "w", comment: "Opening move." },
      { from: "c7", to: "c6", san: "c6", side: "b", comment: "Caro-Kann Defense." },
      { from: "d2", to: "d4", san: "d4", side: "w", comment: "Center control." },
      { from: "d7", to: "d5", san: "d5", side: "b", comment: "Strike e4." },
      { from: "f2", to: "f3", san: "f3", side: "w", comment: "Fantasy Variation—tries to keep pawns on d4+e4 but weakens the king!" },
      { from: "d5", to: "e4", san: "dxe4", side: "b", comment: "Force White's f-file wide open." },
      { from: "f3", to: "e4", san: "fxe4", side: "w", comment: "Looks scary, but e1-h4 is wide open." },
      { from: "e7", to: "e5!", san: "e5!", side: "b", comment: "Crushing counterstrike! If 5.dxe5?? Qh4+! wrecks White's position." },
      { from: "g1", to: "f3", san: "Nf3", side: "w", comment: "Smartly avoids 5.dxe5?? Qh4+." },
      { from: "e5", to: "d4", san: "exd4", side: "b", comment: "Removes White's central anchor cleanly." },
      { from: "f1", to: "c4", san: "Bc4", side: "w", comment: "Aiming at f7." },
      { from: "g8", to: "f6", san: "Nf6", side: "b", comment: "Hits e4 and prepares safe castling with great counterplay." },
    ],
  },
];
