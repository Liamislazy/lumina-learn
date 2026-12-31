import type { EdgeRelation, KnowledgeCategory } from "@/types/learning";

export const CARO_KANN_TOPIC_TITLE =
  "Chess: Caro-Kann Defense Mastery (1.e4 c6)";

export interface CaroKannLessonSeed {
  title: string;
  objective: string;
  estimatedMinutes: number;
  content_markdown: string;
  key_concepts: Array<{ term: string; explanation: string }>;
  check_questions: Array<{
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  }>;
}

export interface CaroKannModuleSeed {
  title: string;
  description: string;
  lessons: CaroKannLessonSeed[];
}

export interface CaroKannNeuronSeed {
  label: string;
  summary: string;
  category: KnowledgeCategory;
  lessonTitle: string;
}

export interface CaroKannSynapseSeed {
  sourceLabel: string;
  targetLabel: string;
  relation: EdgeRelation;
  strength: number;
  bridgeExplanation: string;
}

export const CARO_KANN_MODULES: CaroKannModuleSeed[] = [
  {
    title: "Foundations & Strategic DNA (1.e4 c6 2.d4 d5)",
    description:
      "Understand why Grandmasters trust the Caro-Kann as one of the safest yet sharpest counterpunches against 1.e4.",
    lessons: [
      {
        title: "Why Play the Caro-Kann? The Solid Counterpunch",
        objective:
          "Explain the core goal of 1...c6 and how the Caro-Kann differs from the French Defense and Sicilian Defense.",
        estimatedMinutes: 10,
        content_markdown: `Against **1.e4**, most beginners face an uncomfortable choice: mirror White symmetrically (\`1...e5\`) and memorize mountains of gambits, or play the sharp Sicilian (\`1...c5\`) and dodge ferocious attacks. The **Caro-Kann Defense** (\`1.e4 c6 2.d4 d5\`) offers a third path: **bulletproof structure with real winning chances.**

### What \`1...c6\` Actually Does
On move 1, Black prepares **\`2...d5\`**—striking directly at White's central e4 pawn while backing up the d5 square with a pawn. If White trades (\`3.exd5 cxd5\`), Black recaptures with the **c-pawn**, keeping the central e-pawn untouched and the **c8 light-squared bishop free to develop outside the pawn chain.**

| Opening | Setup | Light-Squared Bishop (c8) | Character |
| :--- | :--- | :--- | :--- |
| **Caro-Kann** | \`1.e4 c6 2.d4 d5\` | **Free** (\`...Bf5\` or \`...Bg4\`) | Rock-solid, endgame-friendly |
| **French** | \`1.e4 e6 2.d4 d5\` | **Trapped** behind e6 | Cramped, sharp counterattacks |
| **Scandinavian** | \`1.e4 d5 2.exd5 Qxd5\` | Free, but Queen loses tempo | Fast, slightly loose |

### The Hidden Endgame Edge
Because Black avoids reckless pawn weaknesses, many Caro-Kann games transition into **favorable endgames** where White's extra space turns into overextended targets. Anatoly Karpov, Viswanathan Anand, Magnus Carlsen, and Alireza Firouzja have all weaponized it at the highest level.

> **Common Pitfall:** Playing \`1...c6\` passively and forgetting to strike with \`2...d5\`. The whole purpose of \`1...c6\` is to challenge White's center immediately on move 2!

**Try This:** Open the **Interactive Chessboard & Drills** tab, pick *Classical Main Line*, and step through the first 4 moves to watch how smoothly Black stays anchored on \`d5\`.`,
        key_concepts: [
          {
            term: "c6-d5 Pawn Chain",
            explanation:
              "Supporting the d5 strike with the c-pawn instead of the e-pawn keeps the c8 bishop unlocked.",
          },
          {
            term: "Structural Integrity",
            explanation:
              "Black avoids early tactical holes, giving a resilient position that thrives in middlegames and endgames.",
          },
          {
            term: "Endgame Transition",
            explanation:
              "Caro-Kann positions often trade down into healthier pawn majorities for Black when White overextends.",
          },
        ],
        check_questions: [
          {
            question: "What is the primary purpose of playing 1...c6 on move 1?",
            options: [
              "To prepare ...b5 and fianchetto the bishop on b7",
              "To support the central strike 2...d5 without blocking the c8 bishop",
              "To immediately trap White's queen on d1",
              "To avoid ever moving the d-pawn",
            ],
            correctIndex: 1,
            explanation:
              "Backing up ...d5 with the c-pawn leaves the c8-h3 diagonal open for Black's light-squared bishop.",
          },
          {
            question: "Compared to the French Defense (1...e6), what major problem does the Caro-Kann solve?",
            options: [
              "It prevents White from ever playing d4",
              "It frees the c8 light-squared bishop outside the pawn chain",
              "It wins a pawn by force on move 3",
              "It keeps Black's king in the center forever",
            ],
            correctIndex: 1,
            explanation:
              "In the French, e6 traps the c8 bishop. In the Caro-Kann, Black gets it to f5 or g4 BEFORE playing ...e6.",
          },
          {
            question: "If White plays 2.d4, what is Black's hallmark follow-up?",
            options: ["2...Nf6", "2...c5", "2...d5", "2...e6"],
            correctIndex: 2,
            explanation:
              "2...d5 immediately challenges White's e4 pawn, fulfilling the plan started by 1...c6.",
          },
        ],
      },
      {
        title: "The Golden Rule: Freeing the Light-Squared Bishop (...Bf5)",
        objective:
          "Apply the exact move-order rule: develop ...Bf5 (or ...Bg4) before locking it in with ...e6.",
        estimatedMinutes: 11,
        content_markdown: `If you remember **only one rule** in the entire Caro-Kann Defense, make it this:

> **The Golden Rule:** Develop your **light-squared bishop** (\`...Bf5\` or \`...Bg4\`) **BEFORE** you play \`...e6\`.

### Why Order Matters
After \`1.e4 c6 2.d4 d5 3.e5\`, Black's e-pawn hasn't moved yet. That gives the **c8 bishop** an express highway straight to **\`f5\`**:

1. **\`3...Bf5\`** develops actively outside the chain.
2. **\`4...e6\`** THEN builds the fortress \`e6-d5\`—with the bishop happily *outside* it!

Look at what happens if you flip those two moves (\`3...e6?\` first): your bishop slams into your own e6 pawn, turning into the notorious **"Bad French Bishop"** stuck staring at pawns for 30 moves.

### When You Should NOT Blindly Play \`...Bf5\`
- **Against \`3.Nc3 dxe4 4.Nxe4\`:** \`4...Bf5\` works cleanly because after \`5.Ng3 Bg6\`, your bishop tucks safely onto the h7-b1 diagonal.
- **Against \`3.e5 Bf5 4.h4!\` (Tal Variation):** White threatens \`5.g4\` to trap your bishop! You **must** create an escape square with **\`4...h5\`** (or \`4...h6\`).

### Bishop Retreat Checklist
Whenever your bishop sits on \`f5\`, keep an eye on \`g6\` and \`h7\`:
- Ask on **every move**: *"If White plays \`g4\` or \`h5\`, where does my bishop escape?"*
- Giving it a pawn shelter with \`...h6\` or \`...h5\` guarantees it stays safe and active.

> **Common Pitfall:** Playing \`3...e6?\` automatically out of habit after \`3.e5\`. Pause—your entire opening reward depends on playing \`3...Bf5!\` (or \`3...c5!\`) first.

**Try This:** Visualize \`1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6\`. Notice how Black's pawns sit on **light squares** (\`d5, e6\`) while the **bad** light-squared bishop is already outside on \`f5\`!`,
        key_concepts: [
          {
            term: "Bishop Outside the Chain",
            explanation:
              "Putting the c8 bishop on f5 or g4 before ...e6 avoids creating a passive, trapped piece.",
          },
          {
            term: "The h6/h5 Luft",
            explanation:
              "Pushing the h-pawn creates an escape square on h7 (or prevents g4) so White cannot trap the f5 bishop.",
          },
          {
            term: "Bad Bishop Principle",
            explanation:
              "A bishop locked on the same color squares as its own central pawns loses mobility and scope.",
          },
        ],
        check_questions: [
          {
            question: "After 1.e4 c6 2.d4 d5 3.e5, which move follows the Golden Rule?",
            options: ["3...e6", "3...Bf5", "3...Nh6", "3...b6"],
            correctIndex: 1,
            explanation:
              "3...Bf5 develops the light-squared bishop outside the chain before closing the diagonal with ...e6.",
          },
          {
            question: "Why should Black often play ...h6 or ...h5 when the bishop is on f5/g6?",
            options: [
              "To prepare an instant kingside checkmate on move 6",
              "To give the bishop an escape square against g4/h5 attacks",
              "To weaken the g6 square deliberately",
              "To stop White from castling queenside",
            ],
            correctIndex: 1,
            explanation:
              "Giving the bishop luft stops White from trapping it with g4 and h5 pawn pushes.",
          },
          {
            question: "Which move sequence accidentally turns the Caro-Kann into a passive French Defense?",
            options: [
              "3.e5 Bf5 4.Nf3 e6",
              "3.Nc3 dxe4 4.Nxe4 Bf5",
              "3.e5 e6 before developing the c8 bishop",
              "3.exd5 cxd5 4.Bd3 Nc6",
            ],
            correctIndex: 2,
            explanation:
              "Playing ...e6 before moving the c8 bishop traps it behind Black's own pawn.",
          },
        ],
      },
      {
        title: "Core Pawn Breaks: ...c5 and ...e5",
        objective:
          "Identify when to strike White's center with ...c5 (most common) versus ...e5.",
        estimatedMinutes: 11,
        content_markdown: `Opening solidity means nothing without a **counterpunch**. In chess, a **pawn break** is the lever you pull to open lines and undermine White's center. In the Caro-Kann, two breaks win games: **\`...c5\`** and **\`...e5\`**.

### 1. The Workhorse Break: \`...c5\`
Whenever White locks the center with **\`e5\`** (Advance Variation), White's **d4 pawn** becomes the base of the pawn chain. Attacking the *base* collapses the whole chain!
- Example: \`1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5!\`
- Even though Black moves the c-pawn twice (\`c7-c6-c5\`), White's \`e5\` push already gave Black the extra time needed.
- Once White takes \`dxc5\` or lets Black play \`...cxd4\`, Black's knight leaps to \`c6\`, pressure piles onto \`d4\` and \`e5\`, and the **c-file opens** for Black's rook!

### 2. The Classical / Anti-Setup Break: \`...e5\`
When White leaves the \`e4\` square undefended or overcommits early (like the Fantasy \`3.f3\`), striking with **\`...e5!\`** blows open the center against White's uncastled king:
- Example: \`1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5!\` — threatening \`...Qh4+\`!

| Pawn Break | Target | Best Used Against |
| :--- | :--- | :--- |
| **\`...c5\`** | White's **d4** base | Advance (\`3.e5\`), Short System, Panov |
| **\`...e5\`** | White's **d4/e4** center | Fantasy (\`3.f3\`), passive Exchange |

> **Common Pitfall:** Playing **\`...c5\`** before developing pieces *or* forgetting to support \`...c5\` when White can grab space uncontested. In the Advance, timing \`...c5\` right after \`...Bf5\` and \`...e6\` hits White like clockwork!

**Try This:** In the **Interactive Chessboard & Drills** tab, open *Advance: Short System* and notice how \`5...c5!\` immediately puts White's \`d4\` pawn on the defensive.`,
        key_concepts: [
          {
            term: "Attacking the Base (...c5)",
            explanation:
              "Undermining d4 weakens the e5 tip pawn, cracking open White's center and activating Black's c-file.",
          },
          {
            term: "Central Counterstrike (...e5)",
            explanation:
              "Punishes overextended or premature setups like 3.f3 by opening diagonals straight at White's king.",
          },
          {
            term: "Pawn Break Timing",
            explanation:
              "A break works best once your pieces (like ...Bf5 and ...Nc6) are ready to pour through the opened lines.",
          },
        ],
        check_questions: [
          {
            question: "In the Advance Variation (3.e5), which pawn break directly attacks the base of White's chain?",
            options: ["...a5", "...c5", "...h5", "...g5"],
            correctIndex: 1,
            explanation:
              "d4 supports e5, so ...c5 directly undermines the base of White's pawn chain.",
          },
          {
            question: "Even though ...c5 moves the c-pawn twice (c7-c6-c5), why is it totally fine against 3.e5?",
            options: [
              "Because White also spent a tempo advancing e4-e5",
              "Because pawns are worth half a tempo",
              "Because Black doesn't need to castle in the Caro-Kann",
              "Because ...c5 traps White's bishop immediately",
            ],
            correctIndex: 0,
            explanation:
              "White committed an extra pawn move with e4-e5, so Black easily catches up while striking d4.",
          },
          {
            question: "Against the Fantasy Variation (3.f3 dxe4 4.fxe4), what sharp break punishes White's weakened kingside?",
            options: ["4...h6", "4...e5!", "4...a6", "4...b6"],
            correctIndex: 1,
            explanation:
              "4...e5! blows open the center and creates devastating ...Qh4+ threats against White's weakened e1-h4 diagonal.",
          },
        ],
      },
    ],
  },
  {
    title: "The Advance Variation (3.e5) — Most Common Online",
    description:
      "Master the #1 response club players throw at the Caro-Kann: Short System, Tal Variation, and 3...c5 counterstrikes.",
    lessons: [
      {
        title: "The Classical Advance (3.e5 Bf5) & Short System",
        objective:
          "Build a rock-solid setup against 3.e5 Bf5 4.Nf3 e6 5.Be2 using ...c5, ...Nc6, and ...Ne7.",
        estimatedMinutes: 13,
        content_markdown: `If you play 10 online games with the Caro-Kann, roughly **4 of them** will face **\`1.e4 c6 2.d4 d5 3.e5\`**. White grabs space immediately and hopes you get cramped.

### The Classic Setup (Your Reliable Backbone)
1. **\`3...Bf5\`** — follow the Golden Rule!
2. Against the popular **Short System** (\`4.Nf3 e6 5.Be2\`), strike with **\`5...c5!\`**.
3. After \`6.Be3 cxd4 7.Nxd4\`, play **\`7...Ne7!\`** — notice how clean this is! You protect \`f5\` if needed, prepare \`...Nbc6\`, and avoid worrying about \`Nxf5\` ruining your structure.

### Why \`...Ne7\` Instead of \`...Nh6\`?
Your knight on \`e7\` keeps your kingside solid and can hop to **\`c6\`** (piling on \`e5\`) or **\`g6\`** (attacking \`e5\` from the side), while \`...Nc6\` brings your other knight out aggressively!

### Simple Plan for Moves 8–12
- Pressure \`d4\` and \`e5\` with \`...Nc6\`, \`...Qc7\`, and \`...Nxd4\`.
- Tuck the king away with \`...Be7\` and \`...O-O\`.
- Watch your bishop on \`f5\`: after \`...Bg6\`, it slices right across White's queenside!

> **Common Pitfall:** Allowing White to play \`c3\` + \`dxc5\` while you sleepily push \`...a6?\` and \`...h6?\`. Once \`...Bf5\` and \`...e6\` are on the board, look for **\`...c5!\`** promptly.

**Try This:** Practice *Advance: Short System* in Drill Mode until you can execute \`3...Bf5 4...e6 5...c5 6...cxd4 7...Ne7\` without hesitation!`,
        key_concepts: [
          {
            term: "Short System (4.Nf3 / 5.Be2)",
            explanation:
              "White's most popular positional Advance setup—quiet development aiming to keep the space advantage safely.",
          },
          {
            term: "...Ne7 Setup",
            explanation:
              "Develops the g8 knight without blocking the f-pawn, flexibly heading to c6 or g6 to attack e5.",
          },
          {
            term: "Target e5",
            explanation:
              "Once d4 is challenged or traded via ...c5, White's e5 pawn becomes overextended and vulnerable.",
          },
        ],
        check_questions: [
          {
            question: "Against the Short System (3.e5 Bf5 4.Nf3 e6 5.Be2), what is Black's active 5th move?",
            options: ["5...a6", "5...c5!", "5...h6", "5...f6"],
            correctIndex: 1,
            explanation:
              "5...c5! challenges White's d4 base immediately before White consolidates with c3 and O-O.",
          },
          {
            question: "After 5...c5 6.Be3 cxd4 7.Nxd4, why is 7...Ne7 such a strong flexible reply?",
            options: [
              "It threatens mate on h2",
              "It prepares ...Nbc6 while keeping g6 and f5 covered",
              "It forces a queen trade",
              "It blocks the e-pawn permanently",
            ],
            correctIndex: 1,
            explanation:
              "From e7, the knight eyes both c6 and g6 to gang up on White's e5 pawn, while supporting the f5 bishop.",
          },
          {
            question: "What happens if White trades dxc5 early?",
            options: [
              "Black recaptures ...Bxc5 with active development toward f2",
              "Black loses the c-file permanently",
              "Black must resign a pawn down",
              "Black is forced to play ...Kd7",
            ],
            correctIndex: 0,
            explanation:
              "After ...Bxc5 or ...Nc6, Black wins back the pawn easily with a huge leap in piece activity.",
          },
        ],
      },
      {
        title: "The Tal Variation (4.h4 h5) & Avoiding Bishop Traps",
        objective:
          "Neutralize White's aggressive 4.h4 attack and stop the infamous bishop trap on f5.",
        estimatedMinutes: 12,
        content_markdown: `Named after the fearless attacker Mikhail Tal, **\`1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4!\`** immediately asks: *"Where does your bishop go when I play \`5.g4\`?"*

### The Instant Trap You MUST Know
If Black ignores \`4.h4\` and plays \`4...e6??\`, White slams **\`5.g4!\`**:
- \`5...Bg6 6.h5 Be4 7.f3!\` — **Black's bishop is completely trapped and lost on move 7!**

### The Clean Refutation: \`4...h5!\`
Meet fire with steel: play **\`4...h5!\`** right away.
- It **freezes \`g4\` forever**—if White still tries \`5.g4?\`, Black plays \`5...Bxg4\` winning a pawn cleanly (or \`...hxg4\` tearing open the h-file).
- Now Black continues smoothly with **\`...e6\`**, **\`...Nd7\`**, **\`...c5\`**, and **\`...Ne7\`**.
- Bonus: White's own kingside is now permanently airy, making **\`O-O\`** much riskier for White!

### Alternative: \`4...h6\`
\`4...h6\` is also sound and slightly quieter (giving the bishop retreat \`h7\`), though \`4...h5\` keeps your bishop aggressively posted on \`f5\` where it cuts White's board in half.

> **Common Pitfall:** Panicking against \`4.h4\`. Once you know \`4...h5!\` shuts the door cold, aggressive players who memorize only the trap often run out of ideas!

**Try This:** Open *Advance: Tal Variation* in the **Interactive Chessboard & Drills** tab and drill \`4...h5!\` plus \`5...e6\` and \`6...Nd7\`.`,
        key_concepts: [
          {
            term: "Bishop Trap (4.h4 e6?? 5.g4)",
            explanation:
              "Without h-pawn luft, White's g4-h5-f3 avalanche locks up and captures the f5 bishop.",
          },
          {
            term: "4...h5 Clamp",
            explanation:
              "Physically blocks g4 and locks the bishop comfortably on f5 while discouraging White's kingside castling.",
          },
          {
            term: "g5 Outpost Trade-off",
            explanation:
              "4...h5 concedes the g5 square slightly, which is why developing ...Nd7 and ...Ne7 controls the center safely.",
          },
        ],
        check_questions: [
          {
            question: "After 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4, why is 4...e6?? a blunder?",
            options: [
              "White wins the queen with 5.Bb5+",
              "White traps Black's f5 bishop with 5.g4 Bg6 6.h5 Be4 7.f3",
              "White checkmates on f7 next move",
              "It blocks Black's king from moving to d7",
            ],
            correctIndex: 1,
            explanation:
              "5.g4 forces the bishop to g6, 6.h5 kicks it to e4, and 7.f3 traps it with no safe square.",
          },
          {
            question: "What is Black's strongest, simplest reply to 4.h4?",
            options: ["4...h5!", "4...Nf6", "4...a5", "4...f6"],
            correctIndex: 0,
            explanation:
              "4...h5! completely prevents g4 and preserves the active f5 bishop.",
          },
          {
            question: "After 4.h4 h5, what long-term side effect does White suffer?",
            options: [
              "White loses the a1 rook",
              "White's kingside pawns are overextended, making kingside castling drafty",
              "White can never develop the b1 knight",
              "White's d4 pawn disappears",
            ],
            correctIndex: 1,
            explanation:
              "Pushing h4 so early permanently weakens White's kingside shelter around g4 and g3.",
          },
        ],
      },
      {
        title: "The Botvinnik-Carlsbad 3...c5 Counterstrike",
        objective:
          "Know when and why modern Grandmasters play the ultra-dynamic 3...c5! immediately against 3.e5.",
        estimatedMinutes: 12,
        content_markdown: `If you ever feel bored of \`3...Bf5\`, top modern players—including **Magnus Carlsen and Alireza Firouzja**—love **\`1.e4 c6 2.d4 d5 3.e5 c5!\`**.

### The Aggressive Logic
Instead of moving the bishop out first, Black slams the \`d4\` pawn **immediately on move 3!**
- Compare this to the **French Advance** (\`1.e4 e6 2.d4 d5 3.e5 c5\`), except Black hasn't wasted a move on \`...e6\` yet—so Black can still bring the bishop to \`g4\` or \`f5\` if White plays carelessly!
- **If White takes \`4.dxc5\`:** Black plays \`4...Nc6!\` attacking \`e5\` right away (or \`4...e6\` winning back \`c5\` easily with a great center).
- **If White defends \`4.c3\`:** Black plays \`4...Nc6\`, piling up on \`d4\`, followed by \`...Qb6\`, \`...cxd4\`, and \`...Bg4!\` pinning White's f3 knight!

### 3...Bf5 vs 3...c5 — Which Should You Pick?
| Variation | Style | Best For |
| :--- | :--- | :--- |
| **\`3...Bf5\`** | Solid, low-risk, structural | Learning the Caro-Kann fundamentals cleanly |
| **\`3...c5\`** | Fighting, tactical, ambitious | Surprising opponents who only prep \`3...Bf5\`! |

> **Common Pitfall:** Playing \`3...c5\` and passively recapturing \`4.dxc5 e6\` without attacking \`e5\`. Pair \`3...c5\` with **\`...Nc6!\`** to maximize pressure against White's center.

**Try This:** Use \`3...Bf5\` as your main weapon first, and test \`3...c5\` in blitz once you're comfortable handling \`dxc5\` positions!`,
        key_concepts: [
          {
            term: "Botvinnik-Carlsbad (3...c5)",
            explanation:
              "An immediate central counterstrike hitting d4 before White even develops a single piece.",
          },
          {
            term: "Improved French",
            explanation:
              "By omitting ...e6, Black often achieves ...Bg4 or ...Bf5 outside the chain—saving a whole tempo!",
          },
          {
            term: "Dynamic Compensation",
            explanation:
              "After 4.dxc5, Black develops rapidly with ...Nc6 and ...e6 targeting both c5 and e5.",
          },
        ],
        check_questions: [
          {
            question: "What makes 1.e4 c6 2.d4 d5 3.e5 c5 compare favorably to the French Advance?",
            options: [
              "Black saves the ...e6 move, keeping options like ...Bg4 open",
              "Black wins a rook on move 5",
              "Black ignores the center entirely",
              "White is forced to play 4.Qh5",
            ],
            correctIndex: 0,
            explanation:
              "Skipping ...e6 lets Black develop the c8 bishop actively via ...Bg4 or ...Bf5 while still hammering d4.",
          },
          {
            question: "If White accepts the pawn with 4.dxc5, what is Black's most active reply?",
            options: ["4...a5", "4...Nc6 (attacking e5 and developing)", "4...h6", "4...b6"],
            correctIndex: 1,
            explanation:
              "4...Nc6 develops toward the center and immediately threatens White's e5 pawn while preparing ...e6.",
          },
          {
            question: "Which move sequence best builds pressure after 3...c5 4.c3?",
            options: ["4...Nc6 followed by ...Qb6 / ...Bg4", "4...f6", "4...a6", "4...g6"],
            correctIndex: 0,
            explanation:
              "...Nc6, ...Qb6, and ...Bg4 overwhelm White's d4 square and pin its key defender on f3.",
          },
        ],
      },
    ],
  },
  {
    title: "The Classical & Main Lines (3.Nc3 dxe4 4.Nxe4)",
    description:
      "Handle White's sharpest principled try with three legendary Black systems: Classical 4...Bf5, Karpov 4...Nd7, and Tartakower 4...Nf6.",
    lessons: [
      {
        title: "The Classical Main Line (4...Bf5 5.Ng3 Bg6)",
        objective:
          "Navigate the signature Caro-Kann main line confidently, including 6.h4 h6 and the bishop sanctuary on h7.",
        estimatedMinutes: 14,
        content_markdown: `The **Classical Variation** (\`1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5\`) is the gold standard played in World Championships for over a century.

### The Core Move Sequence
1. **\`3...dxe4 4.Nxe4\`** — opens the center cleanly while leaving Black's structure spotless.
2. **\`4...Bf5\`** — immediately develops the bishop with tempo against the e4 knight!
3. **\`5.Ng3 Bg6\`** — the bishop slides smoothly to \`g6\`, staring down the **h7-b1 diagonal** right at White's queenside!
4. **\`6.h4 h6!\`** — *critical reflex!* Creates the \`h7\` hideaway so \`7.h5\` merely pushes Black's bishop safely to \`h7\`.
5. **\`7.Nf3 Nd7!\`** — notice why \`7...Nd7\` comes before \`...Nf6\`: it prevents White's annoying \`8.Ne5\` hitting \`g6\` and covers \`f6\`!

### Where Does Black's Counterplay Come From?
- Play **\`...e6\`**, **\`...Ngf6\`**, **\`...Bd6\`** (or \`...Be7\`), **\`...Qc7\`**, and **\`...O-O\`** (or \`...O-O-O\`!).
- Because White pushed \`h4-h5\`, White's kingside can become fragile if White castles short. Black often trades off the light-squared bishops (\`...Bxd3\`) and fights cleanly for the **c5** or **e5** break!

> **Common Pitfall:** Playing \`6...Nf6??\` after \`6.h4\`. White replies \`7.h5!\`, and your bishop on \`g6\` has nowhere to go (\`7...Be4 8.Nxe4 Nxe4\` loses a piece/structure or allows \`7...Bg4\`). Always play **\`6...h6!\`**!

**Try This:** Drill *Classical Main Line* on the interactive board—pay special attention to the automatic \`6...h6!\` and \`7...Nd7!\` pair.`,
        key_concepts: [
          {
            term: "h7-b1 Diagonal",
            explanation:
              "From g6/h7, Black's bishop exerts long-range X-ray pressure across White's entire queenside and d3 square.",
          },
          {
            term: "6...h6 Reflex",
            explanation:
              "Mandatory response to 6.h4 giving the bishop its permanent safe bunker on h7.",
          },
          {
            term: "7...Nd7 Guard",
            explanation:
              "Covers e5 so White cannot jump a knight to e5 easily, and prepares ...Ngf6 without risking ...Nxf6.",
          },
        ],
        check_questions: [
          {
            question: "After 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4, what MUST Black play?",
            options: ["6...e6", "6...h6!", "6...Nf6", "6...Nd7"],
            correctIndex: 1,
            explanation:
              "6...h6! gives the g6 bishop a safe retreat on h7 against 7.h5.",
          },
          {
            question: "Why does Black prefer 7...Nd7 over 7...Nf6 in the Classical Main Line?",
            options: [
              "To keep control over the e5 square and avoid tactical tempo hits",
              "Because the g8 knight is illegal to move on move 7",
              "To trade queens instantly",
              "To prepare ...Nb6-c4 on move 8",
            ],
            correctIndex: 0,
            explanation:
              "7...Nd7 controls e5 and stops White from dominating the center with Ne5 while letting Black follow up with ...Ngf6 safely.",
          },
          {
            question: "Which diagonal does Black's bishop dominate from h7?",
            options: ["a1-h8", "h7-b1", "a8-h1", "c1-h6"],
            correctIndex: 1,
            explanation:
              "From h7, the bishop cuts straight across to d3, c2, and b1—frequently forcing White to trade off strong defenders.",
          },
        ],
      },
      {
        title: "The Karpov Variation (4...Nd7) & Dodging the 6-Move Mate",
        objective:
          "Play Anatoly Karpov's ultra-flexible 4...Nd7 line AND dodge the famous 6.Qe2 Ngf6?? 7.Nd6# smothered mate!",
        estimatedMinutes: 13,
        content_markdown: `World Champion Anatoly Karpov turned **\`4...Nd7\`** into a fortress. Instead of offering the bishop as a target with \`4...Bf5\`, Black prepares **\`5...Ngf6\`** so if White trades knights, Black recaptures **with the d7 knight**—keeping zero doubled pawns!

### 🚨 The #1 Online Trap: Smothered Mate in 6 Moves!
If White plays **\`5.Qe2\`** (instead of \`5.Ng5\` or \`5.Bc4\`), **STOP AND LOOK!**
- \`1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2 Ngf6??\`
- **\`6.Nd6#\` — CHECKMATE!** Because the **e7 pawn is pinned** to the Black king by White's Queen on e2!

**The Safe Cure:** Against \`5.Qe2\`, always play **\`5...e6\`** or **\`5...Ndf6\`** (unblocking/unpinning \`e7\` and breaking the mate instantly).

### Main Karpov Continuation
Against \`5.Ng5\`, Black plays **\`5...Ngf6!\`** (threatening \`...h6\` kicking the knight away). After \`6.Bd3 e6\`, Black's setup is virtually uncrackable—followed by \`...Bd6\`, \`...h6\`, \`...O-O\`, and \`...c5!\`.

> **Common Pitfall:** Putting \`5...Ngf6??\` on autopilot against \`5.Qe2\`. Always check the e-file whenever White's queen steps onto \`e2\`!

**Try This:** Visualize \`1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2\`. Notice the laser beam from \`e2\` straight to \`e8\`—your e7 pawn literally cannot take the knight on d6!`,
        key_concepts: [
          {
            term: "Nd6# Smothered Mate",
            explanation:
              "When White puts Qe2 opposite the e8 king, e7 is pinned—so ...Ngf6?? loses instantly to Nd6#.",
          },
          {
            term: "Karpov Recapture (...Ndf6)",
            explanation:
              "Playing ...Nd7 before ...Ngf6 lets Black recapture Nxf6 with a knight instead of doubling pawns.",
          },
          {
            term: "Solid Counterplay (...c5)",
            explanation:
              "Once safely castled with ...e6, ...Bd6, and ...h6, Black unleashes ...c5! to equalize smoothly.",
          },
        ],
        check_questions: [
          {
            question: "After 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2, why is 5...Ngf6?? instant checkmate?",
            options: [
              "6.Qh5# mates on f7",
              "6.Nd6# is smothered mate because the e7 pawn is pinned by Qe2",
              "6.Bb5# traps the king",
              "6.Nxf6+ wins the queen",
            ],
            correctIndex: 1,
            explanation:
              "White's Queen on e2 pins the e7 pawn to the e8 king, leaving Nd6# completely legal and lethal!",
          },
          {
            question: "What is the smart reply to 5.Qe2?",
            options: ["5...e6 or 5...Ndf6", "5...Ngf6", "5...a6", "5...h6"],
            correctIndex: 0,
            explanation:
              "5...Ndf6 (covering d6) or 5...e6 (shutting down the e-file) completely neutralizes the smothered mate.",
          },
          {
            question: "Why did Karpov champion 4...Nd7 over 4...Bf5?",
            options: [
              "To prepare ...Ngf6 with a knight recapture and zero early bishop targets",
              "To avoid ever moving the f-file rook",
              "To gamble on a kingside pawn storm",
              "Because 4...Bf5 is illegal",
            ],
            correctIndex: 0,
            explanation:
              "4...Nd7 avoids giving White tempo with Ng3/h4 while keeping Black's pawn structure pristine.",
          },
        ],
      },
      {
        title: "The Tartakower (4...Nf6 5.Nxf6+ exf6) Dynamic Setup",
        objective:
          "Understand why modern GMs love accepting doubled f-pawns for lightning-fast piece activity.",
        estimatedMinutes: 12,
        content_markdown: `At first glance, **\`1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6!\`** breaks a beginner rule: *"Never double your pawns!"* Yet top Grandmasters—**Firouzja, Carlsen, Nepomniachtchi, Ding Liren**—play it constantly!

### Why \`5...exf6!\` Is Actually Awesome
1. **Free Diagonal for the Dark-Squared Bishop:** \`...Bd6\` comes immediately with zero clutter!
2. **Easy King Safety:** Black castles **\`...O-O\`** effortlessly—the extra pawn on **\`f6\`** acts as an extra shield guarding \`g5\` and \`e5\`!
3. **Zero Passive Bishop Problems:** Your **c8 bishop** smoothly enters the game via \`...Bg4\` or \`...Be6\`!
4. **Automatic Open e-File:** After \`...O-O\`, **\`...Re8\`** leaps right onto the half-open e-file targeting White's king.

### Wait—What Is the Trade-off?
Because Black recaptured away from the queenside, **White holds a healthy 4-vs-3 queenside pawn majority** in a pure endgame. So in the Tartakower, **don't play sleepily for trades!** Use your rapid piece activity (\`...Bd6, ...O-O, ...Re8, ...Nd7-f8\`) to put White on the back foot in the middlegame!

> **Common Pitfall:** Recapturing \`5...gxf6\` (the Bronstein-Larsen) without knowing its kingside dangers. Stick with **\`5...exf6!\`**—it is far safer and extraordinarily active!

**Try This:** Step through the *Tartakower* line on the Interactive Chessboard and notice how every single Black piece flows effortlessly into place by move 7.`,
        key_concepts: [
          {
            term: "Doubled f-Pawns as Shield",
            explanation:
              "In 5...exf6, the f6 pawn controls e5/g5 and opens the e-file for ...Re8 while letting both bishops develop freely.",
          },
          {
            term: "Queenside Majority Trade-off",
            explanation:
              "White gets a theoretical 4-vs-3 queenside majority late, so Black pushes dynamic piece play in the middlegame.",
          },
          {
            term: "Open e-File Rook",
            explanation:
              "Castling early lets ...Re8 seize the e-file with zero traffic in front of it.",
          },
        ],
        check_questions: [
          {
            question: "In the Tartakower (5.Nxf6+ exf6), what major upside outweighs the doubled f-pawns?",
            options: [
              "Instant development of both bishops and an open e-file for ...Re8",
              "Winning White's b2 pawn automatically",
              "Forcing checkmate on move 10",
              "Avoiding castling altogether",
            ],
            correctIndex: 0,
            explanation:
              "Recapturing ...exf6 unlocks ...Bd6, ...O-O, ...Re8, and ...Bg4/Be6 smoothly and rapidly.",
          },
          {
            question: "What long-term endgame factor favors White in the Tartakower?",
            options: [
              "White's healthy 4-vs-3 queenside pawn majority",
              "Black cannot promote any pawn",
              "Black loses the dark-squared bishop on move 6",
              "White automatically starts up a rook",
            ],
            correctIndex: 0,
            explanation:
              "Because Black's e-pawn moved onto the f-file, White holds a potential passed pawn on the queenside if everything gets traded off.",
          },
          {
            question: "Where does Black's dark-squared bishop normally develop in the Tartakower?",
            options: ["...a6", "...Bd6", "...Nh6", "...f5"],
            correctIndex: 1,
            explanation:
              "...Bd6 is ideal, eyeing the kingside and making rapid castling (...O-O) effortless.",
          },
        ],
      },
    ],
  },
  {
    title: "Side Lines & Anti-Caro Weapons",
    description:
      "Shut down every tricky anti-Caro weapon: Exchange Variation, Panov-Botvinnik Attack, Fantasy, and Two Knights.",
    lessons: [
      {
        title: "The Exchange Variation (3.exd5 cxd5) & Carlsbad Structure",
        objective:
          "Play Black's dream Carlsbad structure cleanly and launch the classic Minority Attack (...b5-b4).",
        estimatedMinutes: 12,
        content_markdown: `Against **\`1.e4 c6 2.d4 d5 3.exd5 cxd5\`**, the game becomes a **Carlsbad Pawn Structure** (identical to a Queen's Gambit Declined Exchange, flipped in color!). White plays \`4.Bd3 Nc6 5.c3\` hoping for a quiet, easy attack.

### Your Simple Piece Blueprint
1. **\`4...Nc6\`** — hits \`d4\` immediately! Notice White almost always replies \`5.c3\` to guard it.
2. **\`5...Nf6\`** — smooth central development.
3. **\`6...Bg4\`** (or \`6...Qc7\`) — gets the c8 bishop outside before **\`...e6\`**!
4. **\`...e6, ...Bd6, ...O-O\`** — textbook harmony.

### Your Winning Middlegame Plan: The Minority Attack!
Look at the queenside pawns: **Black has \`a7, b7\` vs White's \`a2, b2, c3\`**.
By preparing **\`...Rb8\` and \`...b5-b4!\`**, Black crashes two pawns into White's three pawns to create a **weak, backward pawn on \`c3\` or \`d4\`** that Black's rooks will chew on all endgame long!

> **Common Pitfall:** Allowing White to drop \`Bf4\` uncontested and trade off your active dark-squared bishop without fighting for the e-file or \`...b5-b4\` counterplay.

**Try This:** Step through *Exchange Variation* in the Interactive Board and watch Black's \`4...Nc6, 5...Nf6, 6...Bg4\` trio glide onto ideal squares.`,
        key_concepts: [
          {
            term: "Carlsbad Structure",
            explanation:
              "Symmetrical-looking pawn skeleton after exd5 cxd5 that dictates opposite-wing attacks: Black's queenside minority attack vs White's kingside play.",
          },
          {
            term: "Minority Attack (...b5-b4)",
            explanation:
              "Using two queenside pawns to smash three white pawns, leaving White with a permanently weak c3 or d4 target.",
          },
          {
            term: "4...Nc6 Pressure",
            explanation:
              "Forces White to defend d4 right away with c3 instead of placing the knight freely on c3.",
          },
        ],
        check_questions: [
          {
            question: "After 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3, what is Black's crisp developing move?",
            options: ["4...e6", "4...Nc6 (targeting d4)", "4...g6", "4...a6"],
            correctIndex: 1,
            explanation:
              "4...Nc6 hits White's d4 pawn immediately while preparing smooth development.",
          },
          {
            question: "What is Black's classic queenside plan in the Carlsbad structure?",
            options: [
              "Marching the king to h8",
              "The Minority Attack (...b5-b4) to create a weak c3 or d4 pawn",
              "Sacrificing a rook on a2 on move 8",
              "Pushing ...f5-f4 on move 6",
            ],
            correctIndex: 1,
            explanation:
              "Smashing ...b5-b4 into White's b2-c3 pawns saddles White with a backward, targetable pawn weakness.",
          },
          {
            question: "Which bishop move follows the Golden Rule in the Exchange Variation?",
            options: ["...Bg4 or ...Bf5 before ...e6", "...b6 and ...Ba6", "...e6 first", "...Bd7 after ...e6"],
            correctIndex: 0,
            explanation:
              "Getting the c8 bishop out via ...Bg4 or ...Bf5 before ...e6 ensures maximum activity.",
          },
        ],
      },
      {
        title: "The Panov-Botvinnik Attack (4.c4) & Playing Against the IQP",
        objective:
          "Blockade, trade pieces, and punish White's Isolated Queen's Pawn (IQP) in the Panov-Botvinnik.",
        estimatedMinutes: 13,
        content_markdown: `The **Panov-Botvinnik Attack** (\`1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4!\`) tries to turn the solid Caro-Kann into a fiery battle centered around an **Isolated Queen's Pawn (IQP)** on **\`d4\`**.

### How to Defeat ANY Isolated Queen's Pawn (IQP)
White gets active pieces and an open center—but if White's attack fizzles, that lonely **\`d4\` pawn** (no friendly c- or e-pawns beside it!) becomes a **sitting duck**.

1. **Develop solidly:** \`4...Nf6 5.Nc3 e6 6.Nf3 Bb4!\` — pinning White's c3 knight so it can't easily control \`d5\` or \`e4\`.
2. **Blockade \`d5\`:** Place a **knight** firmly on **\`d5\`** (never a bishop or queen—knights are the best blockaders because they can't be chased easily and stop \`d5!\`).
3. **Trade minor pieces:** Every pair of pieces traded brings the **endgame** closer—where White's dynamic attack vanishes and the weak \`d4\` pawn falls!

> **Common Pitfall:** Accepting \`dxc4\` too early without controlling \`d5\`, letting White push \`d4-d5!\` and rip open the board against your uncastled king. Keep the center steady with \`...Nf6, ...e6, ...Bb4\`.

**Try This:** Open *Panov-Botvinnik vs IQP* on the Interactive Board and note how **\`6...Bb4\`** fights directly for the **d5** blockade square.`,
        key_concepts: [
          {
            term: "Isolated Queen's Pawn (IQP)",
            explanation:
              "A d-pawn with no adjacent c- or e-pawns; grants dynamic space early but becomes a fatal endgame target.",
          },
          {
            term: "The d5 Blockade",
            explanation:
              "Parking a knight on d5 physically stops White's d4-d5 break and puts perpetual pressure on d4.",
          },
          {
            term: "Trade to Win",
            explanation:
              "Against an IQP, swapping pieces neutralizes White's attacking juice and magnifies the pawn's permanent weakness.",
          },
        ],
        check_questions: [
          {
            question: "Which piece is the BEST blockader directly in front of White's Isolated Queen's Pawn on d5?",
            options: ["Queen", "Knight", "King", "Rook"],
            correctIndex: 1,
            explanation:
              "A knight on d5 cannot be easily harassed, stops d4-d5, and still lashes outward across 8 squares.",
          },
          {
            question: "As the defender against an IQP, do you generally WANT to trade minor pieces or avoid trades?",
            options: [
              "Trade minor pieces to kill White's attack and enter a winning endgame",
              "Avoid all trades forever",
              "Trade your king immediately",
              "Push all flank pawns blindly",
            ],
            correctIndex: 0,
            explanation:
              "Trades strip away White's attacking chances, exposing the isolated d4 pawn as a weak endgame target.",
          },
          {
            question: "Why is 6...Bb4 effective in the Panov-Botvinnik (4.c4 Nf6 5.Nc3 e6 6.Nf3)?",
            options: [
              "It pins the c3 knight that fights for d5 and prepares rapid castling",
              "It traps White's a1 rook",
              "It sacrifices the bishop on c3 immediately for fun",
              "It forces 7.Qa4+",
            ],
            correctIndex: 0,
            explanation:
              "Pinning Nc3 weakens White's grip on the center and gets Black castled safely on move 7.",
          },
        ],
      },
      {
        title: "The Fantasy (3.f3) & Two Knights Attack (2.Nc3 d5 3.Nf3)",
        objective:
          "Punish the greedy Fantasy Variation with 3...dxe4 4.fxe4 e5! and neutralize the Two Knights cleanly.",
        estimatedMinutes: 12,
        content_markdown: `Aggressive club players love springing surprises on move 2 or 3. Once you know the exact antidotes, you'll smile whenever you see them!

### Antidote 1: The Fantasy Variation (\`1.e4 c6 2.d4 d5 3.f3\`)
White says: *"I'll guard e4 with \`f3\` and build a giant center!"*
**Problem:** Moving the **f-pawn** strips the guard off White's king along the **e1-h4 diagonal**!
- **Your weapon:** **\`3...dxe4 4.fxe4 e5!\`**
- If White blindly grabs \`5.dxe5??\`, **\`5...Qh4+!\`** wrecks White completely:
  - \`6.Kd2 Qxe4\` or \`6.g3 Qxe4+ 7.Qe2 Qxh1\` — **WINNING A FULL ROOK!**
- Even after the best \`5.Nf3 exd4 6.Bc4\`, Black plays solidly with \`...Nf6\` or \`...Bb4+\` and enjoys a huge lead in piece safety!

### Antidote 2: The Two Knights (\`1.e4 c6 2.Nc3 d5 3.Nf3\`)
White delays \`d4\` and tries to pressure \`d5\` with knights first.
- **Simple, rock-solid reply:** **\`3...Bg4!\`** (pinning White's f3 knight) or **\`3...dxe4 4.Nxe4 Bf5\`** (transposing right back into your favorite Classical patterns!).
- Against \`3...Bg4 4.h3 Bxf3 5.Qxf3 e6\`, Black has zero weaknesses and fights cleanly around dark-square control (\`...Nf6, ...d4, ...Be7\`).

> **Common Pitfall:** Playing \`3...e6?\` meekly against \`3.f3\`. Hit White's weakened king immediately with **\`3...dxe4 4.fxe4 e5!\`**!

**Try This:** Step through *Fantasy Counterstrike* on the Interactive Chessboard—watch how **\`4...e5!\`** immediately turns \`3.f3\` from scary into vulnerable.`,
        key_concepts: [
          {
            term: "e1-h4 Diagonal Weakness",
            explanation:
              "Pushing f2-f3 opens a fatal check diagonal toward White's king exploited by ...e5! and ...Qh4+.",
          },
          {
            term: "Fantasy Trap (5.dxe5?? Qh4+)",
            explanation:
              "Forks the White king on e1 and either wins the e4 pawn with check or skewers the h1 rook after g3 Qxe4+.",
          },
          {
            term: "Two Knights (3...Bg4)",
            explanation:
              "Calmly removes/pins the f3 knight before constructing a solid ...e6-d5 dark-square fortress.",
          },
        ],
        check_questions: [
          {
            question: "After 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5! 5.dxe5??, what crushing move wins material?",
            options: ["5...Nd7", "5...Qh4+!", "5...Bg4", "5...a6"],
            correctIndex: 1,
            explanation:
              "5...Qh4+! hits White's exposed king; after 6.g3 Qxe4+, Black forks the king and the h1 rook!",
          },
          {
            question: "Why does moving f2-f3 create danger for White?",
            options: [
              "It exposes the e1-h4 diagonal and takes the f3 square away from the g1 knight",
              "It traps the queenside rook",
              "It allows Black to castle twice",
              "It forces White's king onto b1",
            ],
            correctIndex: 0,
            explanation:
              "Moving the f-pawn removes a key king shield, inviting ...Qh4+ tactics straight through the center.",
          },
          {
            question: "Against the Two Knights Attack (1.e4 c6 2.Nc3 d5 3.Nf3), what calm move immediately simplifies nicely?",
            options: ["3...Bg4", "3...h5", "3...b5", "3...f5"],
            correctIndex: 0,
            explanation:
              "3...Bg4 pins the f3 knight right away, leaving Black with an easy, harmonious ...e6 setup.",
          },
        ],
      },
    ],
  },
  {
    title: "Tactical Traps, Middlegame Plans & Endgames",
    description:
      "Convert your solid opening into real tournament points with sharp traps, strategic plans, and winning endgames.",
    lessons: [
      {
        title: "5 Classic Caro-Kann Traps to Set and Dodge",
        objective:
          "Spot and profit from the five most frequent tactical traps occurring in the first 10 moves of Caro-Kann games.",
        estimatedMinutes: 12,
        content_markdown: `Knowing these 5 patterns alone will win you free pieces and save you from embarrassing early losses!

| # | Line | Trap | Fix / Punish |
| :---: | :--- | :--- | :--- |
| **1** | **Karpov** | \`4...Nd7 5.Qe2 Ngf6?? 6.Nd6#\` | Play **\`5...Ndf6\`** or **\`5...e6\`** |
| **2** | **Advance Tal** | \`4.h4 e6?? 5.g4 Bg6 6.h5 Be4 7.f3\` | Play **\`4...h5!\`** immediately |
| **3** | **Fantasy** | \`3.f3 dxe4 4.fxe4 e5! 5.dxe5?? Qh4+\` | **Set it!** Wins e4/h1 rook |
| **4** | **Classical** | \`5.Ng3 Bg6 6.h4 Nf6?? 7.h5\` | Always insert **\`6...h6!\`** |
| **5** | **Advance Short** | \`3.e5 Bf5 4.c4 dxc4 5.Bxc4 e6 6.Qb3\` | Play **\`6...Qxd4?\`** carefully—actually guard **b7** with \`...Qb6\` or \`...Nd7\`! |

### Habit Before Pressing Send on Any Opening Move
1. **Check the e-file:** Is White's queen sitting on \`e2\` opposite your king?
2. **Check the f5/g6 bishop:** If White plays \`g4\` or \`h5\` next turn, do I have an escape square?
3. **Check \`b7\`:** Whenever your queen bishop leaves \`c8\`, remember **\`b7\`** loses its defender—keep an eye on \`Qb3\` raids!

> **Common Pitfall:** Rushing \`...Bf5\` or \`...Bg4\` blindly when White's queen can hit **\`b7\`** immediately alongside a central threat. Always scan \`b7\` and \`f7\`!

**Try This:** Pick **one** trap from the table above (like *Fantasy \`Qh4+\`* or *Karpov \`Nd6#\`*) and visualize both the blunder and the exact winning reply with your eyes closed.`,
        key_concepts: [
          {
            term: "Unprotected b7 Pawn",
            explanation:
              "Moving the c8 bishop outside to f5/g4 leaves b7 vulnerable to early Qb3 attacks—counter with ...Qb6 or ...b6.",
          },
          {
            term: "Bishop Safety Scan",
            explanation:
              "Never leave a bishop on f5 or g6 without checking if g4 or h5 traps it next move.",
          },
          {
            term: "e-File Pin Check",
            explanation:
              "Whenever White plays Qe2 while Black's king sits on e8, the e7 pawn is pinned against smothered mates.",
          },
        ],
        check_questions: [
          {
            question: "When Black develops the light-squared bishop to f5 or g4, which queenside pawn loses its defender?",
            options: ["a7", "b7", "c6", "d5"],
            correctIndex: 1,
            explanation:
              "The c8 bishop normally defends b7, so Qb3 raids often target b7 once it steps outside.",
          },
          {
            question: "What happens after 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 Nf6??",
            options: [
              "7.h5 traps Black's g6 bishop",
              "Black checkmates on move 8",
              "White must trade queens",
              "Black wins a pawn on b2",
            ],
            correctIndex: 0,
            explanation:
              "Without 6...h6!, 7.h5 cuts down the g6 bishop immediately.",
          },
          {
            question: "Which of these is a trap that BLACK can set against greedy White players?",
            options: [
              "3.f3 dxe4 4.fxe4 e5! 5.dxe5?? Qh4+",
              "4...Nd7 5.Qe2 Ngf6?? 6.Nd6#",
              "4.h4 e6?? 5.g4",
              "6.h4 Nf6?? 7.h5",
            ],
            correctIndex: 0,
            explanation:
              "In the Fantasy, 4...e5! lures greedy players into 5.dxe5?? Qh4+!, winning huge material.",
          },
        ],
      },
      {
        title: "Middlegame Plans: Piece Trades, Outposts & Good vs Bad Bishop",
        objective:
          "Stop drifting after move 10 by turning the Caro-Kann pawn structure into a concrete middlegame plan.",
        estimatedMinutes: 11,
        content_markdown: `Many players learn 8 moves of opening theory—and then stare blankly at the board on move 9! In the Caro-Kann, your **middlegame compass** runs on three crystal-clear principles:

### 1. Trade Your Bad Pieces, Keep Your Good Ones
- In **Advance** lines (\`d5-e6\`), your **light-squared bishop** sits outside the chain—if White puts a bishop on **\`d3\`**, trading **\`...Bxd3 Qxd3\`** removes White's most dangerous attacker!
- Keep your **knights** ready for juicy **c4, d5, or f5** outposts that White's pawns can never chase away.

### 2. Seize the Semi-Open c-File
After **\`...c5\`** and **\`...cxd4\`**, slide your rook straight onto **\`c8\`**:
- Pressure White's **\`c3\`** pawn or backward queenside pieces.
- Pair it with **\`...Qa5\`** or **\`...Qb6\`** when White neglects queenside defense.

### 3. Stay Patient Before Attacking
The Caro-Kann rewards **squeezing**. Don't force sacrificial fireworks when White has a cramped space disadvantage—improve your worst piece first, neutralize White's kingside ideas, and wait for White's impatient mistake!

> **Common Pitfall:** Trading off your **active knights** needlessly while leaving yourself with a cramped bishop stuck behind your own pawns. Trade the *opponent's* best attacker, not your own best defender!

**Try This:** In your next game, pause right after castling and name (1) your **worst piece**, (2) your next **pawn break** (\`...c5\` or \`...e5\`), and (3) White's **weakest pawn**.`,
        key_concepts: [
          {
            term: "Trading White's d3 Bishop",
            explanation:
              "Exchanging your f5/g6 bishop for White's dangerous d3 attacker instantly relieves kingside pressure.",
          },
          {
            term: "Semi-Open c-File",
            explanation:
              "After ...cxd4, ...Rc8 grants effortless active rook play targeting c3 and c2.",
          },
          {
            term: "Outpost Control",
            explanation:
              "An outpost square (like d5 or f5) that cannot be attacked by enemy pawns makes a knight monster-strong.",
          },
        ],
        check_questions: [
          {
            question: "Which piece swap almost always eases White's kingside attacking chances in Advance/Classical Caro-Kann lines?",
            options: [
              "Trading your light-squared bishop for White's active d3 bishop (...Bxd3)",
              "Trading your h7 rook for a knight",
              "Giving up your queen for two pawns",
              "Trading off your f7 pawn early",
            ],
            correctIndex: 0,
            explanation:
              "White's d3 bishop points straight at h7—swapping it off defuses most kingside mating plans.",
          },
          {
            question: "Once ...c5 cxd4 opens the c-file, where does Black's queenside rook love to go?",
            options: ["a6", "c8", "h8", "b5"],
            correctIndex: 1,
            explanation:
              "Rc8 dominates the semi-open c-file, pinning or pressuring c3/c2 and supporting ...c-file invasions.",
          },
          {
            question: "What defines a great knight 'outpost'?",
            options: [
              "A square on the edge of the board (a1 or h8)",
              "A central square that enemy pawns can never attack away",
              "Any square directly attacked by White's bishop",
              "Your own back rank",
            ],
            correctIndex: 1,
            explanation:
              "An outpost (like d5 in Panov or f5/c4 in Advance) gives a knight permanent domination.",
          },
        ],
      },
      {
        title: "Caro-Kann Endgames: Winning with the Healthy Structure",
        objective:
          "Convert solid Caro-Kann middlegames into smooth endgame wins using pawn majorities, active kings, and weak target conversion.",
        estimatedMinutes: 12,
        content_markdown: `There is a saying among Grandmasters: *"White tries to checkmate in the Caro-Kann; Black quietly wins the endgame."* Because your pawn structure avoids needless splits, **time works in Black's favor**.

### 3 Endgame Superpowers of the Caro-Kann
1. **No Self-Inflicted Weaknesses:** Unlike sharp Sicilians or Kings' Indians, Black rarely has isolated or backward pawns in the Classical/Advance lines—every pawn protects its neighbor smoothly.
2. **Active King Race:** When queens come off, bring your king straight to the center (**\`...Kf8-e7-d6\`** or **\`...Kg7-f6\`**). In the endgame, a King is a **fighting piece** worth ~4 points!
3. **Outside Passed Pawn Conversion:** After winning the Minority Attack (**\`...b5-b4\`**) or snagging White's overextended **\`e5\`** pawn, create a **passed pawn** far from White's king to act as a decoy while your king eats the opposite side!

### Final Course Checklist
- Can you answer **\`3.e5\`** with **\`3...Bf5\`** (plus **\`4...h5\`** vs \`4.h4\`)?
- Can you answer **\`3.Nc3 dxe4 4.Nxe4\`** cleanly with **\`4...Bf5 5.Ng3 Bg6 6.h4 h6!\`**?
- Do you spot **\`5.Qe2 Ngf6?? 6.Nd6#\`** instantly in the Karpov?
- Do you punish **\`3.f3\`** with **\`3...dxe4 4.fxe4 e5!\`**?

If you answered **YES** to all four, **you now have a complete, club-to-master Caro-Kann repertoire!**

> **Common Pitfall:** Playing passively in the endgame and leaving your king glued to \`g8\`. Activate your king immediately the moment queens disappear!

**Try This:** Head into the **Interactive Chessboard & Drills** tab and clear **all 8 repertoire lines** in Drill Mode to lock every move straight into muscle memory!`,
        key_concepts: [
          {
            term: "Endgame King Activity",
            explanation:
              "Once queens leave the board, centralizing the king quickly turns a passive shield into a powerful attacker.",
          },
          {
            term: "Passed Pawn Decoy",
            explanation:
              "An outside passed pawn ties down White's king while Black's king sweeps the opposite wing.",
          },
          {
            term: "Complete Repertoire",
            explanation:
              "Pairing Advance (3...Bf5), Classical (4...Bf5 + h6), Karpov/Tartakower alternatives, and anti-Caro antidotes covers virtually every 1.e4 reply.",
          },
        ],
        check_questions: [
          {
            question: "The moment queens are traded off into a Caro-Kann endgame, what should Black prioritize immediately?",
            options: [
              "Hiding the king on h8 forever",
              "Activating and centralizing the king toward e7/d6",
              "Pushing a7-a5-a4 randomly",
              "Keeping both rooks passive on a8 and h8",
            ],
            correctIndex: 1,
            explanation:
              "Without queens on the board, checkmate threats fade and an active centralized king dominates the endgame.",
          },
          {
            question: "Why does an outside passed pawn win so many endgames?",
            options: [
              "It deflects White's king far away while Black's king gobbles the other wing",
              "It moves sideways like a rook",
              "It prevents White from resigning",
              "It always captures the queen automatically",
            ],
            correctIndex: 0,
            explanation:
              "A distant passed pawn acts as a magnet, freeing Black's king to win White's remaining pawns decisively.",
          },
          {
            question: "Which move sequence summarizes the safe Classical + Karpov defense checks you must know cold?",
            options: [
              "3.e5 Bf5 (+4...h5 vs 4.h4), 4...Bf5 (+6...h6 vs 6.h4), and never ...Ngf6?? vs Qe2",
              "Always push ...e6 before ...Bf5 against 3.e5",
              "Always ignore 4.h4 and 6.h4",
              "Always play 3...g5 against the Fantasy",
            ],
            correctIndex: 0,
            explanation:
              "Those three reflexes—4...h5 vs Tal, 6...h6 vs Classical h4, and guarding e-file pins vs Qe2—eliminate almost all early Caro-Kann losses.",
          },
        ],
      },
    ],
  },
];

export const CARO_KANN_NEURONS: CaroKannNeuronSeed[] = [
  {
    label: "Caro-Kann Defense (1.e4 c6)",
    summary: "Rock-solid counterpunch against 1.e4 preparing 2...d5 with the c-pawn so the light-squared bishop stays unlocked.",
    category: "concept",
    lessonTitle: "Why Play the Caro-Kann? The Solid Counterpunch",
  },
  {
    label: "Golden Rule (...Bf5 before ...e6)",
    summary: "Always develop the c8 bishop outside the pawn chain before closing the diagonal with ...e6.",
    category: "principle",
    lessonTitle: "The Golden Rule: Freeing the Light-Squared Bishop (...Bf5)",
  },
  {
    label: "Bad Bishop Principle",
    summary: "A bishop trapped behind same-color central pawns loses mobility and becomes a liability.",
    category: "mental_model",
    lessonTitle: "The Golden Rule: Freeing the Light-Squared Bishop (...Bf5)",
  },
  {
    label: "...c5 Pawn Break",
    summary: "The primary lever undermining White's d4 base in the Advance Variation to open the c-file.",
    category: "skill",
    lessonTitle: "Core Pawn Breaks: ...c5 and ...e5",
  },
  {
    label: "...e5 Counterstrike",
    summary: "Explosive central pawn break punishing overextended setups like the Fantasy Variation (3.f3).",
    category: "skill",
    lessonTitle: "Core Pawn Breaks: ...c5 and ...e5",
  },
  {
    label: "Advance Variation (3.e5)",
    summary: "White grabs space early; Black meets it with 3...Bf5, ...e6, ...c5, and ...Ne7.",
    category: "concept",
    lessonTitle: "The Classical Advance (3.e5 Bf5) & Short System",
  },
  {
    label: "Tal Variation (4.h4 h5!)",
    summary: "White threatens to trap the f5 bishop with g4; Black clamps it cold with 4...h5!",
    category: "concept",
    lessonTitle: "The Tal Variation (4.h4 h5) & Avoiding Bishop Traps",
  },
  {
    label: "Botvinnik-Carlsbad (3...c5)",
    summary: "Dynamic modern alternative striking White's d4 pawn immediately on move 3.",
    category: "concept",
    lessonTitle: "The Botvinnik-Carlsbad 3...c5 Counterstrike",
  },
  {
    label: "Classical Main Line (4...Bf5)",
    summary: "Signature main line 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6! keeping the bishop active on h7-b1.",
    category: "concept",
    lessonTitle: "The Classical Main Line (4...Bf5 5.Ng3 Bg6)",
  },
  {
    label: "h6/h5 Luft Reflex",
    summary: "Creating an escape square (or blocking g4) so White cannot trap the light-squared bishop.",
    category: "skill",
    lessonTitle: "The Classical Main Line (4...Bf5 5.Ng3 Bg6)",
  },
  {
    label: "Karpov Variation (4...Nd7)",
    summary: "Flexible main line recapturing ...Ndf6 cleanly—just never allow Qe2 + ...Ngf6?? Nd6#.",
    category: "concept",
    lessonTitle: "The Karpov Variation (4...Nd7) & Dodging the 6-Move Mate",
  },
  {
    label: "Nd6# Smothered Mate Trap",
    summary: "Lethal e-file pin trap after 4...Nd7 5.Qe2 Ngf6?? 6.Nd6#; cured by 5...e6 or 5...Ndf6.",
    category: "concept",
    lessonTitle: "The Karpov Variation (4...Nd7) & Dodging the 6-Move Mate",
  },
  {
    label: "Tartakower (5...exf6)",
    summary: "Modern dynamic line accepting doubled f-pawns for rapid piece development and an open e-file.",
    category: "concept",
    lessonTitle: "The Tartakower (4...Nf6 5.Nxf6+ exf6) Dynamic Setup",
  },
  {
    label: "Carlsbad Minority Attack",
    summary: "In the Exchange Variation (3.exd5 cxd5), pushing ...b5-b4 cracks White's queenside into weak pawns.",
    category: "skill",
    lessonTitle: "The Exchange Variation (3.exd5 cxd5) & Carlsbad Structure",
  },
  {
    label: "Isolated Queen's Pawn (IQP)",
    summary: "Against Panov 4.c4, blockade d5 with a knight and trade minor pieces to expose d4 in the endgame.",
    category: "mental_model",
    lessonTitle: "The Panov-Botvinnik Attack (4.c4) & Playing Against the IQP",
  },
  {
    label: "Fantasy Trap (5.dxe5?? Qh4+)",
    summary: "Exploiting White's weakened e1-h4 diagonal after 3.f3 dxe4 4.fxe4 e5!.",
    category: "concept",
    lessonTitle: "The Fantasy (3.f3) & Two Knights Attack (2.Nc3 d5 3.Nf3)",
  },
  {
    label: "Outpost & c-File Control",
    summary: "Parking knights on unassailable squares (d5/f5) and sliding ...Rc8 down the semi-open c-file.",
    category: "principle",
    lessonTitle: "Middlegame Plans: Piece Trades, Outposts & Good vs Bad Bishop",
  },
  {
    label: "Caro-Kann Endgame Conversion",
    summary: "Centralizing the king once queens trade off and leveraging healthier pawn majorities.",
    category: "principle",
    lessonTitle: "Caro-Kann Endgames: Winning with the Healthy Structure",
  },
];

export const CARO_KANN_SYNAPSES: CaroKannSynapseSeed[] = [
  {
    sourceLabel: "Caro-Kann Defense (1.e4 c6)",
    targetLabel: "Golden Rule (...Bf5 before ...e6)",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "The c6-d5 structure exists specifically to let the c8 bishop escape before ...e6.",
  },
  {
    sourceLabel: "Bad Bishop Principle",
    targetLabel: "Golden Rule (...Bf5 before ...e6)",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Developing ...Bf5 early is the direct cure for the Bad Bishop trap seen in the French Defense.",
  },
  {
    sourceLabel: "Caro-Kann Defense (1.e4 c6)",
    targetLabel: "...c5 Pawn Break",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Black's main counterpunch targeting White's central d4 base.",
  },
  {
    sourceLabel: "Caro-Kann Defense (1.e4 c6)",
    targetLabel: "...e5 Counterstrike",
    relation: "application",
    strength: 0.85,
    bridgeExplanation: "Used to punish overextended setups like 3.f3 that weaken the center.",
  },
  {
    sourceLabel: "Advance Variation (3.e5)",
    targetLabel: "...c5 Pawn Break",
    relation: "application",
    strength: 0.95,
    bridgeExplanation: "Attacking d4 breaks White's e5 pawn chain at its foundation.",
  },
  {
    sourceLabel: "Golden Rule (...Bf5 before ...e6)",
    targetLabel: "Advance Variation (3.e5)",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "3...Bf5 4...e6 gives Black an ideal pawn fortress with the bishop outside.",
  },
  {
    sourceLabel: "Advance Variation (3.e5)",
    targetLabel: "Tal Variation (4.h4 h5!)",
    relation: "prerequisite",
    strength: 0.92,
    bridgeExplanation: "White's most aggressive response to 3...Bf5, met cleanly by 4...h5!.",
  },
  {
    sourceLabel: "h6/h5 Luft Reflex",
    targetLabel: "Tal Variation (4.h4 h5!)",
    relation: "application",
    strength: 0.92,
    bridgeExplanation: "4...h5 clamps down on g4 permanently before the bishop can ever be trapped.",
  },
  {
    sourceLabel: "Botvinnik-Carlsbad (3...c5)",
    targetLabel: "Advance Variation (3.e5)",
    relation: "contrast",
    strength: 0.85,
    bridgeExplanation: "Strikes d4 on move 3 immediately instead of playing 3...Bf5 first.",
  },
  {
    sourceLabel: "Classical Main Line (4...Bf5)",
    targetLabel: "h6/h5 Luft Reflex",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "6...h6! secures the h7 bunker against White's 6.h4-h5 expansion.",
  },
  {
    sourceLabel: "Golden Rule (...Bf5 before ...e6)",
    targetLabel: "Classical Main Line (4...Bf5)",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "4...Bf5 kicks the e4 knight while placing Black's bishop on the h7-b1 diagonal.",
  },
  {
    sourceLabel: "Classical Main Line (4...Bf5)",
    targetLabel: "Karpov Variation (4...Nd7)",
    relation: "contrast",
    strength: 0.85,
    bridgeExplanation: "Karpov delays moving the bishop to keep pawn structure spotless and avoid h4 tempos.",
  },
  {
    sourceLabel: "Karpov Variation (4...Nd7)",
    targetLabel: "Nd6# Smothered Mate Trap",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Every 4...Nd7 player must check for 5.Qe2 pins before playing ...Ngf6.",
  },
  {
    sourceLabel: "Karpov Variation (4...Nd7)",
    targetLabel: "Tartakower (5...exf6)",
    relation: "contrast",
    strength: 0.82,
    bridgeExplanation: "Tartakower accepts doubled f-pawns for rapid piece activity instead of Karpov's structural patience.",
  },
  {
    sourceLabel: "Carlsbad Minority Attack",
    targetLabel: "Caro-Kann Endgame Conversion",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "...b5-b4 manufactures weak pawns that Black converts methodically in the endgame.",
  },
  {
    sourceLabel: "Isolated Queen's Pawn (IQP)",
    targetLabel: "Outpost & c-File Control",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "A knight planted on the d5 outpost neutralizes the IQP and makes d4 a target.",
  },
  {
    sourceLabel: "Isolated Queen's Pawn (IQP)",
    targetLabel: "Caro-Kann Endgame Conversion",
    relation: "prerequisite",
    strength: 0.88,
    bridgeExplanation: "Trading minor pieces kills IQP dynamic play and makes the isolated d4 pawn fall in the endgame.",
  },
  {
    sourceLabel: "...e5 Counterstrike",
    targetLabel: "Fantasy Trap (5.dxe5?? Qh4+)",
    relation: "application",
    strength: 0.95,
    bridgeExplanation: "4...e5! directly exposes White's king along the weakened e1-h4 diagonal.",
  },
  {
    sourceLabel: "...c5 Pawn Break",
    targetLabel: "Outpost & c-File Control",
    relation: "prerequisite",
    strength: 0.88,
    bridgeExplanation: "...cxd4 opens the c-file so ...Rc8 controls the center immediately.",
  },
  {
    sourceLabel: "Caro-Kann Defense (1.e4 c6)",
    targetLabel: "Caro-Kann Endgame Conversion",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Sound structure makes trading down into endgames one of Black's greatest weapons.",
  },
];
