import type { EdgeRelation, KnowledgeCategory } from "@/types/learning";

export const RUBIK_TOPIC_TITLE = "3x3 Rubik's Cube: Sub-60 CFOP Mastery";

export interface RubikLessonSeed {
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

export interface RubikModuleSeed {
  title: string;
  description: string;
  lessons: RubikLessonSeed[];
}

export interface RubikNeuronSeed {
  label: string;
  summary: string;
  category: KnowledgeCategory;
  lessonTitle: string;
}

export interface RubikSynapseSeed {
  sourceLabel: string;
  targetLabel: string;
  relation: EdgeRelation;
  strength: number;
  bridgeExplanation: string;
}

export const RUBIK_MODULES: RubikModuleSeed[] = [
  {
    title: "Cube Foundations, Notation & Fingertricks",
    description:
      "Get the exact Sub-60 time split blueprint, learn Singmaster move notation cold, and master the 3 speedcubing triggers.",
    lessons: [
      {
        title: "Sub-60 Roadmap: Where Your Seconds Really Go",
        objective:
          "Break a 60-second CFOP solve into exact stage targets so you practice the biggest time-savers first.",
        estimatedMinutes: 9,
        content_markdown: `Breaking **60 seconds** on a 3×3 cube does **NOT** require fast hands or memorizing 78 algorithms! You only need **~1.5 turns per second (TPS)** using efficient **CFOP** (*Cross → F2L → 2-Look OLL → 2-Look PLL*).

### Your Official Sub-60 Split Budget
| Stage | Goal | Target Time | Algs Needed |
| :--- | :--- | :---: | :---: |
| **1. Cross** | 4 white edges on bottom | **≤ 8s** | 0 (intuitive) |
| **2. F2L** | First 2 layers in 4 pairs | **≤ 28s** | 0 (intuitive) |
| **3. 2-Look OLL** | Solid Yellow top | **≤ 12s** | 9 short algs |
| **4. 2-Look PLL** | Solve final layer | **≤ 10s** | 6 algs |
| **TOTAL** | **Full Solve** | **≤ 58s!** | **15 algs total** |

### Why Most Beginners Get Stuck at 90s
1. Solving the Cross on **top**, then flipping the whole cube upside down.
2. Doing **Layer-by-Layer** (corners first, then edges separately = double the moves!).
3. Turning faces with their **whole wrist** instead of index/ring fingertricks.

> **Common Pitfall:** Trying to memorize full 57-alg OLL or full 21-alg PLL before fixing your **F2L and Cross**. F2L is nearly **half of your entire solve time**!

**Try This:** Open the **3×3 Cube Lab & Timer** tab, run one baseline solve on the **WCA Sub-60 Timer**, and record where you stand right now!`,
        key_concepts: [
          {
            term: "CFOP Method",
            explanation:
              "Cross, F2L (First Two Layers), OLL (Orient Last Layer), PLL (Permute Last Layer)—the world-record speedcubing method.",
          },
          {
            term: "Sub-60 Split Budget",
            explanation:
              "8s Cross + 28s F2L + 12s OLL + 10s PLL leaves comfortable margin under 60 seconds at calm turning speed.",
          },
          {
            term: "TPS (Turns Per Second)",
            explanation:
              "Sub-60 only needs ~1.5 turns/sec if you cut pauses—efficiency beats frantic spinning every time.",
          },
        ],
        check_questions: [
          {
            question: "Which stage of a Sub-60 CFOP solve typically takes the largest share of time (~28s)?",
            options: ["Cross", "F2L (First Two Layers)", "2-Look OLL", "2-Look PLL"],
            correctIndex: 1,
            explanation:
              "F2L solves 4 corner-edge pairs simultaneously and accounts for roughly half of a CFOP solve.",
          },
          {
            question: "How many algorithms do you need total for 2-Look OLL + 2-Look PLL?",
            options: ["78 algorithms", "15 algorithms", "100 algorithms", "3 algorithms"],
            correctIndex: 1,
            explanation:
              "Just 9 OLL (3 cross + 6/7 corners) and 6 PLL algs easily take you well below 60—even sub-30!",
          },
          {
            question: "What does the 'O' stand for in CFOP?",
            options: ["Open", "Orient (making the entire top face yellow)", "Opposite", "Optimize"],
            correctIndex: 1,
            explanation:
              "OLL orients all last-layer pieces so yellow stickers point upward before PLL permutes them.",
          },
        ],
      },
      {
        title: "Singmaster Notation & The 3 Master Triggers",
        objective:
          "Read every algorithm instantly using clockwise/prime/double notation and execute Sexy Move, Inverse Sexy, and Sledgehammer.",
        estimatedMinutes: 10,
        content_markdown: `Every Rubik's Cube algorithm is written in **Singmaster Notation**—each letter tells you **which face** to turn while looking straight at that face!

| Letter | Face | Normal | Prime (\`'\`) | Double (\`2\`) |
| :---: | :--- | :--- | :--- | :--- |
| **\`R\`** | Right | Clockwise (up) | Counter-CW (down) | 180° |
| **\`L\`** | Left | Clockwise (down) | Counter-CW (up) | 180° |
| **\`U\`** | Up (Top) | CW (right→left) | CCW (left→right) | 180° |
| **\`F\`** | Front | CW | CCW | 180° |
| **\`D\`** | Down | CW (left→right) | CCW | 180° |
| **\`M\`** | Middle slice | Follows \`L\` (down) | Follows \`R\` (up) | 180° |

### The 3 Triggers Inside Almost EVERY Algorithm
1. **Sexy Move:** \`R U R' U'\` (repeat 6× to return to solved!)
2. **Inverse Sexy:** \`U R U' R'\` (your go-to F2L insert!)
3. **Sledgehammer:** \`R' F R F'\` (inserts pairs *and* flips yellow edges!)

> **Common Pitfall:** Confusing **\`L\`** and **\`R\`** directions! Always picture turning **that face clockwise as if staring right at it** (\`R\` goes UP, \`L\` goes DOWN).

**Try This:** Open the **Algorithm Trainer** tab, select **Sexy Move**, click **Setup Case** / **Auto-Play**, and notice how smoothly \`R U R' U'\` flows!`,
        key_concepts: [
          {
            term: "Prime Move (')",
            explanation:
              "An apostrophe means turn that face 90° counter-clockwise as viewed straight on.",
          },
          {
            term: "Sexy Move (R U R' U')",
            explanation:
              "The single most common 4-move trigger across F2L, 2-Look OLL, and 2-Look PLL.",
          },
          {
            term: "Sledgehammer (R' F R F')",
            explanation:
              "A 4-move trigger that swaps edge orientation—crucial for building the yellow cross while finishing F2L.",
          },
        ],
        check_questions: [
          {
            question: "When looking straight at the cube, which direction does a standard R (Right clockwise) move turn the right face?",
            options: ["Up (toward the back)", "Down (toward you)", "Sideways left", "180 degrees"],
            correctIndex: 0,
            explanation:
              "Viewed from the right side, clockwise lifts the front-right column UP toward the top/back.",
          },
          {
            question: "How many times must you repeat the Sexy Move (R U R' U') from solved to return to solved?",
            options: ["2 times", "4 times", "6 times", "12 times"],
            correctIndex: 2,
            explanation:
              "The Sexy Move has order 6—making it the best fingertrick warmup drill on earth!",
          },
          {
            question: "Which trigger flips top-layer edge orientation while solving pairs?",
            options: ["U2", "Sledgehammer (R' F R F')", "D2", "L2"],
            correctIndex: 1,
            explanation:
              "R' F R F' alters front/top edge orientation cleanly, letting you avoid Dot OLL cases!",
          },
        ],
      },
      {
        title: "Home Grip & Fingertricks: Eliminating Slow Wrist Turns",
        objective:
          "Adopt the modern home grip so U, U', F, F', and M2 flow effortlessly without re-gripping the cube.",
        estimatedMinutes: 9,
        content_markdown: `If you lift your whole hand off the cube to spin the top layer, you waste **0.5 seconds on every single turn**—that's 30+ wasted seconds per solve!

### The Universal Home Grip
- **Left thumb** rests on the front **Green** center/bottom-left; **left index** hovers behind **ULB** ready to flick **\`U'\`**.
- **Right thumb** rests on the front **Green** bottom-right; **right index** hovers behind **URB** ready to flick **\`U\`**!
- **Middle/Ring fingers** stay relaxed behind the back face for **\`U2\` double-flicks** and **\`M2\`**.

### 3 Drills That Double Your Speed in 1 Week
1. **Right-Index \`U\` + Left-Index \`U'\`:** Keep both thumbs glued to the front face while flicking \`U\` / \`U'\` cleanly.
2. **Double-Flick \`U2\`:** Push right index immediately followed by right middle finger—one silky snap!
3. **10× Sexy Move Drill:** Time 6 Sexy Moves on the **WCA Sub-60 Timer**—try to break **4.0 seconds**!

> **Common Pitfall:** Squeezing the cube too tightly with all five fingers! A light fingertip touch lets your wrists glide effortlessly and prevents corner-lockups.

**Try This:** Use **Free Sandbox & Scramble** to test \`R, U, R', U'\` mentally while practicing the physical index-finger flicks on your cube.`,
        key_concepts: [
          {
            term: "Home Grip",
            explanation:
              "Thumbs anchored on the front face with index fingers poised behind the top back corners so U/U' need zero regrips.",
          },
          {
            term: "Double-Flick (U2)",
            explanation:
              "Using index then middle finger in quick succession turns 180° in one fluid motion.",
          },
          {
            term: "Regrip Elimination",
            explanation:
              "Minimizing how often your hands leave the cube cuts pauses far more effectively than spinning frantically.",
          },
        ],
        check_questions: [
          {
            question: "In standard home grip, which finger typically executes a quick U' flick?",
            options: ["Left index finger", "Right pinky", "Left thumb", "Right palm"],
            correctIndex: 0,
            explanation:
              "Flicking the back-left top corner forward with the left index executes U' instantly with zero regrip.",
          },
          {
            question: "Which technique executes U2 fastest and smoothest?",
            options: [
              "Turning the whole arm twice",
              "Double-flicking with index finger immediately followed by middle finger",
              "Setting the cube on a table",
              "Spinning with the thumb",
            ],
            correctIndex: 1,
            explanation:
              "The index→middle double-flick executes 180° top turns in a single wrist-free snap.",
          },
          {
            question: "Why should you hold a speedcube lightly instead of gripping tightly?",
            options: [
              "So pieces fall out easier",
              "So your fingers stay free to flick and the cube corners don't lock up",
              "Because tight grips are illegal in WCA",
              "To make algorithms longer",
            ],
            correctIndex: 1,
            explanation:
              "Relaxed fingertip tension increases corner-cutting smoothness and flicking speed dramatically.",
          },
        ],
      },
    ],
  },
  {
    title: "The White Cross on Bottom (Target: ≤ 8 Seconds)",
    description:
      "Stop flipping your cube! Build a crisp 4-edge White Cross directly on the bottom face using relative BOGR color order.",
    lessons: [
      {
        title: "Why Cross on Bottom Saves 10+ Seconds Instantly",
        objective:
          "Switch permanently from top-cross solving to bottom-cross solving so F2L flows immediately with zero cube flips.",
        estimatedMinutes: 10,
        content_markdown: `If you learned the beginner method, you probably make the **White Cross on Top**—and then flip the entire cube upside down to start Layer 2. That habit destroys your speed for two reasons:
1. You lose **2+ seconds** flipping and re-scanning.
2. You stay **blind** to your first F2L pair while finishing the cross!

### The Sub-60 Rule: White Always Stays on **D (Bottom)**!
- Every single solve starts with **Yellow on Top (\`U\`)** and **White on Bottom (\`D\`)**.
- Put White edges directly down onto the **D face**—now the moment your 4th edge clicks in, your eyes are **already staring straight at the top layer** scanning for your first F2L pair!

### Easy Transition Hack (3 Days to Habit)
If solving White straight on bottom feels awkward for a day or two, **do the Daisy on top temporarily only if stuck**, then immediately try inserting **at least 2 edges directly to bottom** on every solve. Within 3 days, bottom-cross feels completely natural!

> **Common Pitfall:** Solving the cross on White-bottom *and then rotating the whole cube left/right repeatedly* to check the back! Peek gently using **\`U\`** or subtle tilt—never spin 180° unnecessarily.

**Try This:** Practice **5 cross-only solves** today: scramble your cube, solve ONLY the 4 White cross edges on the **bottom**, and stop the timer! Aim for **≤ 8 seconds**.`,
        key_concepts: [
          {
            term: "D-Face Cross",
            explanation:
              "Building the white cross directly on the bottom leaves the top layer wide open for instant F2L lookahead.",
          },
          {
            term: "Zero-Flip Transition",
            explanation:
              "Eliminates the slow x2 cube flip between Cross and F2L, saving seconds on every single solve.",
          },
          {
            term: "Cross-Only Drills",
            explanation:
              "Isolating just the 4 cross edges during practice builds spatial intuition faster than full solves.",
          },
        ],
        check_questions: [
          {
            question: "What is the biggest speed advantage of building the White Cross directly on the bottom (D) face?",
            options: [
              "It eliminates the cube flip and keeps your eyes already watching F2L pieces on top",
              "It reduces the number of edges from 4 to 2",
              "It skips OLL completely",
              "It solves corners automatically",
            ],
            correctIndex: 0,
            explanation:
              "With White on bottom and Yellow on top, the moment your cross ends you transition straight into F2L with zero pause!",
          },
          {
            question: "In standard WCA orientation used in this course, which color sits on the U (Top) face during F2L, OLL, and PLL?",
            options: ["White", "Yellow", "Green", "Red"],
            correctIndex: 1,
            explanation:
              "Keeping White on D (bottom) keeps Yellow consistently on U (top) throughout the entire solve.",
          },
          {
            question: "What is the Sub-60 target time for completing the 4-edge White Cross?",
            options: ["≤ 8 seconds", "≤ 30 seconds", "≤ 45 seconds", "≤ 2 seconds"],
            correctIndex: 0,
            explanation:
              "An 8-second (or faster!) bottom cross sets up an effortless Sub-60 solve.",
          },
        ],
      },
      {
        title: "The BOGR Color Order & Building Relative to Centers",
        objective:
          "Use the BOGR clockwise mnemonic so you can insert all 4 cross edges in any order and align them with a single D turn!",
        estimatedMinutes: 11,
        content_markdown: `Here is the secret that turns a 15-second cross into a **5-second cross**:

> **Stop aligning every cross edge to its exact center one by one!** Build them **relative to each other**, then snap all 4 home with **one final \`D / D' / D2\` turn!**

### Memorize This 4-Letter Clockwise Loop: **BOGR**
Looking down at the **Yellow top** (with White on bottom), moving **clockwise** around the side centers always reads:
**Blue → Orange → Green → Red** (**B-O-G-R**)!
- **Opposite pairs:** Green ↔ Blue, Red ↔ Orange.
- **If Green is in front**, **Red is on the RIGHT**, **Orange is on the LEFT**, and **Blue is in BACK**!

### Why Relative Cross Cuts Move Count in Half
Suppose Red is already solved on the front (1 turn off). Instead of moving Red right first, insert **Green to Red's LEFT** and **Orange across from Red**, then twist the bottom layer **once (\`D\`)** and **ALL FOUR snap perfectly onto their centers simultaneously!**

> **Common Pitfall:** Inserting a white edge upside-down (flips green/white) and pushing \`F2\`. If a cross edge's white sticker faces **sideways**, insert it with **\`F R' D'\`** or move it to the side first!

**Try This:** Say **"Green front, Red right, Orange left, Blue back"** three times until you can picture opposite colors instantaneously!`,
        key_concepts: [
          {
            term: "BOGR Color Order",
            explanation:
              "Clockwise sequence looking at Yellow top: Blue → Orange → Green → Red (with G↔B and R↔O opposite).",
          },
          {
            term: "Relative Cross",
            explanation:
              "Placing cross edges in the right order relative to each other, then aligning all 4 centers with one final D move.",
          },
          {
            term: "Bad Cross Edge",
            explanation:
              "An edge whose white sticker faces sideways requires shifting to an adjacent face before dropping onto D.",
          },
        ],
        check_questions: [
          {
            question: "With White on bottom and Green facing you, which color center sits on the RIGHT (R) face?",
            options: ["Orange", "Red", "Blue", "Yellow"],
            correctIndex: 1,
            explanation:
              "In BOGR order, Green's right neighbor is Red (and opposite is Blue).",
          },
          {
            question: "Why is building a 'relative cross' faster than matching each edge to its center individually?",
            options: [
              "You solve all 4 edges in right order and align them together with a single D turn at the end",
              "It skips inserting two of the white edges",
              "You don't need to match side colors at all",
              "It works only for OLL",
            ],
            correctIndex: 0,
            explanation:
              "Aligning once at the end avoids dozens of wasted D/D' shuffles during the cross.",
          },
          {
            question: "Which color is directly OPPOSITE Orange on a standard Western Rubik's Cube?",
            options: ["Red", "Green", "Blue", "White"],
            correctIndex: 0,
            explanation:
              "Standard opposite pairs are White↔Yellow, Green↔Blue, and Red↔Orange.",
          },
        ],
      },
      {
        title: "Using 15-Second WCA Inspection to Plan 4 Edges",
        objective:
          "Use your pre-solve inspection window methodically to spot 3–4 cross edges before starting the clock.",
        estimatedMinutes: 9,
        content_markdown: `In official WCA competitions (and in our **WCA Sub-60 Timer**!), you get **15 seconds of free inspection** before touching the timer. Never waste it!

### Your 15-Second Inspection Checklist
1. **Seconds 0–3:** Put **White on Bottom** and spot **the easiest edge** (one already solved or 1 move away!).
2. **Seconds 3–10:** Find the remaining **2–3 White edges** and trace in your head where each drops (in ≤ 8 total moves!).
3. **Seconds 10–15:** Close your eyes and double-check **Move 1 and Move 2**—then hit Spacebar and execute cleanly with zero hesitation!

### The "Blind Cross" Super Drill
Start simple: plan just **2 edges** mentally, close your eyes, execute those 2 moves, open and finish! Progress to **3 edges**, then **all 4 edges**!

> **Common Pitfall:** Picking up the cube, starting the timer after 1 second, and frantically searching for white pieces *on the clock*. Use the full 15 seconds calmly!

**Try This:** Click the **15s Inspection** button in our **WCA Sub-60 Timer** tab before your next 3 solves and try planning at least **2–3 edges** first!`,
        key_concepts: [
          {
            term: "15-Second Inspection",
            explanation:
              "Free pre-solve planning time to trace White cross moves before starting the stopwatch.",
          },
          {
            term: "8-Move Cross Law",
            explanation:
              "Every single 3×3 Rubik's Cube scramble can have its White Cross solved in 8 moves or fewer!",
          },
          {
            term: "Blind Cross Practice",
            explanation:
              "Executing your planned cross moves eyes-closed builds mental tracking and frees eyes for F2L.",
          },
        ],
        check_questions: [
          {
            question: "What is the maximum number of moves needed to solve ANY valid 3×3 White Cross?",
            options: ["4 moves", "8 moves", "20 moves", "35 moves"],
            correctIndex: 1,
            explanation:
              "Mathematically, 99.9% of crosses take 6–7 moves, and EVERY possible scramble can be solved in ≤ 8 moves!",
          },
          {
            question: "What should you focus on FIRST during the 15-second inspection?",
            options: [
              "Trying to plan PLL",
              "Putting White on bottom and finding the easiest White cross edges",
              "Spinning the cube randomly",
              "Starting the timer immediately",
            ],
            correctIndex: 1,
            explanation:
              "Calmly locating all 4 cross edges and visualizing your first 2–3 moves eliminates opening pauses.",
          },
          {
            question: "How does planning the cross blind help your F2L time?",
            options: [
              "Once cross moves are on autopilot, your eyes can immediately scan for your first F2L corner-edge pair",
              "It prevents OLL from appearing",
              "It skips two F2L slots",
              "It makes the cube softer",
            ],
            correctIndex: 0,
            explanation:
              "Freeing your vision from the cross makes the Cross→F2L transition completely seamless!",
          },
        ],
      },
    ],
  },
  {
    title: "Intuitive F2L — First Two Layers (Target: ≤ 28 Seconds)",
    description:
      "Replace slow Layer-by-Layer forever by pairing each white corner with its matching edge in just 3 simple intuitive rules.",
    lessons: [
      {
        title: "Why Intuitive F2L Replaces Layer-by-Layer Forever",
        objective:
          "Understand the core pairing logic behind solving 1 corner + 1 edge together in ~7 moves per slot.",
        estimatedMinutes: 10,
        content_markdown: `In the beginner method, you solve 4 white corners first—then **kick them back out** 4 times to insert the middle edges! **Intuitive F2L** stops that madness by joining each **white corner + matching middle edge into a 1×2 block**, then dropping them into their slot **together**!

### Zero Memorization Needed!
Every single F2L pair (there are 4 slots around your White Cross) boils down to two actions:
1. Bring **both pieces** (one corner containing White + its matching non-yellow edge) into the **top layer (\`U\`)**.
2. Pair them into **one of the 3 Fundamental Cases** (next lesson!) and drop them neatly into their matching bottom slot!

### Average Move Count Comparison
- **Beginner Layer-by-Layer:** ~65 moves for first 2 layers.
- **Intuitive F2L:** ~28–32 moves total (**less than half!**).

> **Common Pitfall:** Getting discouraged if your times jump from 55s to 75s on Day 1 of F2L—that is **100% normal**! Stick with it for 3–5 days and your brain will unlock huge speed drops down to 35–45s!

**Try This:** Find **one** white corner in your top layer and its matching edge (same two side colors, NO yellow!), and practice *just bringing both cleanly to the top layer*.`,
        key_concepts: [
          {
            term: "F2L Pair (1×2 Block)",
            explanation:
              "A white corner combined with its matching non-yellow middle edge, solved directly into its corner slot together.",
          },
          {
            term: "Top-Layer Workspace",
            explanation:
              "Keeping the working pair on the U layer protects already-solved bottom slots during pairing.",
          },
          {
            term: "Temporary Time Dip",
            explanation:
              "Expect a brief slowdown while switching from Layer-by-Layer to F2L—it breaks the 60s ceiling permanently.",
          },
        ],
        check_questions: [
          {
            question: "What does an F2L pair consist of?",
            options: [
              "Any two yellow pieces",
              "A white corner and its matching non-yellow middle edge",
              "Two white cross edges",
              "An opposite corner pair",
            ],
            correctIndex: 1,
            explanation:
              "Each F2L pair matches a corner carrying White + 2 colors (e.g., Green/Red) with the exact Green/Red edge.",
          },
          {
            question: "Why is F2L dramatically faster than the beginner Layer-by-Layer method?",
            options: [
              "It skips the White Cross",
              "It solves each corner and its edge together in one shot (~30 moves vs ~65 moves)",
              "It only solves 3 of the 4 slots",
              "It requires zero cube turning",
            ],
            correctIndex: 1,
            explanation:
              "Pairing corner + edge eliminates repeating the same corner kicks 4 times over.",
          },
          {
            question: "Where should both pieces of an F2L pair ideally sit before you join them?",
            options: ["In the U (top) layer", "Hidden inside the D layer", "On the Back-Bottom", "Doesn't matter"],
            correctIndex: 0,
            explanation:
              "Working in the U layer gives you full visibility and avoids breaking already-solved slots.",
          },
        ],
      },
      {
        title: "The 3 Fundamental F2L Cases (Side-Match, Opposite, White Up)",
        objective:
          "Recognize and solve ALL 41 F2L cases intuitively by reducing every position to just 3 patterns.",
        estimatedMinutes: 13,
        content_markdown: `Do NOT memorize 41 F2L algorithms! Every single pair in the top layer reduces to **just 3 effortless rules** (holding the target slot at **Front-Right**):

### Case 1: Top Colors **OPPOSITE** (Ready-to-Pair!)
- Corner has **White facing side**, Edge top color is **different** from Corner top color (e.g., Corner top Red, Edge top Green).
- **Magic Insert:** Line them up across the corner's home color and drop straight in using **\`U R U' R'\`** (or **\`R U R'\`**)!

### Case 2: Top Colors **MATCH** (Hide Corner, Slide Edge!)
- Both top stickers are the **same color** (e.g., both Red) and White faces the side!
- **Magic Formula:**
  1. **Hide the white corner** safely down into the front/side slot.
  2. **Slide the matching edge** right next to the corner on top (\`U\` / \`U'\`).
  3. **Pull the corner back up** — boom, **instant paired block!**
  4. Insert with **\`U R U' R'\`** (or mirror)!

### Case 3: **White Facing UP** on the Corner
- Look at the **Edge's side color**, line that edge up directly over its **matching center**, then **roll the edge away** while bringing **White Corner right on top of it**!
- Boom—paired block ready to drop in!

> **Common Pitfall:** Trying to pair two pieces **on top of an already-solved slot**! When you hide a corner down in Case 2, always hide it into an **EMPTY (unsolved) slot** so you never break your previous work!

**Try This:** Repeat **Case 1, Case 2, and Case 3** slowly in front-right until you can name which of the 3 cases you see within **1 second**!`,
        key_concepts: [
          {
            term: "Case 1 (Opposite Top)",
            explanation:
              "When White faces sideways and corner/edge top colors differ, they pair instantly via a 3-move insert (R U R' or U R U' R').",
          },
          {
            term: "Case 2 (Same Top — Hide & Slide)",
            explanation:
              "Hide the corner into an unsolved slot, slide the edge away/next to it, then lift the pair back up cleanly.",
          },
          {
            term: "Case 3 (White Up)",
            explanation:
              "Match the edge's side sticker to its center, roll it down away from the corner, align the corner on top, and lift!",
          },
        ],
        check_questions: [
          {
            question: "In Case 2 (White faces sideways, top stickers MATCH the same color), what is the intuitive trick?",
            options: [
              "Hide the corner safely into an unsolved slot, slide the edge next to it, and lift the completed pair",
              "Restart the White Cross",
              "Run Y-Perm twice",
              "Flip the cube upside down",
            ],
            correctIndex: 0,
            explanation:
              "Hiding the corner freezes it while the U layer moves the matching edge cleanly into pairing position.",
          },
          {
            question: "In Case 3 (White sticker on the corner faces straight UP), what do you align first?",
            options: [
              "Match the edge's side sticker to its matching side center",
              "Match the yellow center to the white center",
              "Put the corner in the back-left slot",
              "Turn the D layer 3 times",
            ],
            correctIndex: 0,
            explanation:
              "Matching the edge to its own center guarantees it pairs cleanly when you roll the White corner on top of it.",
          },
          {
            question: "When dropping a corner into a slot during Case 2 pairing, which slot must you use?",
            options: [
              "An already-solved F2L slot",
              "An EMPTY (unsolved) slot so you don't break finished pairs",
              "The center piece",
              "The Yellow face",
            ],
            correctIndex: 1,
            explanation:
              "Hiding inside an empty slot avoids kicking out finished F2L blocks!",
          },
        ],
      },
      {
        title: "Splitting Stuck Pairs & Using Empty Slots Smartly",
        objective:
          "Handle trapped pieces inside bottom slots and split awkward stuck pairs cleanly without losing flow.",
        estimatedMinutes: 10,
        content_markdown: `What if a corner and edge are **stuck together incorrectly** in the top layer—or buried in the **wrong bottom slot**?

### 1. Splitting an Awkward Stuck Pair
Position the stuck pair cleanly over your **front-right unsolved slot**, lift it up with **\`R U R'\`** (putting a gap between them!), or **hide the corner down while pushing the edge away with \`U2\`**! Instantly, they split cleanly into **Case 1 or Case 2**!

### 2. Free Empty-Slot Magic!
If you have solved only 1 or 2 pairs, **use your remaining unsolved slots as free parking garages!**
- Need to rescue a trapped edge from the back-left? Pop it out with **\`L' U L\`** directly into the U layer.
- Always **solve the back slots early** when easy—leaving your **front slots open** makes spotting the final 2 pairs way easier!

> **Common Pitfall:** Rotating the cube 4 times during F2L! Every extra cube rotation costs **~1.5 seconds**. Learn to insert cleanly into the **back-right (\`R' U' R\`)** slot without rotating!

**Try This:** During your next 5 solves, challenge yourself to **insert at least 1 pair into a back slot (\`BR\` or \`BL\`) without rotating the cube**!`,
        key_concepts: [
          {
            term: "Splitting Stuck Pairs",
            explanation:
              "Drop the corner into an empty slot and kick the edge away with U/U2 to convert any weird case into Case 1 or 2.",
          },
          {
            term: "Solving Back Slots First",
            explanation:
              "Filling back slots early leaves your final pairs in plain sight right at the front of the cube.",
          },
          {
            term: "Rotation Discipline",
            explanation:
              "Aim for at most 1–2 cube rotations across all 4 F2L pairs combined.",
          },
        ],
        check_questions: [
          {
            question: "Why do fast speedcubers try to fill the BACK F2L slots before the FRONT slots whenever possible?",
            options: [
              "To keep all remaining unsolved pieces easily visible right in the front",
              "Because back slots are worth extra points",
              "Because front slots are illegal to solve first",
              "To make the cross fall apart",
            ],
            correctIndex: 0,
            explanation:
              "Empty front slots let you scan remaining pairs smoothly with zero peeking or spinning!",
          },
          {
            question: "How do you split a corner and edge that are stuck together incorrectly on top?",
            options: [
              "Drop the corner down into an empty slot and move the edge away on the U layer",
              "Repeat H-Perm 3 times",
              "Unscrew the center cap",
              "Do D2 twice",
            ],
            correctIndex: 0,
            explanation:
              "Splitting with a corner drop instantly converts awkward blocks into friendly Case 1/2 setups.",
          },
          {
            question: "Roughly how many full cube rotations should you aim for across ALL 4 F2L pairs combined?",
            options: ["10–12 rotations", "At most 1–2 rotations", "20 rotations", "Exactly 6"],
            correctIndex: 1,
            explanation:
              "Cutting needless rotations is one of the fastest ways to drop from 70s straight into sub-45!",
          },
        ],
      },
    ],
  },
  {
    title: "2-Look OLL — Yellow Top in 9 Algs (Target: ≤ 12 Seconds)",
    description:
      "Turn any messy Yellow top solid in two tiny looks: Cross first (Line / L-Shape / Dot), then orient the 4 corners.",
    lessons: [
      {
        title: "OLL Step 1: Yellow Cross from Dot, L-Shape & Line",
        objective:
          "Build the complete Yellow Cross in 1–2 seconds using just TWO short triggers: F (Sexy) F' and f (Sexy) f'.",
        estimatedMinutes: 10,
        content_markdown: `The moment your first 2 layers are done, **ignore the side colors** and stare ONLY at **Yellow stickers on top (\`U\`)**.

In **2-Look OLL Step 1**, you make a **Yellow Cross** using **ONLY ONE ALGORITHM** (in two variations!):

| Pattern | How to Hold It | Algorithm |
| :--- | :--- | :--- |
| **Horizontal Line** | Flat left-to-right across middle | **\`F (R U R' U') F'\`** |
| **L-Shape (9 o'clock)** | Top-left & back/right—pointing **front-right**! | **\`f (R U R' U') f'\`** *(wide \`f\` = 2 front layers!)* |
| **Dot (no yellow edges)** | Any angle! | Do **Line**, then **L-Shape**! |

### Crazy Memory Trick
- **Normal \`F\`** solves the **Line**!
- **Wide \`f\`** (grab 2 layers!) solves the **L-Shape**!
- **Dot?** Just do **Line** → instantly turns into **L-Shape** → do **L-Shape** → **Cross done!**

> **Common Pitfall:** Holding the L-Shape pointing the **wrong way**—for \`f (R U R' U') f'\`, the **two yellow edge arms** point **down-right (Front + Right)**! Wait—double-check on our **3D Algorithm Trainer** (\`OLL Cross: L-Shape\` → **Setup Case**)! Seeing the exact yellow arms live cements it forever!

**Try This:** Open **OLL Cross: Line** and **OLL Cross: L-Shape** in the **Algorithm Trainer** tab, click **Setup Case**, and watch the Top-Layer Collar Ring verify the exact orientation!`,
        key_concepts: [
          {
            term: "Line Alg (F Sexy F')",
            explanation:
              "Standard front move + Sexy Move + undo F' flips the left/right edges into a yellow cross.",
          },
          {
            term: "Wide-f L-Shape Alg (f Sexy f')",
            explanation:
              "Same Sexy Move wrapped in 2-layer wide f/f' turns solves L-Shape in one step instead of two!",
          },
          {
            term: "Dot Transition",
            explanation:
              "Running Line followed by L-Shape guarantees a Yellow Cross from zero edges in ~3 seconds.",
          },
        ],
        check_questions: [
          {
            question: "Which algorithm turns a horizontal Yellow Line directly into a Yellow Cross?",
            options: ["F (R U R' U') F'", "M2 U M2 U2 M2 U M2", "R U R' U R U2 R'", "D2"],
            correctIndex: 0,
            explanation:
              "Wrapping one Sexy Move inside F ... F' solves the horizontal Yellow Line cleanly.",
          },
          {
            question: "What does the lowercase 'f' mean in the L-Shape algorithm f (R U R' U') f'?",
            options: [
              "Turn the front face super fast",
              "Wide move: turn the front TWO layers together (F + middle S slice)",
              "Turn the back face instead",
              "Flip the cube upside down",
            ],
            correctIndex: 1,
            explanation:
              "Lowercase letters denote wide turns grabbing two adjacent layers together.",
          },
          {
            question: "If you see a Dot case (only the yellow center up), how do you solve the cross with these two algs?",
            options: [
              "Do Line alg, turn to align L-Shape, then do wide-f L-Shape alg",
              "Repeat Sune 6 times",
              "Reset the cube",
              "Run Ua-Perm twice",
            ],
            correctIndex: 0,
            explanation:
              "Line + L-Shape takes you smoothly from Dot → L-Shape → Cross in seconds!",
          },
        ],
      },
      {
        title: "OLL Step 2: Sune, Antisune & The 7 Corner Patterns",
        objective:
          "Orient the 4 Yellow corners cleanly—starting with Sune & Antisune, then expanding to H and Pi.",
        estimatedMinutes: 12,
        content_markdown: `Once your **Yellow Cross** is built, there are only **7 possible corner cases**—and **Sune alone can solve every single one of them!** (Then learning **Antisune, H, and Pi** cuts it straight to 1 quick algorithm!)

### Your Core 4 Corner Algorithms
1. **Sune (Fish pointing bottom-left, front-right yellow facing you/right):**
   **\`R U R' U R U2 R'\`**
2. **Antisune (Reverse fish):**
   **\`R U2 R' U' R U' R'\`**
3. **H (Double headlights — front AND back):**
   **\`R U R' U R U' R' U R U2 R'\`** *(literally 2 connected Sunes!)*
4. **Pi (Headlights on LEFT, opposite stickers on RIGHT):**
   **\`R U2 R2 U' R2 U' R2 U2 R\`**

### Emergency Backup Rule
Forget a corner alg mid-solve? **Just do Sune!**
- Put a **yellow sticker facing you on front-left** (or bottom-left fish!) and run **Sune**—within 1–2 Sunes you'll land straight back onto Sune/Antisune and finish **every time**!

> **Common Pitfall:** Confusing **Sune** vs **Antisune**! Check the **front-right top corner**: in **Sune**, look at the yellow sticker pointing away/sideways vs **facing straight at you**—test both side-by-side inside our **Algorithm Trainer**!

**Try This:** Click **OLL Corner: Sune** and **OLL Corner: Pi** in the **Algorithm Trainer** tab, hit **Setup Case**, and trace each move on the 3D Isometric Cube!`,
        key_concepts: [
          {
            term: "Sune (R U R' U R U2 R')",
            explanation:
              "Fastest, most famous speedcubing algorithm—essential both as a direct solver and universal fallback!",
          },
          {
            term: "Antisune Mirror",
            explanation:
              "Exact reverse of Sune; cuts corner-orientation time in half whenever the reverse fish appears.",
          },
          {
            term: "Headlights Recognition",
            explanation:
              "Spotting pairs of matching yellow stickers facing the same side lets you identify H and Pi in under 0.3 seconds.",
          },
        ],
        check_questions: [
          {
            question: "Which 7-move algorithm is the cornerstone of 2-Look OLL corner orientation?",
            options: ["T-Perm", "Sune (R U R' U R U2 R')", "H-Perm", "Ua-Perm"],
            correctIndex: 1,
            explanation:
              "Sune is lightning fast and can even solve all 7 cross-corner cases if you forget another alg.",
          },
          {
            question: "How do you recognize the H-OLL corner case quickly?",
            options: [
              "Yellow cross with 2 headlights on front AND 2 headlights on back",
              "Yellow dot in the center",
              "Solid yellow face",
              "Only 1 yellow sticker on top",
            ],
            correctIndex: 0,
            explanation:
              "Two opposite headlight pairs (front & back) signal H—solved instantly with Double Sune!",
          },
          {
            question: "Which algorithm is simply the exact reverse of Sune?",
            options: ["Antisune (R U2 R' U' R U' R')", "Y-Perm", "Z-Perm", "Sledgehammer"],
            correctIndex: 0,
            explanation:
              "Learning Sune and Antisune as a mirrored pair gives instant recognition from both angles.",
          },
        ],
      },
      {
        title: "Fast OLL Recognition Without Cube Rotations (AUF)",
        objective:
          "Align every last-layer pattern using quick U/U'/U2 flicks instead of slow full-cube rotations.",
        estimatedMinutes: 9,
        content_markdown: `This single habit easily shaves **5 full seconds** off your OLL + PLL!

### The Golden Last-Layer Rule: **Use AUF (Adjust U Face), NEVER Rotate!**
When F2L finishes, instead of turning the whole cube to line up your Line, L-Shape, or Sune:
- **Flick the top layer (\`U\`, \`U'\`, or \`U2\`)!**
- Keep **White glued to D** and your **thumbs anchored on the front face**!

### Quick Pattern Check Routine
1. Peek **top (\`U\`)** first: Cross already done? Skip Step 1!
2. If not: **Line** or **L-Shape**? Flick \`U/U'\` once → fire \`F/f Sexy F'/f'\`.
3. Immediately scan the **front-left & front-right stickers** for **headlights** or **fish** → flick \`U/U'\` once → fire your corner alg!

> **Common Pitfall:** Picking up and spinning the entire cube after every F2L pair just to look at the back! Learn **2-sided recognition** (checking Front + Right only) and let \`U\` moves bring every alg into position!

**Try This:** Play **Algorithm Trainer → Auto-Play** on \`H-OLL\` and \`Pi-OLL\` while keeping your eyes fixed on how the **Top-Layer Collar Ring** changes around the yellow cross.`,
        key_concepts: [
          {
            term: "AUF (Adjust U Face)",
            explanation:
              "Turning only the top layer (U/U'/U2) to line up an algorithm instead of rotating the whole cube.",
          },
          {
            term: "Zero-Rotation Last Layer",
            explanation:
              "Keeping the cube stationary during OLL and PLL keeps your home grip ready for instant execution.",
          },
          {
            term: "2-Sided Scanning",
            explanation:
              "Reading just the Front and Right faces plus U determines almost every 2-Look OLL case instantaneously.",
          },
        ],
        check_questions: [
          {
            question: "What does AUF stand for in speedcubing?",
            options: [
              "Always Use Fingertricks",
              "Adjust U Face (flicking U/U'/U2 to align an algorithm or finish the solve)",
              "Apply Under-Flip",
              "Alternating Up-Front",
            ],
            correctIndex: 1,
            explanation:
              "AUF avoids slow cube rotations by aligning the last layer solely with fast U-layer flicks.",
          },
          {
            question: "Instead of rotating the whole cube to line up a Line or Sune case, what should you do?",
            options: [
              "Flick U, U', or U2",
              "Rotate twice horizontally",
              "Flip White to top",
              "Put the cube down",
            ],
            correctIndex: 0,
            explanation:
              "U flicks preserve your home grip and save ~1–2 seconds on every single OLL step!",
          },
          {
            question: "What is the Sub-60 time target for the entire 2-Look OLL stage?",
            options: ["≤ 35 seconds", "≤ 12 seconds", "≤ 50 seconds", "≤ 1 second"],
            correctIndex: 1,
            explanation:
              "Two short looks plus smooth AUF puts OLL comfortably under 12 seconds.",
          },
        ],
      },
    ],
  },
  {
    title: "2-Look PLL & Breaking 60 Seconds (Target: ≤ 10 Seconds)",
    description:
      "Finish every solve explosively with T-Perm, Y-Perm, Ua/Ub, H, and Z-Perm—plus your daily Sub-60 training plan.",
    lessons: [
      {
        title: "PLL Step 1: Headlights & Corner Swaps (T-Perm & Y-Perm)",
        objective:
          "Solve all 4 last-layer corners in one look by spotting headlights (T-Perm) vs no headlights (Y-Perm).",
        estimatedMinutes: 11,
        content_markdown: `Your top face is solid **Yellow**! Now **2-Look PLL Step 1** puts all **4 corners** into their correct spots using **JUST 2 ALGORITHMS**:

### Look ONLY for **Headlights** (two matching side corner colors on one face!)
| What You See | Alignment | Algorithm |
| :--- | :--- | :--- |
| **1 set of headlights** | Put headlights on the **LEFT**! | **T-Perm:** \`R U R' U' R' F R2 U' R' U' R U R' F'\` |
| **NO headlights anywhere** | Any angle! | **Y-Perm:** \`F R U' R' U' R U R' F' R U R' U' R' F R F'\` |
| **Headlights on ALL 4 sides** | Done! Skip straight to Step 2! | *(0 moves!)* |

### Chunking Makes Both Algs Effortless!
- **T-Perm:** \`(R U R' U')\` *(Sexy!)* + \`R' F R2\` + \`U' R' U'\` + \`R U R' F'\`
- **Y-Perm:** \`F (R U' R' U') (R U R' F')\` + **\`(Sexy Move) (Sledgehammer)\`**!

> **Common Pitfall:** Putting headlights on the **front** or **right** before T-Perm! For T-Perm, headlights ALWAYS go on the **LEFT** so the two RIGHT corners swap cleanly!

**Try This:** Open **PLL Corners: T-Perm** and **Y-Perm** in the **Algorithm Trainer**, click **Setup Case**, and step through the chunks one by one.`,
        key_concepts: [
          {
            term: "Headlights Pattern",
            explanation:
              "Two corners on the same side face sharing the same side color—the instant cue for T-Perm (left) vs already solved.",
          },
          {
            term: "T-Perm (Adjacent Swap)",
            explanation:
              "Swaps the two RIGHT corners cleanly when headlights sit on the LEFT.",
          },
          {
            term: "Y-Perm (Diagonal Swap)",
            explanation:
              "Used when zero headlights exist on any side; ends cleanly with Sexy Move + Sledgehammer.",
          },
        ],
        check_questions: [
          {
            question: "When you have ONE pair of headlights in 2-Look PLL Step 1, where must you align them before executing T-Perm?",
            options: ["On the LEFT side", "On the RIGHT side", "On the bottom", "Upside down"],
            correctIndex: 0,
            explanation:
              "T-Perm preserves the left headlights and swaps the two right-side corners.",
          },
          {
            question: "If NONE of the 4 sides show headlights after OLL, which algorithm swaps the diagonal corners?",
            options: ["Ua-Perm", "Y-Perm", "H-Perm", "Line Cross"],
            correctIndex: 1,
            explanation:
              "Zero headlights always indicates a diagonal corner swap—solved in one shot with Y-Perm!",
          },
          {
            question: "Which two triggers form the entire second half of Y-Perm?",
            options: [
              "Sexy Move + Sledgehammer",
              "Double U2 + D2",
              "Two L-Shapes",
              "H-Perm + M2",
            ],
            correctIndex: 0,
            explanation:
              "Breaking Y-Perm into chunks makes the last 8 moves instant muscle memory: (R U R' U') (R' F R F')!",
          },
        ],
      },
      {
        title: "PLL Step 2: The 4 Edge Cycles (Ua, Ub, H & Z-Perm)",
        objective:
          "Recognize and execute the 4 final edge swaps to finish every single solve explosively!",
        estimatedMinutes: 11,
        content_markdown: `All 4 corners are solved! Now **ONLY the 4 top edges** remain—just **4 tiny cases**:

| Pattern | Alignment | Algorithm |
| :--- | :--- | :--- |
| **1 solved bar, front→left? (CCW)** | Solved bar in **BACK** | **Ua-Perm:** \`R U' R U R U R U' R' U' R2\` |
| **1 solved bar, front→right? (CW)** | Solved bar in **BACK** | **Ub-Perm:** \`R2 U R U R' U' R' U' R' U R'\` |
| **Opposite checkerboard colors** | Any angle | **H-Perm:** \`M2 U M2 U2 M2 U M2\` |
| **Adjacent color pairs** | Hold swapping pair **F & R** | **Z-Perm:** \`M' U M2 U M2 U M' U2 M2\` |

### Instant Color-Check Trick (Ua vs Ub)
With the **solved bar in BACK**, peek at the **FRONT edge sticker**:
- Does it match the **LEFT** corner color? It needs to travel **right→left (CCW)** → **Ua-Perm**!
- Does it match the **RIGHT** corner color? → **Ub-Perm**!

*(Finish every solve with one crisp **AUF** (\`U\`/\`U'\`/\`U2\`) to snap the cube completely solved!)*

> **Common Pitfall:** Forgetting whether **M'** goes up or down during Z-Perm! Remember **M** follows **L** (down), so **M'** goes **UP** (toward the back)!

**Try This:** Test **H-Perm**, **Z-Perm**, **Ua-Perm**, and **Ub-Perm** inside the **Algorithm Trainer** right now and watch the Top-Layer Collar Ring confirm every edge swap!`,
        key_concepts: [
          {
            term: "Ua / Ub 3-Edge Cycles",
            explanation:
              "Fast all-R/U edge cycles with the solved 3-sticker bar held in the back.",
          },
          {
            term: "H-Perm (M2 U M2 U2 M2 U M2)",
            explanation:
              "Swaps opposite edges cleanly—one of the fastest and most satisfying PLLs in cubing!",
          },
          {
            term: "Z-Perm (Adjacent Swap)",
            explanation:
              "Swaps front↔right and back↔left edges using slick M' + M2 slice flicks.",
          },
        ],
        check_questions: [
          {
            question: "For both Ua-Perm and Ub-Perm, where should the completely solved side bar be placed?",
            options: ["In the BACK (B face)", "On the LEFT", "On the BOTTOM", "In the FRONT"],
            correctIndex: 0,
            explanation:
              "Holding the solved bar in back keeps the 3 cycling edges right in front of you.",
          },
          {
            question: "Which super-fast M-slice algorithm swaps OPPOSITE edges (F↔B and L↔R)?",
            options: ["Z-Perm", "H-Perm (M2 U M2 U2 M2 U M2)", "T-Perm", "Antisune"],
            correctIndex: 1,
            explanation:
              "H-Perm alternates M2 and U/U2 moves to swap both opposite edge pairs symmetrically!",
          },
          {
            question: "In Singmaster notation, which direction does M' move the middle slice?",
            options: ["Up (toward back, like R)", "Down (toward front, like L)", "Sideways left", "Clockwise"],
            correctIndex: 0,
            explanation:
              "Since M follows L (down), M' pushes the middle slice UP in the R direction!",
          },
        ],
      },
      {
        title: "Sub-60 Practice Plan: Slow Turning, Lookahead & Timed Splits",
        objective:
          "Follow a proven 15-minute daily routine to smash 60 seconds and keep pushing toward Sub-30!",
        estimatedMinutes: 10,
        content_markdown: `You now have **100% of the tools** to break 60 seconds—and even 30 seconds! Follow this **15-minute daily plan** for just 2 weeks:

### The 15-Minute Sub-60 Routine
1. **3 min — Algorithm Warmup:** Run **Sune**, **T-Perm**, **Ua**, **Ub**, and **H-Perm** 3× each using the **Algorithm Trainer**.
2. **4 min — Cross-Only & Slow F2L:** Do 5 solves where you turn **deliberately slowly**—your ONLY rule is **never pause!** Watching the *next* F2L pair while finishing the current one (*Lookahead*) kills half your pauses!
3. **8 min — Timed Ao5 on the WCA Sub-60 Timer:** Do 5 clean solves using **15s Inspection** and track your **Average of 5 (Ao5)**!

### Signs You're Ready for Sub-30 Next
- Your Cross consistently finishes in **≤ 5 seconds**.
- You stop pausing between F2L pairs.
- You know all **6 PLL** + **9 OLL** algs purely by muscle memory with zero thinking!

> **Common Pitfall:** Only doing mindless fast timed solves! **Slow turning with zero pauses** beats frantic speed-spamming every single time.

**Try This:** Jump to the **WCA Sub-60 Timer** tab right now, click **15s Inspection**, and log your first **Average of 5 (Ao5)**!`,
        key_concepts: [
          {
            term: "Slow Turning & Lookahead",
            explanation:
              "Slowing your hands slightly so your eyes can track the next pair eliminates costly dead pauses.",
          },
          {
            term: "Ao5 (Average of 5)",
            explanation:
              "Official WCA metric: take 5 consecutive solves, drop the single best and single worst, and average the middle 3.",
          },
          {
            term: "Deliberate Practice Split",
            explanation:
              "Mixing short warmup algs, untimed lookahead solves, and focused Ao5 sets accelerates progress 3× faster.",
          },
        ],
        check_questions: [
          {
            question: "How is an official WCA Average of 5 (Ao5) calculated?",
            options: [
              "Average all 5 solves directly",
              "Drop the single fastest and single slowest solve, then average the middle 3",
              "Keep only the single fastest solve",
              "Add all 5 solves together",
            ],
            correctIndex: 1,
            explanation:
              "Trimming the best and worst outlier gives the truest picture of your consistent solving speed.",
          },
          {
            question: "What is the #1 practice habit that eliminates pauses during F2L?",
            options: [
              "Spinning as fast as humanly possible",
              "Turning slightly slower so your eyes track the next pair while finishing the current one (Lookahead)",
              "Closing your eyes during every F2L pair",
              "Only practicing H-Perm",
            ],
            correctIndex: 1,
            explanation:
              "Smooth, continuous turning beats burst-and-pause solving every single time!",
          },
          {
            question: "If your split budget is 8s Cross + 28s F2L + 12s OLL + 10s PLL, what is your full solve time?",
            options: ["45 seconds", "58 seconds (SUB-60!)", "72 seconds", "90 seconds"],
            correctIndex: 1,
            explanation:
              "8 + 28 + 12 + 10 = 58 seconds—smoothly under 60 with calm, relaxed turning!",
          },
        ],
      },
    ],
  },
];

export const RUBIK_NEURONS: RubikNeuronSeed[] = [
  {
    label: "CFOP Method (Cross-F2L-OLL-PLL)",
    summary: "The 4-stage speedcubing pipeline taking you smoothly from beginner to Sub-60 (and Sub-10!).",
    category: "concept",
    lessonTitle: "Sub-60 Roadmap: Where Your Seconds Really Go",
  },
  {
    label: "Sub-60 Split Budget",
    summary: "Target breakdown: Cross ≤8s, F2L ≤28s, 2-Look OLL ≤12s, 2-Look PLL ≤10s (~1.5 TPS).",
    category: "principle",
    lessonTitle: "Sub-60 Roadmap: Where Your Seconds Really Go",
  },
  {
    label: "Singmaster Notation (R/U/F/M)",
    summary: "Standard cube turn notation: normal = 90° CW, prime (') = CCW, 2 = 180°, lowercase = wide 2-layer.",
    category: "concept",
    lessonTitle: "Singmaster Notation & The 3 Master Triggers",
  },
  {
    label: "Sexy Move (R U R' U')",
    summary: "Universal 4-move speedcubing trigger used inside F2L, OLL, and PLL (order 6).",
    category: "skill",
    lessonTitle: "Singmaster Notation & The 3 Master Triggers",
  },
  {
    label: "Sledgehammer (R' F R F')",
    summary: "4-move trigger that inserts pairs and flips top-layer edge orientation.",
    category: "skill",
    lessonTitle: "Singmaster Notation & The 3 Master Triggers",
  },
  {
    label: "Home Grip & Fingertricks",
    summary: "Anchoring thumbs on front so index/middle/ring fingers execute U, U', U2, and M2 without regrips.",
    category: "skill",
    lessonTitle: "Home Grip & Fingertricks: Eliminating Slow Wrist Turns",
  },
  {
    label: "White Cross on Bottom (D)",
    summary: "Building the cross directly on D eliminates the x2 flip and lets your eyes scan F2L early.",
    category: "principle",
    lessonTitle: "Why Cross on Bottom Saves 10+ Seconds Instantly",
  },
  {
    label: "BOGR Relative Color Order",
    summary: "Clockwise side sequence Blue→Orange→Green→Red; build relative, then align with one D turn.",
    category: "mental_model",
    lessonTitle: "The BOGR Color Order & Building Relative to Centers",
  },
  {
    label: "15s WCA Inspection",
    summary: "Pre-solve planning time to trace 3–4 cross edges (always ≤ 8 moves) before starting the clock.",
    category: "skill",
    lessonTitle: "Using 15-Second WCA Inspection to Plan 4 Edges",
  },
  {
    label: "Intuitive F2L Pairing",
    summary: "Joining each white corner + matching non-yellow edge into a 1×2 block before inserting together.",
    category: "concept",
    lessonTitle: "Why Intuitive F2L Replaces Layer-by-Layer Forever",
  },
  {
    label: "3 Fundamental F2L Cases",
    summary: "Reduce all 41 F2L cases to Opposite-Top, Match-Top (Hide & Slide), and White-Up.",
    category: "mental_model",
    lessonTitle: "The 3 Fundamental F2L Cases (Side-Match, Opposite, White Up)",
  },
  {
    label: "Back Slots & Empty Slots",
    summary: "Using unsolved slots as parking garages and filling back slots first to keep front pairs visible.",
    category: "principle",
    lessonTitle: "Splitting Stuck Pairs & Using Empty Slots Smartly",
  },
  {
    label: "2-Look OLL Cross (Line/L/Dot)",
    summary: "Solve Yellow Cross using F (Sexy) F' for Line and wide f (Sexy) f' for L-Shape.",
    category: "concept",
    lessonTitle: "OLL Step 1: Yellow Cross from Dot, L-Shape & Line",
  },
  {
    label: "Sune & Antisune OLL",
    summary: "Corner-orientation workhorses (R U R' U R U2 R' and mirror) forming the core of 2-Look OLL.",
    category: "skill",
    lessonTitle: "OLL Step 2: Sune, Antisune & The 7 Corner Patterns",
  },
  {
    label: "AUF (Adjust U Face)",
    summary: "Aligning last-layer cases with fast U/U'/U2 flicks instead of slow full-cube rotations.",
    category: "principle",
    lessonTitle: "Fast OLL Recognition Without Cube Rotations (AUF)",
  },
  {
    label: "PLL Corner Swap (T & Y-Perm)",
    summary: "Headlights on LEFT → T-Perm; zero headlights → Y-Perm diagonal swap.",
    category: "concept",
    lessonTitle: "PLL Step 1: Headlights & Corner Swaps (T-Perm & Y-Perm)",
  },
  {
    label: "PLL Edge Cycles (Ua/Ub/H/Z)",
    summary: "Final 4 edge permutations finishing every CFOP solve cleanly in ≤10s.",
    category: "concept",
    lessonTitle: "PLL Step 2: The 4 Edge Cycles (Ua, Ub, H & Z-Perm)",
  },
  {
    label: "Lookahead & Ao5 Practice",
    summary: "Slow continuous turning to eliminate pauses, measured via WCA Average of 5 (drop best & worst).",
    category: "principle",
    lessonTitle: "Sub-60 Practice Plan: Slow Turning, Lookahead & Timed Splits",
  },
];

export const RUBIK_SYNAPSES: RubikSynapseSeed[] = [
  {
    sourceLabel: "CFOP Method (Cross-F2L-OLL-PLL)",
    targetLabel: "Sub-60 Split Budget",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Breaking CFOP into 8/28/12/10s targets focuses your practice on the biggest gains.",
  },
  {
    sourceLabel: "Singmaster Notation (R/U/F/M)",
    targetLabel: "Sexy Move (R U R' U')",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Notation unlocks reading every trigger and CFOP algorithm cleanly.",
  },
  {
    sourceLabel: "Sexy Move (R U R' U')",
    targetLabel: "Home Grip & Fingertricks",
    relation: "application",
    strength: 0.92,
    bridgeExplanation: "Sexy Move is the #1 fingertrick drill for zero-regrip speed.",
  },
  {
    sourceLabel: "Sledgehammer (R' F R F')",
    targetLabel: "PLL Corner Swap (T & Y-Perm)",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Y-Perm literally ends with Sexy Move + Sledgehammer!",
  },
  {
    sourceLabel: "White Cross on Bottom (D)",
    targetLabel: "BOGR Relative Color Order",
    relation: "prerequisite",
    strength: 0.94,
    bridgeExplanation: "Relative BOGR insertion makes bottom-cross solving twice as fast.",
  },
  {
    sourceLabel: "BOGR Relative Color Order",
    targetLabel: "15s WCA Inspection",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Knowing adjacent colors lets you trace all 4 edges in your head before the clock starts.",
  },
  {
    sourceLabel: "White Cross on Bottom (D)",
    targetLabel: "Intuitive F2L Pairing",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Keeping White on D lets your eyes scan straight into F2L with zero cube flips.",
  },
  {
    sourceLabel: "Intuitive F2L Pairing",
    targetLabel: "3 Fundamental F2L Cases",
    relation: "application",
    strength: 0.95,
    bridgeExplanation: "Opposite-Top, Match-Top, and White-Up cover every single F2L situation intuitively.",
  },
  {
    sourceLabel: "3 Fundamental F2L Cases",
    targetLabel: "Back Slots & Empty Slots",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Hiding corners safely relies on open unsolved slots.",
  },
  {
    sourceLabel: "Back Slots & Empty Slots",
    targetLabel: "Lookahead & Ao5 Practice",
    relation: "prerequisite",
    strength: 0.88,
    bridgeExplanation: "Filling back slots first keeps remaining pieces visible right up front for lookahead.",
  },
  {
    sourceLabel: "Sexy Move (R U R' U')",
    targetLabel: "2-Look OLL Cross (Line/L/Dot)",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Both Line (F...F') and L-Shape (f...f') wrap directly around one Sexy Move.",
  },
  {
    sourceLabel: "2-Look OLL Cross (Line/L/Dot)",
    targetLabel: "Sune & Antisune OLL",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Once the yellow cross is formed, Sune/Antisune finish the solid yellow top.",
  },
  {
    sourceLabel: "Sune & Antisune OLL",
    targetLabel: "AUF (Adjust U Face)",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Flicking U/U'/U2 lines up Sune without slow full-cube rotations.",
  },
  {
    sourceLabel: "Sexy Move (R U R' U')",
    targetLabel: "PLL Corner Swap (T & Y-Perm)",
    relation: "prerequisite",
    strength: 0.92,
    bridgeExplanation: "Both T-Perm and Y-Perm embed Sexy Move right inside their fingertrick flow.",
  },
  {
    sourceLabel: "AUF (Adjust U Face)",
    targetLabel: "PLL Corner Swap (T & Y-Perm)",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Use quick U flicks to move headlights directly onto the left side before T-Perm.",
  },
  {
    sourceLabel: "PLL Corner Swap (T & Y-Perm)",
    targetLabel: "PLL Edge Cycles (Ua/Ub/H/Z)",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Solving corners first guarantees the final 4 edges reduce cleanly to Ua/Ub/H/Z.",
  },
  {
    sourceLabel: "Home Grip & Fingertricks",
    targetLabel: "PLL Edge Cycles (Ua/Ub/H/Z)",
    relation: "application",
    strength: 0.88,
    bridgeExplanation: "H-Perm and Z-Perm fly with smooth left ring/middle M2 flicks.",
  },
  {
    sourceLabel: "CFOP Method (Cross-F2L-OLL-PLL)",
    targetLabel: "Lookahead & Ao5 Practice",
    relation: "application",
    strength: 0.92,
    bridgeExplanation: "Smooth zero-pause turning turns learned CFOP mechanics into reliable Sub-60 Ao5 averages.",
  },
  {
    sourceLabel: "15s WCA Inspection",
    targetLabel: "Sub-60 Split Budget",
    relation: "application",
    strength: 0.88,
    bridgeExplanation: "Planning your cross ahead of time locks in your ≤8s cross split.",
  },
  {
    sourceLabel: "Intuitive F2L Pairing",
    targetLabel: "Sub-60 Split Budget",
    relation: "application",
    strength: 0.94,
    bridgeExplanation: "Cutting F2L pauses directly achieves your ≤28s F2L budget.",
  },
];
