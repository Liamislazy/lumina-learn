import type { EdgeRelation, KnowledgeCategory } from "@/types/learning";

export const QUEENS_GAMBIT_TOPIC_TITLE =
  "Chess: Queen's Gambit Mastery (1.d4 d5 2.c4)";

export interface QueensGambitLessonSeed {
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

export interface QueensGambitModuleSeed {
  title: string;
  description: string;
  lessons: QueensGambitLessonSeed[];
}

export interface QueensGambitNeuronSeed {
  label: string;
  summary: string;
  category: KnowledgeCategory;
  lessonTitle: string;
}

export interface QueensGambitSynapseSeed {
  sourceLabel: string;
  targetLabel: string;
  relation: EdgeRelation;
  strength: number;
  bridgeExplanation: string;
}

export const QUEENS_GAMBIT_MODULES: QueensGambitModuleSeed[] = [
  {
    title: "Foundations of 1.d4 d5 2.c4 (Why It's Not a Real Gambit)",
    description:
      "Learn why the Queen's Gambit is the ultimate positional opening for White—low risk, massive central pressure, and smooth piece harmony.",
    lessons: [
      {
        title: "Why Play the Queen's Gambit? Fighting for the Center",
        objective:
          "Explain how 2.c4 trades a wing pawn for total central domination and why it stays a top World Championship weapon.",
        estimatedMinutes: 10,
        content_markdown: `The **Queen's Gambit** (\`1.d4 d5 2.c4\`) is one of the oldest and most feared openings in chess history—played by almost every World Champion from Steinitz and Alekhine to Kasparov and Carlsen.

### The Core Secret of \`2.c4\`
White offers the **c-pawn** (a flank pawn) to bribe Black's **d5 pawn** (a central crown jewel) off the center!
- **If Black accepts (\`2...dxc4\`):** White wins complete control of the center with **\`e4\`** or **\`e3\`**, then effortlessly recaptures **\`Bxc4\`** with tempo!
- **If Black declines (\`2...e6\`):** Black stays solid, **but traps the c8 light-squared bishop** behind the e6 pawn—the exact "Bad Bishop" curse your Caro-Kann avoids!
- **If Black defends with \`2...c6\` (Slav):** White stays ahead in space and fights cleanly along the c-file and center.

| Black's Reply | Name | Key Strength | Key Concession |
| :--- | :--- | :--- | :--- |
| **\`2...e6\`** | QG Declined | Rock-solid d5 | Trapped **c8** bishop |
| **\`2...dxc4\`** | QG Accepted | Frees pieces fast | Gives up central d5 pawn |
| **\`2...c6\`** | Slav Defense | Keeps c8 free | c6 slightly blocks b8 knight |
| **\`2...e5\`** | Albin Counter | Tricky tactics | Weak, down a clean pawn |

> **Common Pitfall:** Thinking you "blundered a pawn" after \`2...dxc4\`. It isn't even a true gambit—you reclaim c4 cleanly with better development!

**Try This:** Open the **Interactive Chessboard & Drills** tab, select *QGD Classical Pin*, and drill your opening moves as White (\`1.d4 2.c4 3.Nc3 4.Bg5\`).`,
        key_concepts: [
          {
            term: "Wing-for-Center Trade",
            explanation:
              "2.c4 sacrifices a side c-pawn temporarily to deflect Black's crucial central d5 pawn.",
          },
          {
            term: "Trapped c8 Bishop (QGD)",
            explanation:
              "Meeting 2.c4 with 2...e6 locks Black's light-squared bishop behind its own pawns—giving White lasting positional pressure.",
          },
          {
            term: "Positional Squeeze",
            explanation:
              "Unlike risky King's Gambit sacrifices, Queen's Gambit offers zero safety weaknesses for White.",
          },
        ],
        check_questions: [
          {
            question: "What is White's primary strategic goal behind 2.c4 against 1.d4 d5?",
            options: [
              "To deflect Black's central d5 pawn and dominate the center",
              "To checkmate on f7 by move 4",
              "To trade queens immediately",
              "To leave White's king uncastled forever",
            ],
            correctIndex: 0,
            explanation:
              "2.c4 lures Black's central d-pawn away so White owns e4 and d4 effortlessly.",
          },
          {
            question: "What long-term concession does Black make after declining with 2...e6?",
            options: [
              "Black drops the a8 rook",
              "Black locks the c8 light-squared bishop behind the e6 pawn",
              "Black loses castling rights",
              "Black cannot move the g8 knight",
            ],
            correctIndex: 1,
            explanation:
              "Just like in the French Defense, 2...e6 traps Black's light-squared bishop on c8.",
          },
          {
            question: "Which Black move creates the Slav Defense?",
            options: ["2...Nf6", "2...c6", "2...e5", "2...Nc6"],
            correctIndex: 1,
            explanation:
              "2...c6 supports d5 with the c-pawn (similar to Caro-Kann's 1...c6!) while leaving the c8 bishop free.",
          },
        ],
      },
      {
        title: "The Golden Rule: Black Cannot Keep the c4 Pawn",
        objective:
          "Prove tactically why greedy defenses like ...b5? and ...c6? lose material immediately.",
        estimatedMinutes: 10,
        content_markdown: `Beginners often ask: *"Wait—what if Black just takes \`2...dxc4\` and plays \`3...b5\` to keep the pawn?"*

Here is the **Golden Rule of the Queen's Gambit**:

> **If Black tries to cling to the c4 pawn with \`...b5\`, Black gets crushed tactically.**

### Watch the Classic 6-Move Demolition
1. \`1.d4 d5 2.c4 dxc4\`
2. **\`3.e3!\`** (Prepares \`Bxc4\` cleanly.)
3. \`3...b5?\` (Black gets greedy!)
4. **\`4.a4!\`** (Undermines \`b5\` immediately!)
5. If \`4...c6?\`, **\`5.axb5 cxb5 6.Qf3!\`** — **attacks the undefended \`a8\` rook!** Black loses a knight or rook by move 7!
6. If \`4...a6?\`, **\`5.axb5\`** pins the a-pawn to the \`a8\` rook—so \`5...axb5??\` loses a **full rook** to \`6.Rxa8\`!

### Your Only Reflex to Remember
Whenever Black grabs \`c4\` and tries **\`...b5\`**, **hit it immediately with \`a4!\`**. Never chase it with \`Nc3?\` or let Black lock it down peacefully!

> **Common Pitfall:** Playing \`4.b3?\` slowly instead of \`4.a4!\`, allowing Black extra time to stabilize \`b5\` with \`...Bb7\` or \`...a6\`. Always strike with **\`a4!\`**.

**Try This:** Switch to the **Interactive Chessboard & Drills** tab, open *QGA Rook Trap (6.Qf3!)*, and execute the whole winning trap as White!`,
        key_concepts: [
          {
            term: "The a4! Undermining Lever",
            explanation:
              "Pushing a4 immediately tears apart ...b5 chains defending c4 because the a8 rook is vulnerable along both the a-file and h1-a8 diagonal.",
          },
          {
            term: "Qf3! Diagonal Fork",
            explanation:
              "After axb5 cxb5, Qf3 slices straight into Black's undefended a8 rook—winning material cleanly.",
          },
          {
            term: "Temporary Pawn Sacrifice",
            explanation:
              "Giving up c4 briefly gains free development tempos when Black refuses to return it.",
          },
        ],
        check_questions: [
          {
            question: "After 1.d4 d5 2.c4 dxc4 3.e3 b5?, what move crushes Black's pawn chain?",
            options: ["3...h4", "4.a4!", "4.f3", "4.b4"],
            correctIndex: 1,
            explanation:
              "4.a4! immediately exploits the undefended a8 rook and blows apart ...b5.",
          },
          {
            question: "After 4.a4 c6? 5.axb5 cxb5, what winning queen move hits Black's rook?",
            options: ["6.Qh5", "6.Qf3!", "6.Qd3", "6.Qa4"],
            correctIndex: 1,
            explanation:
              "6.Qf3! attacks the trapped a8 rook along the long diagonal, winning at least a minor piece.",
          },
          {
            question: "Why can't Black recapture 5...axb5?? after 4.a4 a6? 5.axb5?",
            options: [
              "Because White's rook on a1 captures the undefended rook on a8",
              "Because pawns cannot capture diagonally on the a-file",
              "Because Black's king is in check",
              "Because it causes stalemate",
            ],
            correctIndex: 0,
            explanation:
              "The a6 pawn is pinned to the a8 rook by White's a1 rook!",
          },
        ],
      },
      {
        title: "Piece Harmony: Nc3, Nf3, Bg5 & the e3–Bd3 Engine",
        objective:
          "Memorize White's effortless piece-development blueprint across nearly every Queen's Gambit line.",
        estimatedMinutes: 10,
        content_markdown: `One reason club players gain 200+ rating points quickly with the Queen's Gambit is its **plug-and-play piece harmony**. Almost every game puts your pieces on the **exact same dream squares**:

| Piece | Ideal Square | Job |
| :--- | :--- | :--- |
| **b1 Knight** | **\`c3\`** | Pressures \`d5\` and prepares \`e4!\` |
| **g1 Knight** | **\`f3\`** | Guards \`e5\` and \`d4\` cleanly |
| **c1 Bishop** | **\`g5\`** or **\`f4\`** | Pins \`f6\` *before* playing \`e3\`! |
| **f1 Bishop** | **\`d3\`** or **\`c4\`** | Eyes \`h7\` or reclaims \`c4\` |
| **a1 Rook** | **\`c1\`** | X-rays Black's queen & controls the c-file |

### White's Own Golden Rule!
Just like Black develops \`...Bf5\` before \`...e6\` in the Caro-Kann, **White develops \`Bg5\` (or \`Bf4\`) BEFORE playing \`e3\`!** That way, **both** of your bishops stay outside the pawn chain and active!

> **Common Pitfall:** Playing \`e3\` before moving the \`c1\` bishop, voluntarily locking your own dark-squared bishop inside behind your pawns.

**Try This:** Close your eyes and picture White's 6-piece harmony after \`d4, c4, Nc3, Nf3, Bg5, e3, Bd3, O-O, Rc1\`—not a single awkward piece anywhere!`,
        key_concepts: [
          {
            term: "Bg5 Before e3",
            explanation:
              "Developing White's c1 bishop outside before pushing e3 ensures both bishops enjoy maximum scope.",
          },
          {
            term: "The Rc1 Pressure Rook",
            explanation:
              "Sliding the a1 rook onto c1 creates deadly X-ray tension against Black's queenside and c6/c7 squares.",
          },
          {
            term: "Central Control Pair",
            explanation:
              "Nc3 + Nf3 work together to restrain ...e5 and prepare White's own decisive e4! break.",
          },
        ],
        check_questions: [
          {
            question: "Which move order keeps White's dark-squared bishop active outside the pawn chain?",
            options: [
              "Play e3 first, then leave Bc1 on c1",
              "Develop Bg5 or Bf4 before closing the diagonal with e3",
              "Play h3 and g4 before moving any knights",
              "Trade off Bd3 immediately on move 5",
            ],
            correctIndex: 1,
            explanation:
              "Getting Bc1 to g5 or f4 before e3 gives White two active bishops—exact same principle as Black's ...Bf5 in the Caro-Kann!",
          },
          {
            question: "Where does White's a1 rook usually love to develop in Queen's Gambit Declined lines?",
            options: ["b1", "c1", "a3", "d2"],
            correctIndex: 1,
            explanation:
              "c1 points straight up the semi-open/soon-to-open c-file right at Black's c6/c7 squares.",
          },
          {
            question: "What square do Nc3 and Bd3 often combine to launch a strong central break on?",
            options: ["a4", "e4", "h5", "g6"],
            correctIndex: 1,
            explanation:
              "Preparing the e4! pawn break unleashes White's entire army against Black's cramped center.",
          },
        ],
      },
    ],
  },
  {
    title: "Queen's Gambit Declined (2...e6) — Classical & Exchange",
    description:
      "Turn Black's most respected defense into a long positional squeeze with Classical pins and the Carlsbad Minority Attack.",
    lessons: [
      {
        title: "The Classical QGD (3.Nc3 Nf6 4.Bg5 Be7): Pinning & Squeezing",
        objective:
          "Apply constant pressure against d5 using the Bg5 pin and wait out Black's cramped position patiently.",
        estimatedMinutes: 12,
        content_markdown: `Against **\`1.d4 d5 2.c4 e6\`**, **\`3.Nc3 Nf6 4.Bg5!\`** is the classic iron fist. White pins the f6 knight to Black's queen, piling subtle pressure on **\`d5\`**.

### Key Tactical Check: The Elephant Trap!
After \`4...Nbd7 5.e3 c6 6.Nf3 Qa5\`, Black sets a sneaky trick! If White mechanically plays \`5.cxd5 exd5 6.Nxd5??\`:
- \`6...Nxd5! 7.Bxd8 Bb4+!\` — **winning White's queen back with extra piece!**
*Cure:* Simply develop with \`6.Nf3\` (or \`6.Bd3\`) instead of getting greedy on \`d5\` before \`f6\` is unguarded!

### Smooth Main Line Blueprint
- Play **\`5.e3 O-O 6.Nf3 Nbd7 7.Rc1\`** (the classic Orthodox position).
- Keep your tension alive: wait until Black plays **\`...Be7\` / \`...h6\` / \`...c6\`**, and only take **\`cxd5\`** when it improves your plan or stops Black from getting comfortable with \`...c5\`!

> **Common Pitfall:** Capturing \`Nxd5??\` when Black plays \`...Nbd7\` and \`...Nf6\`—always check for the \`...Bb4+\` royal skewer against your queen on \`d8\`!

**Try This:** Drill *QGD Classical Pin (4.Bg5)* on the Interactive Chessboard until \`1.d4 2.c4 3.Nc3 4.Bg5 5.e3 6.Nf3 7.Rc1\` feels automatic.`,
        key_concepts: [
          {
            term: "The Bg5 Pin",
            explanation:
              "Ties down Black's f6 knight to the d8 queen, restricting Black's ...e5 and ...dxc4 freedom.",
          },
          {
            term: "Elephant Trap (Nxd5??)",
            explanation:
              "After ...Nbd7, grabbing d5 loses a piece to ...Nxd5 Bxd8 Bb4+ Qd2 Bxd2+.",
          },
          {
            term: "Maintaining Tension",
            explanation:
              "Keeping c4 vs d5 unresolved forces Black to keep guessing whether White will play cxd5 or wait for ...dxc4.",
          },
        ],
        check_questions: [
          {
            question: "What makes 4.Bg5 such a strong classical weapon against 2...e6 3.Nc3 Nf6?",
            options: [
              "It pins the f6 knight to the d8 queen, indirectly pressuring d5",
              "It wins Black's b7 pawn on move 5",
              "It stops Black from ever playing ...c6",
              "It forces Black to play ...g5",
            ],
            correctIndex: 0,
            explanation:
              "Pinning Nf6 limits Black's central defenders and keeps Black's position cramped.",
          },
          {
            question: "In the Elephant Trap (...Nbd7, ...exd5), why does Nxd5?? lose a piece?",
            options: [
              "Because ...Nxd5 Bxd8 Bb4+ wins back White's queen leaving Black up a piece",
              "Because White's rook on h1 hangs",
              "Because d5 is stalemate",
              "Because ...Qe7# mates",
            ],
            correctIndex: 0,
            explanation:
              "The famous ...Bb4+ check recovers White's queen with interest!",
          },
          {
            question: "In the Orthodox QGD, which calm move puts White's rook on the best file before deciding how to resolve the center?",
            options: ["7.Ra2", "7.Rc1", "7.Rh3", "7.Rb1"],
            correctIndex: 1,
            explanation:
              "7.Rc1 aligns immediately with Black's queenside and gains huge power once the c-file opens.",
          },
        ],
      },
      {
        title: "The QGD Exchange (4.cxd5 exd5) & Carlsbad Minority Attack",
        objective:
          "Connect your Caro-Kann Exchange knowledge straight to White's winning b4-b5! Minority Attack.",
        estimatedMinutes: 13,
        content_markdown: `Here is a **Lumina Transfer-Learning Superpower**: remember the **Carlsbad Structure** from your **Caro-Kann Exchange** course? **\`1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5\`** is the **EXACT SAME pawn structure—flipped so YOU get the Minority Attack as White!**

### Your Winning Queenside Blueprint (Moves 8–16)
1. Develop **\`5.Bg5 c6 6.e3 Be7 7.Bd3\`** (eyeing h7 and guarding against \`...Bf5\`).
2. Put your **g1 knight on \`e2\`** (instead of \`f3\`!)—why? So you keep the **\`f3 + e4!\`** central break option open *and* dodge \`...Bg4\` pins!
3. Castle short (**\`O-O\`**), slide **\`Rb1\`**, push **\`b4\` → \`b5!\`**
4. Smash your two pawns (\`a, b\`) into Black's three pawns (\`a, b, c\`), forcing Black to accept a permanently **weak backward pawn on \`c6\`** or **\`d5\`**!

> **Common Pitfall:** Allowing Black to play **\`...Bf5\`** unchallenged while sitting passively. With **\`Bd3\`** and **\`Qc2\`**, you clamp down on **\`f5\`** and force Black's bishop to stay stuck on \`c8\`!

**Try This:** Open *QGD Exchange: Carlsbad* in the Interactive Board and notice how identical it looks to your Caro-Kann Exchange lesson—except **you** drive the Minority Attack!`,
        key_concepts: [
          {
            term: "QGD Carlsbad Minority Attack",
            explanation:
              "Using White's a2+b2 pawns via b4-b5! to crack Black's a7+b7+c6 wall and create a weak backward c6 pawn.",
          },
          {
            term: "Reversed Caro-Kann Exchange",
            explanation:
              "The pawn skeleton matches Caro-Kann Exchange (3.exd5 cxd5) flipped in color—transfer every strategic plan directly!",
          },
          {
            term: "Nge2 + f3–e4! Plan",
            explanation:
              "Developing the knight to e2 leaves the f-pawn unblocked so White can even choose a central e4! storm instead of b4-b5.",
          },
        ],
        check_questions: [
          {
            question: "Which existing Caro-Kann concept shares the EXACT SAME pawn skeleton (flipped in color) as the QGD Exchange?",
            options: [
              "Fantasy Variation (3.f3)",
              "Exchange Variation / Carlsbad Minority Attack",
              "Tal Variation (4.h4)",
              "Tartakower (5...exf6)",
            ],
            correctIndex: 1,
            explanation:
              "In both openings, one side holds the b4-b5 (or ...b5-b4) minority attack against the opposite wing's c-pawn base!",
          },
          {
            question: "What weak target does White's b4-b5! Minority Attack try to leave behind in Black's camp?",
            options: ["An isolated h7 pawn", "A backward, targetable c6 pawn (or weak d5)", "An extra queen", "A trapped a1 rook"],
            correctIndex: 1,
            explanation:
              "Crashing into c6 creates a permanent structural weakness that White's rooks pile onto along the c-file.",
          },
          {
            question: "Why do masters often place the g1 knight on e2 (instead of f3) in the QGD Exchange?",
            options: [
              "To prepare f3 + e4! central expansion while avoiding ...Bg4 pins",
              "Because f3 is illegal",
              "To move the knight to h1",
              "To allow immediate ...Qh4",
            ],
            correctIndex: 0,
            explanation:
              "Nge2 keeps the f-pawn free for f3-e4! while denying Black an annoying pin on g4.",
          },
        ],
      },
      {
        title: "Cracking the Bad c8 Bishop & Central e4! Break",
        objective:
          "Recognize when to switch from queenside Minority Attack to a knockout central e3-e4! attack.",
        estimatedMinutes: 11,
        content_markdown: `The beauty of the QGD is **flexibility**. When Black tries too hard to stop your queenside Minority Attack (for example, playing \`...a5\` or \`...Nd7-f8\`), Black often under-defends the **center**—giving you the devastating **\`e3-e4!\`** breakthrough!

### Two Signs It's Time for \`e4!\`
1. Black's **c8 bishop** is still stuck passively on \`c8\` or \`d7\`.
2. Black's rooks haven't connected on the e-file yet.

Once you prepare **\`f3\`** (supported by \`Nge2\` and \`Qc2/Rad1\`), smashing **\`e4!\`**:
- Opens diagonals straight toward Black's king!
- Turns your \`d3\` bishop and \`g5\` bishop into razor beams!
- Leaves Black scrambling with zero counterplay.

> **Common Pitfall:** Locking into *only* the Minority Attack even when Black leaves the center completely unguarded. Always scan both wings: **Minority Attack (\`b4-b5\`) vs Central Storm (\`f3-e4\`)!**

**Try This:** In your next QGD Exchange game, pause at move 10 and ask: *"Is Black vulnerable on \`c6\` (\`b4-b5!\`) or in the center (\`f3-e4!\`)?"*`,
        key_concepts: [
          {
            term: "Two-Front Plan",
            explanation:
              "Threatening both b4-b5 on the queenside and f3-e4 in the center stretches Black's cramped defenses to the breaking point.",
          },
          {
            term: "Central Breakthrough (e4!)",
            explanation:
              "Punishes slow, overly defensive Black setups by ripping open files while Black's c8 bishop is still asleep.",
          },
          {
            term: "Bishop Pair Advantage",
            explanation:
              "Opening the center favors White's superior active bishops over Black's cramped pieces.",
          },
        ],
        check_questions: [
          {
            question: "When should White pivot from the queenside Minority Attack (b4-b5) to the central e4! break?",
            options: [
              "When Black pulls defenders away to stop b4-b5 and leaves the center under-defended",
              "Whenever White's king is still on e1",
              "Only in pawn endgames",
              "Never—always push b4 no matter what",
            ],
            correctIndex: 0,
            explanation:
              "Flexibility wins chess games: punish queenside over-focus by exploding right through the center with e4!.",
          },
          {
            question: "Which Black piece usually suffers most when White opens the center with e4!?",
            options: [
              "The king's rook on f8",
              "The cramped light-squared bishop trapped on c8/d7",
              "The a7 pawn",
              "Black's extra queen",
            ],
            correctIndex: 1,
            explanation:
              "An undeveloped c8 bishop leaves Black effectively playing a piece down during a central attack.",
          },
          {
            question: "Which pawn + knight pairing cleanly prepares e4! in the QGD Exchange?",
            options: ["h3 + Nh2", "Nge2 + f3", "a4 + Na3", "g4 + h4"],
            correctIndex: 1,
            explanation:
              "Nge2 unblocks the f-pawn, allowing f3 to securely support e3-e4!.",
          },
        ],
      },
    ],
  },
  {
    title: "Queen's Gambit Accepted (2...dxc4) — Punishing Greed",
    description:
      "Handle 2...dxc4 smoothly with both the lethal 6.Qf3! trap and the principled main line regaining c4 with tempo.",
    lessons: [
      {
        title: "The Famous 3.e3 b5? 4.a4 c6? 5.axb5 cxb5 6.Qf3! Rook Trap",
        objective:
          "Spot every variation of Black clinging to c4 and punish it cleanly using a4! and Qf3!.",
        estimatedMinutes: 10,
        content_markdown: `Against **\`1.d4 d5 2.c4 dxc4\`**, you'll see dozens of online opponents try to pocket the pawn with **\`3...b5?\`**.

### The Complete Trap Tree
- \`1.d4 d5 2.c4 dxc4 3.e3 b5?\`
- **\`4.a4!\`**
  - **If \`4...c6?\`:** \`5.axb5 cxb5 6.Qf3!\` — **wins a piece or the a8 rook!**
  - **If \`4...a6?\`:** \`5.axb5\` pins a6 to the a8 rook—Black loses a pawn with a wrecked queenside (or a full rook after \`5...axb5?? 6.Rxa8\`).
  - **If \`4...Bd7?\`:** \`5.axb5 Bxb5 6.Nc3\` hits b5 immediately and wins \`c4\` back anyway with massive development!
  - **If \`4...Qd7?\`:** \`5.axb5 Qxb5 6.Na3!\` forks queen and c4 pawn!

> **Common Pitfall:** Playing \`4.a4 c6? 5.axb5 cxb5 6.Nc3?\` (slow!) instead of **\`6.Qf3!\`**. The instant the b5-c6-a8 diagonal clears, fire **\`Qf3!\`**.

**Try This:** Complete *QGA Rook Trap (6.Qf3!)* in Drill Mode until you can pull off every move in under 5 seconds.`,
        key_concepts: [
          {
            term: "h1-a8 Diagonal Pin",
            explanation:
              "Pushing b5 and recapturing cxb5 opens a fatal laser right from White's queen on f3 to Black's rook on a8.",
          },
          {
            term: "Multi-Defense Refutation",
            explanation:
              "4.a4! beats ...c6?, ...a6?, ...Bd7?, and ...Qd7? equally cleanly.",
          },
          {
            term: "Instant Development Lead",
            explanation:
              "Greedy pawn-grabbing leaves Black's pieces tangled on the queenside.",
          },
        ],
        check_questions: [
          {
            question: "After 1.d4 d5 2.c4 dxc4 3.e3 b5? 4.a4 c6? 5.axb5 cxb5 6.Qf3!, what can Black do to save the rook?",
            options: [
              "Black must sacrifice a minor piece (like ...Nc6 or ...Bb7) leaving White clearly winning",
              "Castle queenside immediately",
              "Take the White queen with ...Qxf3",
              "Ignore it and play ...e5",
            ],
            correctIndex: 0,
            explanation:
              "The rook is trapped unless Black blocks the diagonal by dropping a bishop or knight!",
          },
          {
            question: "After 4.a4 a6? 5.axb5, why can't Black recapture 5...axb5??",
            options: [
              "6.Rxa8 wins Black's rook for free",
              "6.Bxb5+ wins the king",
              "White gets promoted",
              "It's illegal",
            ],
            correctIndex: 0,
            explanation:
              "With the a-file wide open, White's rook on a1 simply gobbles the undefended rook on a8.",
          },
          {
            question: "If Black tries 4...Bd7? instead of ...c6?, how does White respond?",
            options: ["5.axb5 Bxb5 6.Nc3!", "5.h4", "5.f3", "5.b3"],
            correctIndex: 0,
            explanation:
              "6.Nc3 hits the bishop on b5 while piling rapid development onto c4.",
          },
        ],
      },
      {
        title: "QGA Main Line (3.Nf3 Nf6 4.e3): Reclaiming c4 with Tempo",
        objective:
          "Play White's safest, highest-scoring QGA setup to regain c4 comfortably and control the open center.",
        estimatedMinutes: 11,
        content_markdown: `Smart Black players don't fall for \`3...b5?\`—they develop sensibly: **\`1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O\`**.

### Why \`3.Nf3\` Beats \`3.e4\` for Most Players
- \`3.e4\` looks flashy, but invites super sharp \`3...e5!\` / \`3...c5\` counterplay.
- **\`3.Nf3!\`** is rock-solid: it stops \`...e5\` cold, develops naturally, and lets you play \`4.e3\` + \`5.Bxc4\` with **zero headaches**!

### Your Easy Middlegame Plan
- Tuck the king away with **\`O-O\`**, put **\`Qe2\`** (lining up with Black's e-file & supporting \`e4!\`) and **\`Rd1\`** (pointing straight at Black's queen on \`d8\`!).
- Against \`...a6 ...b5\`, just slide your bishop smoothly to **\`b3\`**—staring right at \`f7\`!

> **Common Pitfall:** Panicking when Black plays \`...c5\`. Simply castle (\`O-O\`) and bring **\`Qe2\` + \`Rd1\`**—Black's queen on \`d8\` hates facing your \`d1\` rook!

**Try This:** Play *QGA Main Line (3.Nf3 / 5.Bxc4)* in Drill Mode to lock in \`3.Nf3 4.e3 5.Bxc4 6.O-O 7.Qe2\`.`,
        key_concepts: [
          {
            term: "3.Nf3 Control",
            explanation:
              "Prevents Black's freeing ...e5 counterstrike while reclaiming c4 smoothly via e3 + Bxc4.",
          },
          {
            term: "Qe2 + Rd1 Battery",
            explanation:
              "Creates crisp central pressure down the d-file directly opposite Black's queen.",
          },
          {
            term: "Bb3 Retreat",
            explanation:
              "If Black pushes ...a6 and ...b5, White's bishop retreats safely to b3 eyeing e6 and f7.",
          },
        ],
        check_questions: [
          {
            question: "Why do most classical players prefer 3.Nf3 over 3.e4 against the QGA?",
            options: [
              "3.Nf3 prevents ...e5 counterplay while still regaining c4 easily",
              "3.e4 is illegal",
              "3.Nf3 wins a rook automatically",
              "3.e4 loses the d4 pawn immediately",
            ],
            correctIndex: 0,
            explanation:
              "3.Nf3 stops ...e5 cold and sets up effortless castling + Rd1 central dominance.",
          },
          {
            question: "After 5.Bxc4 c5 6.O-O a6 7.Qe2, which rook square hits Black's queen down the d-file?",
            options: ["Rc1", "Rd1", "Re1", "Ra2"],
            correctIndex: 1,
            explanation:
              "Rd1 X-rays Black's d8 queen, creating dangerous tactical tension across the center.",
          },
          {
            question: "Where does White's c4 bishop comfortably drop back to if Black plays ...a6 and ...b5?",
            options: ["a2", "b3", "d3", "e2"],
            correctIndex: 1,
            explanation:
              "From b3, the bishop keeps active pressure straight down the a2-g8 diagonal toward e6 and f7.",
          },
        ],
      },
      {
        title: "Handling 3...c5 & Winning Dynamic Center Battles",
        objective:
          "Stay ahead in development when Black challenges d4 early with ...c5 in the QGA.",
        estimatedMinutes: 10,
        content_markdown: `Sometimes Black skips \`...Nf6\` or plays **\`...c5\`** aggressively to blow open the center right away.

### Simple Rule: Lead in Development Wins Open Centers
- Stay calm, castle early (**\`O-O\`**), and recapture **\`dxc5\`** *only* when trading queens favors your faster development (or take **\`Qxd8+ Kxd8\`** followed by **\`Ne5!\`** targeting f7!).
- When you have **more pieces developed** and **Black's king is still stuck on \`e8\`**, **open lines and trade smartly**—tactics flow straight toward Black's king!

> **Common Pitfall:** Spending two extra moves shuffling pawns instead of castling when Black strikes \`...c5\`. Open positions belong to whoever develops and castles **first**!

**Try This:** Check move 6 in any QGA line: if Black has already played \`...c5\` without castling, look for \`dxc5\` or \`Qe2 + Rd1\` to keep the heat on \`d8\` and \`f7\`!`,
        key_concepts: [
          {
            term: "Open-Center Development Rule",
            explanation:
              "When ...c5 blasts the center open, the side with castled king and active rooks dominates.",
          },
          {
            term: "Qxd8+ Endgame Squeeze",
            explanation:
              "Forcing ...Kxd8 strips Black's castling rights and lets White attack f7 immediately with Ne5 or Ng5.",
          },
          {
            term: "Avoid Pawn Shuffling",
            explanation:
              "Prioritize O-O and Rd1 over slow flank moves during dynamic QGA battles.",
          },
        ],
        check_questions: [
          {
            question: "When Black plays ...c5 early while still uncastled, what principle favors White?",
            options: [
              "White should castle fast and fight on open central files with Rd1",
              "White should push h4 and a5 instead of castling",
              "White should immediately retreat Nc3 to b1",
              "White should hide the bishop on g1",
            ],
            correctIndex: 0,
            explanation:
              "Open centers reward faster development and a safe castled king.",
          },
          {
            question: "If queens come off via Qxd8+ Kxd8, what knight leap often hits Black's weak f7 pawn?",
            options: ["Na4", "Ne5 or Ng5", "Nh2", "Nb1"],
            correctIndex: 1,
            explanation:
              "Ne5 threatens f7 immediately with Black's king stuck awkwardly in the center.",
          },
          {
            question: "What common habit wastes White's advantage after ...c5?",
            options: [
              "Playing slow flank pawn moves instead of O-O and Rd1",
              "Developing pieces rapidly",
              "Reclaiming c4 with Bxc4",
              "Eyeing f7",
            ],
            correctIndex: 0,
            explanation:
              "Delaying castling throws away the tempo edge that makes the QGA so strong.",
          },
        ],
      },
    ],
  },
  {
    title: "The Slav (2...c6) & Semi-Slav (...c6 + ...e6)",
    description:
      "Neutralize Black's toughest modern defenses—5.a4! vs the Slav, sharp Bg5 pins vs the Semi-Slav, and calm Exchange pressure.",
    lessons: [
      {
        title: "The Slav Defense (2...c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4!)",
        objective:
          "Stop ...b5 cold against the Slav using 5.a4! and punish early ...Bf5 lines smoothly.",
        estimatedMinutes: 12,
        content_markdown: `If you love playing the Caro-Kann as Black, recognize **\`1.d4 d5 2.c4 c6\`** instantly—the **Slav Defense** is literally the Caro-Kann's twin sister against \`1.d4\`!

### How to Crush \`4...dxc4\` as White
After \`1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4\`, Black threatens to hold c4 with **\`5...b5!\`**.
- **Your automatic weapon:** **\`5.a4!\`**
- **Stops \`...b5\` cold!** Now Black usually brings out **\`5...Bf5\`** (Slav Golden Rule!).
- **Continue cleanly:** **\`6.e3 e6 7.Bxc4\`** — you reclaim c4 effortlessly, enjoy a clear space edge, and can later attack Black's f5 bishop with **\`Nh4\`** or expand in the center with **\`e4\`**!

> **Common Pitfall:** Playing \`5.e3?\` instead of \`5.a4!\`—allowing Black to lock down **\`5...b5!\`** with a real pawn! **Always stop \`...b5\` first with \`5.a4!\`.**

**Try This:** Drill *Slav Main Line (5.a4!)* on the Interactive Chessboard until \`5.a4!\` is pure muscle memory!`,
        key_concepts: [
          {
            term: "5.a4! Anti-b5 Clamp",
            explanation:
              "Prevents Black from cementing the c4 pawn via ...b5, ensuring White regains the pawn comfortably.",
          },
          {
            term: "Slav-Caro-Kann Twin",
            explanation:
              "2...c6 mirrors 1...c6: both reinforce d5 with the c-pawn so the c8 bishop escapes cleanly.",
          },
          {
            term: "Nh4 Bishop Hunt",
            explanation:
              "Chasing Black's f5 bishop early secures the bishop pair or loosens Black's center.",
          },
        ],
        check_questions: [
          {
            question: "After 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4, what MUST White play to stop 5...b5?",
            options: ["5.a4!", "5.e3?", "5.h3", "5.g4"],
            correctIndex: 0,
            explanation:
              "5.a4! physically stops ...b5 and keeps the c4 pawn easy to recapture.",
          },
          {
            question: "Why is the Slav Defense often compared to the Caro-Kann Defense?",
            options: [
              "Both use ...c6 to support d5 while leaving the c8 bishop free to develop",
              "Both push ...g5 on move 2",
              "Both sacrifice the queen early",
              "Both trap the c8 bishop intentionally",
            ],
            correctIndex: 0,
            explanation:
              "1...c6 vs 1.e4 and 2...c6 vs 1.d4 share the exact same strategic DNA!",
          },
          {
            question: "If White mistakenly plays 5.e3? instead of 5.a4!, what strong move keeps the pawn for Black?",
            options: ["5...b5!", "5...h6", "5...a5", "5...Kd7"],
            correctIndex: 0,
            explanation:
              "Without a4, Black locks down c4 with ...b5! and fights with an extra pawn.",
          },
        ],
      },
      {
        title: "The Semi-Slav (4...e6 5.Bg5): Navigating Sharp Ideas",
        objective:
          "Put immediate pressure on Black's ultra-solid triangle (...c6 + ...e6) using 5.Bg5 and smart Nd2 defense.",
        estimatedMinutes: 12,
        content_markdown: `When Black combines **\`...c6\` AND \`...e6\`** (\`1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6\`), you've reached the **Semi-Slav**—one of chess's sharpest battlegrounds!

### White's Principled Reply: \`5.Bg5!\`
Pinning the f6 knight right away forces Black to choose between ultra-sharp chaos or careful precision:
- **If Black plays \`5...Nbd7 6.e3 Qa5\`** (the tricky **Cambridge Springs** pin attacking \`c3\` and \`g5\`!), stay razor-calm with **\`7.Nd2!\`**.
  - \`7.Nd2!\` defends \`c3\`, unpins the f3 knight, guards \`e4\`, and **completely takes the sting out of Black's threat**!
- **If Black plays \`5...dxc4\`** (Botvinnik Semi-Slav), keep your center active with **\`6.e4! b5 7.e5 h6 8.Bh4 g5\`**—sharp, wild Grandmaster territory! (For calmer club play, **\`5.e3\`** keeps everything solid and positional.)

> **Common Pitfall:** Panicking against \`...Qa5\` pins—knowing **\`7.Nd2!\`** turns Black's queen outing into an awkward target after \`Nb3\`!

**Try This:** Step through *Semi-Slav (5.Bg5)* on the Interactive Board and watch how cleanly **\`7.Nd2!\`** neutralizes \`6...Qa5\`.`,
        key_concepts: [
          {
            term: "Triangle Fortress (...c6 + ...e6)",
            explanation:
              "Super solid over d5, though Black's c8 bishop is once again locked inside temporarily.",
          },
          {
            term: "Cambridge Springs (6...Qa5)",
            explanation:
              "Threatens ...Ne4 and ...Bb4 piling on White's pinned c3 knight.",
          },
          {
            term: "7.Nd2! Refutation",
            explanation:
              "Steps off the pin, guards c3/e4, and sets up Nb3 kicking Black's queen.",
          },
        ],
        check_questions: [
          {
            question: "Against the Semi-Slav (...c6 + ...e6), which sharp move immediately pins Black's f6 knight?",
            options: ["5.Bg5!", "5.a3", "5.h4", "5.g4"],
            correctIndex: 0,
            explanation:
              "5.Bg5! creates immediate central tension and puts Black under real tactical stress.",
          },
          {
            question: "After 5.Bg5 Nbd7 6.e3 Qa5 (Cambridge Springs), what calm knight retreat defuses Black's threat?",
            options: ["7.Nh4", "7.Nd2!", "7.Ng1", "7.Ne5"],
            correctIndex: 1,
            explanation:
              "7.Nd2! unpins cleanly, covers e4 and c4, and protects against ...Ne4 tricks.",
          },
          {
            question: "What calmer alternative to 5.Bg5 keeps White out of wild Botvinnik theory?",
            options: ["5.e3 (leading to Meran/Anti-Meran positional play)", "5.Kd2", "5.Qa4", "5.f3"],
            correctIndex: 0,
            explanation:
              "5.e3 stays super solid, safe, and easy to learn before tackling 5.Bg5 complications.",
          },
        ],
      },
      {
        title: "The Exchange Slav & Keeping Easy Positional Pressure",
        objective:
          "Use the ultra-clean Exchange Slav (3.cxd5 cxd5) when you want a zero-risk, symmetrical squeeze against tricky prep.",
        estimatedMinutes: 10,
        content_markdown: `Not in the mood to memorize 20 moves of Semi-Slav theory? **\`1.d4 d5 2.c4 c6 3.cxd5 cxd5\`** gives you **total peace of mind** and surprisingly strong positional pressure!

### Don't Let Black Copy You Sleepily!
Many opponents assume Exchange Slav = instant draw. Play actively:
1. **\`4.Nc3 Nf6 5.Nf3 Nc6 6.Bf4!\`** — notice **both bishops** stay outside the chain!
2. Aim your pieces toward **\`c7\`**, **\`b5\`**, and the **open c-file** (\`Rc1\`).
3. Keep \`e3\`, \`Bd3\`, \`O-O\`, and wait for Black to slip—if Black carelessly copies \`...Bf5\`, **\`Qb3!\`** suddenly attacks **\`b7\` AND \`d5\` simultaneously!**

> **Common Pitfall:** Allowing Black's queen bishop out safely without checking **\`Qb3!\`** tactics hitting **\`b7\`**!

**Try This:** Anytime your opponent copies your moves symmetrically in the Exchange Slav, immediately check if **\`Qb3\`** double-attacks \`b7\` and \`d5\`!`,
        key_concepts: [
          {
            term: "Double-Threat Qb3!",
            explanation:
              "Once Black moves the c8 bishop away, b7 loses its defender—Qb3 hits both b7 and d5 at once.",
          },
          {
            term: "Zero-Theory Safety",
            explanation:
              "Neutralizes tricky Slav gambits and gives White clean Bf4 + Rc1 initiative.",
          },
          {
            term: "Breaking Symmetry",
            explanation:
              "Winning players break symmetry with active rooks (Rc1) or central knight leaps (Ne5).",
          },
        ],
        check_questions: [
          {
            question: "In the Exchange Slav (3.cxd5 cxd5), once Black develops ...Bf5, which queen move hits TWO targets at once?",
            options: ["Qb3! (hitting b7 and d5)", "Qh5", "Qa4", "Qe2"],
            correctIndex: 0,
            explanation:
              "Just like Caro-Kann traps, leaving b7 undefended invites Qb3 hitting both b7 and d5!",
          },
          {
            question: "What makes 4.Nc3 5.Nf3 6.Bf4 such an appealing practical setup?",
            options: [
              "Zero risky theory while keeping both bishops active and the c-file open",
              "It checkmates on move 8",
              "It sacrifices a rook",
              "It closes the center completely",
            ],
            correctIndex: 0,
            explanation:
              "Clean harmony and active rooks put constant pressure on Black without needing memorization.",
          },
          {
            question: "Which open file should White's rook occupy right after castling?",
            options: ["a-file", "c-file (Rc1)", "g-file", "h-file"],
            correctIndex: 1,
            explanation:
              "c1 points straight at Black's vulnerable queenside and c7 outpost.",
          },
        ],
      },
    ],
  },
  {
    title: "Anti-Gambit Sidelines, Tarrasch IQP & Winning Plans",
    description:
      "Crush tricky sidelines (Albin, Chigorin, Tarrasch) and convert Queen's Gambit space into clean endgame victories.",
    lessons: [
      {
        title: "Crushing the Albin Countergambit (2...e5) & Chigorin (2...Nc6)",
        objective:
          "Dodge the infamous Lasker Trap against the Albin and dismantle 2...Nc6 using principled central play.",
        estimatedMinutes: 11,
        content_markdown: `Against \`1.d4 d5 2.c4\`, aggressive blitz players love springing **\`2...e5\` (Albin Countergambit)**. Here is how to refute it cold while dodging its #1 trap!

### 🚨 Dodge the Lasker Trap (\`4.e3??\`)
- \`1.d4 d5 2.c4 e5 3.dxe5 d4 4.e3?? Bb4+ 5.Bd2 dxe3! 6.Bxb4?? exf2+ 7.Ke2 fxg1=N+!\` — **Black promotes into a knight WITH CHECK!**
- **The Ironclad Cure:** Never play \`4.e3??\`! Play **\`4.Nf3!\`** followed by **\`5.g3!\` and \`6.Bg2!\`**—you stay safely **up a full clean pawn** with a killer fianchetto bishop slashing straight down the long diagonal!

### Neutralizing the Chigorin (\`2...Nc6\`)
Black blocks the c-pawn to pressure \`d4\` directly.
- Meet it simply with **\`3.Nf3\`** (or **\`3.cxd5 Qxd5 4.Nf3\`**) followed by **\`Nc3\`**, gaining huge tempos kicking Black's queen and keeping a rock-solid central majority!

> **Common Pitfall:** Playing \`4.e3??\` on autopilot against \`3...d4\` in the Albin. Remember **\`4.Nf3! + 5.g3!\`**—zero traps, huge advantage!

**Try This:** Drill *Albin Countergambit (5.g3!)* on the Interactive Board so you never fear \`2...e5\` again!`,
        key_concepts: [
          {
            term: "Lasker Trap (4.e3??)",
            explanation:
              "Underpromotion trap (...exf2+ Ke2 fxg1=N+!) catching players who ignore 4.Nf3!.",
          },
          {
            term: "Fianchetto Refutation (g3–Bg2)",
            explanation:
              "Keeps White completely safe while undermining Black's overextended d4 wedge.",
          },
          {
            term: "Punishing Blocked c-Pawns",
            explanation:
              "Against 2...Nc6 (Chigorin), Black blocks its own c-pawn—exploit that with Nf3 + Nc3 + e4!.",
          },
        ],
        check_questions: [
          {
            question: "After 1.d4 d5 2.c4 e5 3.dxe5 d4, what move avoids the Lasker Trap cleanly?",
            options: ["4.e3??", "4.Nf3!", "4.a3", "4.h4"],
            correctIndex: 1,
            explanation:
              "4.Nf3! sidesteps ...Bb4+ tactics completely and sets up the crushing g3–Bg2 fianchetto.",
          },
          {
            question: "What makes the fianchetto bishop on g2 so strong against the Albin?",
            options: [
              "It safely shields White's king while slicing directly across Black's overextended d4 pawn",
              "It gets traded on move 5",
              "It traps White's rook",
              "It stops White from castling",
            ],
            correctIndex: 0,
            explanation:
              "g3-Bg2 renders Black's central wedge weak and keeps White smoothly up a clean pawn.",
          },
          {
            question: "What strategic flaw defines Black's Chigorin Defense (2...Nc6)?",
            options: [
              "The knight blocks Black's c-pawn from challenging White's center",
              "Black loses a rook on move 3",
              "Black cannot castle kingside",
              "It traps the queen on d8",
            ],
            correctIndex: 0,
            explanation:
              "Blocking the c-pawn makes it very hard for Black to keep stable control of the center.",
          },
        ],
      },
      {
        title: "Punishing the Tarrasch Defense (3...c5): Fianchetto vs the IQP",
        objective:
          "Apply the exact IQP blockade-and-trade strategy—now from White's winning side—against 3...c5.",
        estimatedMinutes: 12,
        content_markdown: `Against the **Tarrasch Defense** (\`1.d4 d5 2.c4 e6 3.Nc3 c5\`), Black plays aggressively and volunteers to take on an **Isolated Queen's Pawn (IQP)** on **\`d5\`**.

### Your Rubinstein Killer Setup (\`g3 + Bg2\`)
1. **\`4.cxd5 exd5 5.Nf3 Nc6 6.g3! Nf6 7.Bg2!\`**
2. Look at the **laser beam** aiming straight at Black's lonely **\`d5\` pawn**!
3. **Transfer from your Caro-Kann Panov lesson:** Remember how you beat White's IQP as Black? **Exact same formula—reversed!**
   - **Blockade \`d4\`** with a knight (\`Nd4\`!).
   - **Trade minor pieces** so Black's attacking juice disappears.
   - **Pile rooks and bishops onto \`d5\`** until it simply drops!

> **Common Pitfall:** Allowing Black to push \`...c4\` unchallenged while giving up control of \`d4\`. Lock down **\`d4\`** firmly and let **\`Bg2\`** turn \`d5\` into a permanent endgame target!

**Try This:** Complete *Tarrasch vs IQP (6.g3-Bg2)* in Drill Mode to feel how crushing \`g3-Bg2\` looks on the board!`,
        key_concepts: [
          {
            term: "Tarrasch IQP Siege (g3-Bg2)",
            explanation:
              "Rubinstein's classic fianchetto aiming relentless pressure straight down the h1-a8 diagonal at Black's isolated d5 pawn.",
          },
          {
            term: "d4 Blockade",
            explanation:
              "Planting a knight in front of the IQP stops ...d4 and magnifies Black's weakness.",
          },
          {
            term: "Cross-Course IQP Mastery",
            explanation:
              "Master IQP strategy once and you crush BOTH the Panov (as Black) and the Tarrasch (as White)!",
          },
        ],
        check_questions: [
          {
            question: "Against the Tarrasch Defense (3...c5), what pawn structure flaw does White immediately aim to inflict on Black?",
            options: [
              "An Isolated Queen's Pawn (IQP) on d5",
              "Doubled h-pawns",
              "A backward a-pawn",
              "A passed b-pawn",
            ],
            correctIndex: 0,
            explanation:
              "After cxd5 exd5, Black's d5 pawn loses both pawn neighbors and becomes a prime endgame target.",
          },
          {
            question: "Which diagonal dominates Black's d5 pawn in Rubinstein's 6.g3–7.Bg2 setup?",
            options: ["a1-h8 (h1-a8)", "a2-g8", "c1-h6", "b1-h7"],
            correctIndex: 0,
            explanation:
              "Bg2 fires right down the long diagonal straight onto d5!",
          },
          {
            question: "Does trading minor pieces generally help White (besieger) or Black (IQP owner)?",
            options: [
              "Helps White—kills Black's attacking chances and exposes d5 in the endgame",
              "Helps Black—makes d5 stronger",
              "No effect",
              "Always causes a draw",
            ],
            correctIndex: 0,
            explanation:
              "Fewer pieces means Black can't create compensation, making the isolated d5 pawn fall decisively.",
          },
        ],
      },
      {
        title: "Queen's Gambit Middlegames & Endgames: Converting Space",
        objective:
          "Turn your opening space and structural edge into clean, clinical wins from move 15 onward.",
        estimatedMinutes: 11,
        content_markdown: `You now own a complete, Grandmaster-tested **1.d4 d5 2.c4** weapon! Here is how to convert every quiet +1 positional squeeze into a real win:

### The 3-Step Queen's Gambit Conversion Loop
1. **Deny Counterplay First:** Neutralize Black's freeing breaks (\`...c5\` or \`...e5\`). Keep a lid on Black's cramped pieces!
2. **Create Two Weaknesses:** First fix a weakness (like \`c6\` via **Minority Attack \`b4-b5!\`** or an IQP on \`d5\`), tie Black's pieces down defending it, *then* strike on the **second front** (\`e4!\` or kingside infiltration!).
3. **Improve Your Worst Piece & Centralize the King:** In Queen's Gambit endgames, rooks belong **behind passed pawns** or on the **7th rank**, and kings march straight into the center (\`Kf1-e2-d3\`).

### Final Repertoire Checklist
- **vs QGD (\`2...e6\`):** Classical **\`4.Bg5\`** or Exchange Carlsbad **\`4.cxd5\` + \`b4-b5!\`**
- **vs QGA (\`2...dxc4\`):** Punish \`...b5?\` with **\`4.a4!\` + \`6.Qf3!\`**, or crush calmly with **\`3.Nf3 + 4.e3 + 5.Bxc4\`**
- **vs Slav (\`2...c6\`):** Always stop \`...b5\` with **\`5.a4!\`**
- **vs Albin (\`2...e5\`):** Sidestep Lasker Trap with **\`4.Nf3! + 5.g3-Bg2!\`**
- **vs Tarrasch (\`3...c5\`):** Isolate d5 and siege it with **\`6.g3-Bg2!\`**

> **Common Pitfall:** Rushing tactical sacrifices when you already have a crushing positional grip. Squeeze patiently—errors always appear inside cramped positions!

**Try This:** Go clear **all 8 Queen's Gambit lines** as White in Drill Mode, then check your **Knowledge Net** to see your new **Caro-Kann ↔ Queen's Gambit** transfer bridges lighting up!`,
        key_concepts: [
          {
            term: "Principle of Two Weaknesses",
            explanation:
              "Tie Black down defending one fixed weakness (e.g., c6), then attack a second wing to overwhelm the defenders.",
          },
          {
            term: "Deny Freeing Breaks",
            explanation:
              "Preventing ...c5 or ...e5 keeps Black's pieces tangled and lacking counterplay.",
          },
          {
            term: "Complete 1.d4 Repertoire",
            explanation:
              "Covers QGD, QGA, Slav, Semi-Slav, Albin, Chigorin, and Tarrasch with unified strategic DNA.",
          },
        ],
        check_questions: [
          {
            question: "What does the 'Principle of Two Weaknesses' advise when you already have a slight positional edge?",
            options: [
              "Fix one target to tie defenders down, then open a second target on the opposite front",
              "Trade all pawns into a dead draw",
              "Push your king blindly into check",
              "Sacrifice your queen for a bishop",
            ],
            correctIndex: 0,
            explanation:
              "Two separated weaknesses stretch defenders until one of them inevitably collapses.",
          },
          {
            question: "Which two pawn breaks does White almost always try to restrain against QGD setups?",
            options: ["...a6 and ...h6", "...c5 and ...e5", "...b6 and ...g6", "...f6 and ...a5"],
            correctIndex: 1,
            explanation:
              "Preventing ...c5 and ...e5 keeps Black permanently cramped without freeing counterplay.",
          },
          {
            question: "Against the Slav (4.Nc3 dxc4), QGA (3.e3 b5?), and Albin (3.dxe5 d4), what are the three must-know reflexes?",
            options: [
              "5.a4! vs Slav, 4.a4!/6.Qf3! vs QGA greed, and 4.Nf3!+g3-Bg2 vs Albin",
              "Never play a4 and always play 4.e3?? vs Albin",
              "Ignore c4 permanently",
              "Always allow ...b5!",
            ],
            correctIndex: 0,
            explanation:
              "Those three reflexes alone eliminate virtually every early trap and lock in a massive positional advantage.",
          },
        ],
      },
    ],
  },
];

export const QUEENS_GAMBIT_NEURONS: QueensGambitNeuronSeed[] = [
  {
    label: "Queen's Gambit (1.d4 d5 2.c4)",
    summary: "Premier classical opening offering the c-pawn temporarily to deflect Black's central d5 pawn.",
    category: "concept",
    lessonTitle: "Why Play the Queen's Gambit? Fighting for the Center",
  },
  {
    label: "Trapped c8 Bishop (QGD)",
    summary: "Declining with 2...e6 locks Black's light-squared bishop behind pawns—giving White a lasting positional edge.",
    category: "concept",
    lessonTitle: "Why Play the Queen's Gambit? Fighting for the Center",
  },
  {
    label: "a4! Undermining Lever",
    summary: "Destroys Black's ...b5 attempts to keep the c4 pawn in both QGA and Slav lines.",
    category: "skill",
    lessonTitle: "The Golden Rule: Black Cannot Keep the c4 Pawn",
  },
  {
    label: "QGA Rook Trap (6.Qf3!)",
    summary: "After 3.e3 b5? 4.a4 c6? 5.axb5 cxb5, 6.Qf3! attacks the undefended a8 rook and wins material.",
    category: "concept",
    lessonTitle: "The Famous 3.e3 b5? 4.a4 c6? 5.axb5 cxb5 6.Qf3! Rook Trap",
  },
  {
    label: "Bg5 Before e3 Rule",
    summary: "White develops the c1 bishop actively outside before playing e3 so both bishops dominate.",
    category: "principle",
    lessonTitle: "Piece Harmony: Nc3, Nf3, Bg5 & the e3–Bd3 Engine",
  },
  {
    label: "Classical QGD Pin (4.Bg5)",
    summary: "Signature pin tying Black's f6 knight to the queen and suffocating central counterplay.",
    category: "concept",
    lessonTitle: "The Classical QGD (3.Nc3 Nf6 4.Bg5 Be7): Pinning & Squeezing",
  },
  {
    label: "Elephant Trap (Nxd5??)",
    summary: "Tactical blunder in QGD where ...Nxd5 Bxd8 Bb4+ wins back White's queen leaving Black up a piece.",
    category: "concept",
    lessonTitle: "The Classical QGD (3.Nc3 Nf6 4.Bg5 Be7): Pinning & Squeezing",
  },
  {
    label: "QGD Carlsbad Minority Attack",
    summary: "Using b4-b5! to shatter Black's queenside wall and saddle Black with a backward c6 pawn.",
    category: "skill",
    lessonTitle: "The QGD Exchange (4.cxd5 exd5) & Carlsbad Minority Attack",
  },
  {
    label: "Nge2 + f3-e4! Plan",
    summary: "Flexible QGD Exchange plan launching a central breakthrough while Black focuses on the queenside.",
    category: "principle",
    lessonTitle: "Cracking the Bad c8 Bishop & Central e4! Break",
  },
  {
    label: "QGA 3.Nf3 Control",
    summary: "Safe, principled main line preventing ...e5 while reclaiming c4 smoothly with Bxc4.",
    category: "concept",
    lessonTitle: "QGA Main Line (3.Nf3 Nf6 4.e3): Reclaiming c4 with Tempo",
  },
  {
    label: "Qe2 + Rd1 Battery",
    summary: "Dominates open d-file tension against Black's uncastled queen in QGA setups.",
    category: "skill",
    lessonTitle: "QGA Main Line (3.Nf3 Nf6 4.e3): Reclaiming c4 with Tempo",
  },
  {
    label: "Slav Defense (2...c6)",
    summary: "Black supports d5 with the c-pawn like a Caro-Kann; met by 5.a4! against ...dxc4.",
    category: "concept",
    lessonTitle: "The Slav Defense (2...c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4!)",
  },
  {
    label: "Semi-Slav (5.Bg5)",
    summary: "Sharp triangle defense met by 5.Bg5!; counter Cambridge Springs 6...Qa5 calmly with 7.Nd2!.",
    category: "concept",
    lessonTitle: "The Semi-Slav (4...e6 5.Bg5): Navigating Sharp Ideas",
  },
  {
    label: "Exchange Slav Qb3! Tactic",
    summary: "Double attack targeting both the undefended b7 pawn and d5 once Black develops ...Bf5.",
    category: "skill",
    lessonTitle: "The Exchange Slav & Keeping Easy Positional Pressure",
  },
  {
    label: "Lasker Trap Refutation (4.Nf3!)",
    summary: "Sidesteps the Albin underpromotion trap (4.e3?? ...fxg1=N+) and leads to a winning g3–Bg2 fianchetto.",
    category: "concept",
    lessonTitle: "Crushing the Albin Countergambit (2...e5) & Chigorin (2...Nc6)",
  },
  {
    label: "Tarrasch IQP Siege (g3-Bg2)",
    summary: "Rubinstein's fianchetto targeting Black's isolated d5 pawn down the long diagonal.",
    category: "mental_model",
    lessonTitle: "Punishing the Tarrasch Defense (3...c5): Fianchetto vs the IQP",
  },
  {
    label: "Principle of Two Weaknesses",
    summary: "Fix one target to tie defenders down, then strike a second wing to break through.",
    category: "mental_model",
    lessonTitle: "Queen's Gambit Middlegames & Endgames: Converting Space",
  },
  {
    label: "Restricting ...c5 / ...e5",
    summary: "Preventing Black's freeing central breaks maintains a lasting positional squeeze.",
    category: "principle",
    lessonTitle: "Queen's Gambit Middlegames & Endgames: Converting Space",
  },
];

export const QUEENS_GAMBIT_SYNAPSES: QueensGambitSynapseSeed[] = [
  // Internal Queen's Gambit synapses (19)
  {
    sourceLabel: "Queen's Gambit (1.d4 d5 2.c4)",
    targetLabel: "Trapped c8 Bishop (QGD)",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Declining with 2...e6 solves central tension at the cost of trapping the c8 bishop.",
  },
  {
    sourceLabel: "Queen's Gambit (1.d4 d5 2.c4)",
    targetLabel: "a4! Undermining Lever",
    relation: "application",
    strength: 0.95,
    bridgeExplanation: "4.a4/5.a4 stops Black from ever permanently clinging to the c4 gambit pawn.",
  },
  {
    sourceLabel: "a4! Undermining Lever",
    targetLabel: "QGA Rook Trap (6.Qf3!)",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "4.a4! opens the h1-a8 diagonal so 6.Qf3! skewers the undefended a8 rook.",
  },
  {
    sourceLabel: "Queen's Gambit (1.d4 d5 2.c4)",
    targetLabel: "Bg5 Before e3 Rule",
    relation: "prerequisite",
    strength: 0.92,
    bridgeExplanation: "Develop Bc1 outside before closing the diagonal with e3 for full two-bishop harmony.",
  },
  {
    sourceLabel: "Bg5 Before e3 Rule",
    targetLabel: "Classical QGD Pin (4.Bg5)",
    relation: "application",
    strength: 0.92,
    bridgeExplanation: "4.Bg5 puts maximum pressure on f6 and d5 right away.",
  },
  {
    sourceLabel: "Classical QGD Pin (4.Bg5)",
    targetLabel: "Elephant Trap (Nxd5??)",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Always scan for ...Bb4+ skewers before snatching d5 in the Classical QGD.",
  },
  {
    sourceLabel: "Classical QGD Pin (4.Bg5)",
    targetLabel: "QGD Carlsbad Minority Attack",
    relation: "contrast",
    strength: 0.85,
    bridgeExplanation: "Exchanging on d5 locks a clear Carlsbad Minority Attack structure instead of keeping tension.",
  },
  {
    sourceLabel: "QGD Carlsbad Minority Attack",
    targetLabel: "Nge2 + f3-e4! Plan",
    relation: "contrast",
    strength: 0.88,
    bridgeExplanation: "Switch from b4-b5 queenside play to f3-e4 central breakthroughs when Black leaves the center open.",
  },
  {
    sourceLabel: "QGD Carlsbad Minority Attack",
    targetLabel: "Principle of Two Weaknesses",
    relation: "application",
    strength: 0.92,
    bridgeExplanation: "Fixing c6 ties Black down, setting up the second-front breakthrough.",
  },
  {
    sourceLabel: "Nge2 + f3-e4! Plan",
    targetLabel: "Principle of Two Weaknesses",
    relation: "application",
    strength: 0.88,
    bridgeExplanation: "e4! opens the second front while Black worries about the queenside.",
  },
  {
    sourceLabel: "Queen's Gambit (1.d4 d5 2.c4)",
    targetLabel: "QGA 3.Nf3 Control",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Low-risk reply to 2...dxc4 preventing ...e5 while reclaiming c4 cleanly.",
  },
  {
    sourceLabel: "QGA 3.Nf3 Control",
    targetLabel: "Qe2 + Rd1 Battery",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Follow castling with Qe2 and Rd1 to dominate the open central files.",
  },
  {
    sourceLabel: "a4! Undermining Lever",
    targetLabel: "Slav Defense (2...c6)",
    relation: "application",
    strength: 0.95,
    bridgeExplanation: "5.a4! is the essential antidote against 4...dxc4 in the Slav.",
  },
  {
    sourceLabel: "Slav Defense (2...c6)",
    targetLabel: "Semi-Slav (5.Bg5)",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Adding ...e6 to the Slav creates the sharp Semi-Slav triangle.",
  },
  {
    sourceLabel: "Slav Defense (2...c6)",
    targetLabel: "Exchange Slav Qb3! Tactic",
    relation: "application",
    strength: 0.85,
    bridgeExplanation: "Punishes symmetrical ...Bf5 setups by hitting b7 and d5 simultaneously.",
  },
  {
    sourceLabel: "Queen's Gambit (1.d4 d5 2.c4)",
    targetLabel: "Lasker Trap Refutation (4.Nf3!)",
    relation: "application",
    strength: 0.88,
    bridgeExplanation: "Safe refutation against the tricky Albin Countergambit (2...e5).",
  },
  {
    sourceLabel: "Queen's Gambit (1.d4 d5 2.c4)",
    targetLabel: "Tarrasch IQP Siege (g3-Bg2)",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Isolates Black's d5 pawn and targets it down the long diagonal with Bg2.",
  },
  {
    sourceLabel: "Restricting ...c5 / ...e5",
    targetLabel: "Principle of Two Weaknesses",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Deny Black's freeing breaks first so you have unlimited time to execute your squeeze.",
  },
  {
    sourceLabel: "Trapped c8 Bishop (QGD)",
    targetLabel: "Restricting ...c5 / ...e5",
    relation: "prerequisite",
    strength: 0.88,
    bridgeExplanation: "Stopping ...c5 and ...e5 keeps Black's c8 bishop locked permanently behind pawns.",
  },

  // Cross-course Transfer Bridges straight into Caro-Kann Knowledge Net! (3)
  {
    sourceLabel: "QGD Carlsbad Minority Attack",
    targetLabel: "Carlsbad Minority Attack",
    relation: "analogy",
    strength: 0.98,
    bridgeExplanation: "Exact same Carlsbad pawn skeleton—flipped in color! Now White pushes b4-b5! instead of Black pushing ...b5-b4.",
  },
  {
    sourceLabel: "Tarrasch IQP Siege (g3-Bg2)",
    targetLabel: "Isolated Queen's Pawn (IQP)",
    relation: "application",
    strength: 0.96,
    bridgeExplanation: "Reuses your exact Panov IQP blockade-and-trade strategy, this time besieging Black's d5 pawn as White.",
  },
  {
    sourceLabel: "Trapped c8 Bishop (QGD)",
    targetLabel: "Bad Bishop Principle",
    relation: "analogy",
    strength: 0.95,
    bridgeExplanation: "The exact trapped-bishop problem that the Caro-Kann solves with ...Bf5 before ...e6 is what White exploits in the QGD!",
  },
];
