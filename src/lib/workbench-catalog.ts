import type { CheckQuestion } from "@/types/learning";

export interface WorkbenchDeliverable {
  text: string;
  done: boolean;
}

export interface WorkbenchProjectRecord {
  id: string;
  user_id: string;
  topic_id: string | null;
  topic_title: string;
  template_key: string | null;
  title: string;
  brief: string;
  deliverables: WorkbenchDeliverable[];
  status: "in_progress" | "shipped";
  artifact_url: string;
  artifact_notes: string;
  shipped_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DiagnosticAttemptRecord {
  id: string;
  user_id: string;
  topic_id: string | null;
  topic_title: string;
  benchmark_key: string;
  benchmark_title: string;
  score: number;
  total: number;
  percentage: number;
  duration_seconds: number;
  weak_concepts: string[];
  created_at: string;
}

export interface MiniProjectTemplate {
  key: string;
  courseMatch: string;
  category: string;
  estimatedMinutes: number;
  title: string;
  brief: string;
  deliverables: string[];
  successCriteria: string;
}

export interface DiagnosticQuestion {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  conceptLabel: string;
}

export interface DiagnosticBenchmark {
  key: string;
  courseMatch: string;
  topicId?: string | null;
  topicTitle: string;
  title: string;
  subtitle: string;
  source: "curated" | "course" | "ai";
  questions: DiagnosticQuestion[];
}

export const CURATED_PROJECT_TEMPLATES: MiniProjectTemplate[] = [
  {
    key: "imlco-attention-saturation",
    courseMatch: "IMLC 2026",
    category: "IMLC 2026 · Code Lab",
    estimatedMinutes: 30,
    title: "Scaled Attention Saturation Lab Script",
    brief:
      "Write a short Python/NumPy script comparing softmax entropy and maximum gradient magnitude with and without dividing dot products by $\\sqrt{d_k}$ across $d_k \\in \\{16, 64, 512\\}$.",
    deliverables: [
      "Sample unit-variance $Q, K \\in \\mathbb{R}^{16 \\times d_k}$ for $d_k = 16, 64, 512$",
      "Compute row-wise softmax entropy $H(p)$ both unscaled and scaled by $1/\\sqrt{d_k}$",
      "Record the exact numerical collapse threshold and link the script or gist",
    ],
    successCriteria:
      "A runnable script and 3-line observation explaining why variance grows linearly with $d_k$.",
  },
  {
    key: "imlco-pr-threshold-audit",
    courseMatch: "IMLC 2026",
    category: "IMLC 2026 · Evaluation",
    estimatedMinutes: 35,
    title: "Class-Imbalance Threshold & PR-Curve Audit",
    brief:
      "Take or simulate a 1% positive-rate binary classification task and compare Accuracy, ROC-AUC, F1, and PR-AUC while sweeping the decision threshold from 0.05 to 0.95.",
    deliverables: [
      "Build or load an imbalanced prediction set with ~1% positive labels",
      "Compare baseline Accuracy against F1 and PR-AUC across at least 5 thresholds",
      "Document which threshold maximizes your chosen precision/recall trade-off",
    ],
    successCriteria:
      "Concrete threshold table proving why Accuracy hides failure on rare classes.",
  },
  {
    key: "imlco-ablation-memo",
    courseMatch: "IMLC 2026",
    category: "IMLC 2026 · Research Memo",
    estimatedMinutes: 45,
    title: "One-Page Ablation & Error Analysis Memo",
    brief:
      "Start from a simple baseline model, change one hyperparameter or regularizer at a time (e.g., weight decay, dropout, learning rate), and summarize the delta on a held-out validation split.",
    deliverables: [
      "Record baseline validation score before changing any settings",
      "Run at least 2 isolated single-variable ablations under the same split",
      "Write 3 bullet points identifying the dominant remaining error mode",
    ],
    successCriteria:
      "A clean 1-page note or markdown summary isolating what actually improved generalization.",
  },
  {
    key: "caro-kann-3-game-review",
    courseMatch: "Caro-Kann",
    category: "Chess · Caro-Kann",
    estimatedMinutes: 40,
    title: "3-Game Caro-Kann Opening Accuracy Log",
    brief:
      "Play 3 rapid games (10+0 or 15+10) as Black answering `1.e4` with `1...c6`, then review the opening phase of each game to find the first deviation from principle.",
    deliverables: [
      "Log the variation faced (Advance, Classical, Exchange, or Panov) for 3 games",
      "Mark the exact move where you left preparation or missed `...Bf5` / `...c5`",
      "Write 1 concrete corrective rule to test in your next session",
    ],
    successCriteria:
      "Three linked game reviews with one structural takeaway per game.",
  },
  {
    key: "caro-kann-carlsbad-study",
    courseMatch: "Caro-Kann",
    category: "Chess · Caro-Kann",
    estimatedMinutes: 30,
    title: "Carlsbad Minority Attack Annotated Study",
    brief:
      "Analyze one Exchange Caro-Kann game (`1.e4 c6 2.d4 d5 3.exd5 cxd5`) focusing strictly on the `...b5-b4` minority attack plan and piece trades around the `c`-file.",
    deliverables: [
      "Select a model or personal game reaching the Carlsbad pawn skeleton",
      "Annotate the pawn break `...b5-b4` and resulting backward `c`-pawn target",
      "Note one defensive resource White has against the minority attack",
    ],
    successCriteria:
      "Annotated study notes linking the structure directly to Queen's Gambit Carlsbad positions.",
  },
  {
    key: "queens-gambit-3-game-review",
    courseMatch: "Queen's Gambit",
    category: "Chess · Queen's Gambit",
    estimatedMinutes: 40,
    title: "3-Game Queen's Gambit Opening Review",
    brief:
      "Play 3 rapid games as White opening with `1.d4 d5 2.c4`, classify Black's response (QGD, QGA, Slav, or Albin), and audit your move-6 central control.",
    deliverables: [
      "Record the defense faced and your move-6 pawn structure in all 3 games",
      "Check whether you punished premature pawn grabs or developed smoothly",
      "Save 1 recurring tactical or positional motif from the batch",
    ],
    successCriteria:
      "Three reviewed White games logged with opening links and central-control notes.",
  },
  {
    key: "queens-gambit-iqp-notes",
    courseMatch: "Queen's Gambit",
    category: "Chess · Queen's Gambit",
    estimatedMinutes: 25,
    title: "IQP vs. Carlsbad Pawn Structure Sheet",
    brief:
      "Draft a crisp 5-bullet decision sheet contrasting when White should aim for an Isolated Queen's Pawn (`d4` attack) versus a Carlsbad minority attack (`b4-b5`).",
    deliverables: [
      "List 2 tactical/piece conditions favoring an IQP middlegame",
      "List 2 positional conditions favoring the Carlsbad minority attack",
      "Include one concrete trade rule (keep vs. trade pieces) for each structure",
    ],
    successCriteria:
      "A reusable 1-screen middlegame rubric you can consult after every game review.",
  },
  {
    key: "rubik-ao5-split-audit",
    courseMatch: "Rubik's Cube",
    category: "3x3 Rubik's Cube · Timing",
    estimatedMinutes: 25,
    title: "WCA Ao5 Split-Time Bottleneck Audit",
    brief:
      "Record 5 timed solves with approximate Cross, F2L, OLL, and PLL splits, compare against the `8s / 28s / 12s / 10s` Sub-60 budget, and isolate your biggest time leak.",
    deliverables: [
      "Complete 5 timed solves and calculate your trimmed WCA Average of 5",
      "Estimate average seconds spent in Cross, F2L, 2-Look OLL, and 2-Look PLL",
      "Pick the single stage furthest over budget as next session's drill target",
    ],
    successCriteria:
      "Quantified split comparison showing exact seconds recoverable toward Sub-60.",
  },
  {
    key: "rubik-blind-cross-drill",
    courseMatch: "Rubik's Cube",
    category: "3x3 Rubik's Cube · Execution",
    estimatedMinutes: 20,
    title: "10-Solve Planned Cross Inspection Drill",
    brief:
      "Using 15 seconds of inspection per scramble, trace the entire White Cross solution (aiming for ≤8 moves) and execute it without looking at the cube.",
    deliverables: [
      "Plan and execute 10 consecutive White Crosses from fresh 20-move scrambles",
      "Count how many solves succeeded cleanly on the first attempt (X / 10)",
      "Note the trickiest piece-orientation case you mis-tracked",
    ],
    successCriteria:
      "Logged blind-cross accuracy score ready to beat on your next practice session.",
  },
];

export const CURATED_BENCHMARKS: DiagnosticBenchmark[] = [
  {
    key: "imlco-math-optimization",
    courseMatch: "IMLC 2026",
    topicTitle: "IMLC 2026 — International Machine Learning Competition",
    title: "IMLC Benchmark 1: Gradients, Regularization & Linear Algebra",
    subtitle: "5 core theoretical checks on optimization stability, sparsity geometry, and error decomposition.",
    source: "curated",
    questions: [
      {
        prompt:
          "For an $L$-smooth convex objective, what happens to standard gradient descent $x_{t+1} = x_t - \\eta \\nabla f(x_t)$ when the step size satisfies $\\eta > 2/L$?",
        options: [
          "It converges twice as fast to the global minimum",
          "It oscillates with growing amplitude and can diverge",
          "It automatically adapts like Adam momentum",
          "It stalls at the exact gradient norm of $L/2$",
        ],
        correctIndex: 1,
        explanation:
          "Along the direction of maximum curvature $L$, the iteration multiplier is $1 - \\eta L$. Once $\\eta > 2/L$, $|1 - \\eta L| > 1$, so iterates overshoot and grow exponentially.",
        conceptLabel: "Gradient Descent Stability",
      },
      {
        prompt:
          "Why does L1 (Lasso) regularization produce exact zero weights more readily than L2 (Ridge) regularization?",
        options: [
          "The L1 constraint ball has sharp corners aligned along the coordinate axes",
          "L1 applies a strictly larger penalty to very large weights than L2",
          "L1 makes the optimization problem non-convex with zero-valued saddle points",
          "L2 cannot be combined with linear regression models",
        ],
        correctIndex: 0,
        explanation:
          "The diamond-shaped L1 norm ball $\\|w\\|_1 \\le t$ has vertices directly on the axes, so elliptical loss contours typically intersect it at sparse axis-aligned points.",
        conceptLabel: "L1 vs L2 Sparsity",
      },
      {
        prompt:
          "Given the full SVD $A = U \\Sigma V^\\top$, the best rank-$k$ approximation of $A$ in Frobenius norm is obtained by:",
        options: [
          "Keeping the $k$ smallest singular values and their vectors",
          "Randomly sampling $k$ columns of $U$ and $V$",
          "Keeping only the $k$ largest singular values and corresponding left/right singular vectors",
          "Setting all singular values above $\\sigma_k$ to zero",
        ],
        correctIndex: 2,
        explanation:
          "By the Eckart-Young-Mirsky theorem, truncating SVD to the top-$k$ singular triplets minimizes both spectral and Frobenius reconstruction error.",
        conceptLabel: "Low-Rank SVD Approximation",
      },
      {
        prompt:
          "For binary cross-entropy loss with a sigmoid output $\\hat{y} = \\sigma(z)$ and target $y \\in \\{0, 1\\}$, what is $\\frac{\\partial \\mathcal{L}}{\\partial z}$?",
        options: [
          "$\\hat{y} \\cdot (1 - \\hat{y}) \\cdot (y - \\hat{y})$",
          "$\\hat{y} - y$",
          "$-y / \\hat{y}$",
          "$\\log(\\hat{y}) - \\log(y)$",
        ],
        correctIndex: 1,
        explanation:
          "The sigmoid derivative $\\hat{y}(1-\\hat{y})$ cancels the denominator from the cross-entropy derivative, leaving the clean linear residual $\\hat{y} - y$ without vanishing-gradient saturation.",
        conceptLabel: "Cross-Entropy Gradient",
      },
      {
        prompt:
          "When you significantly increase model capacity on a small training set without adding regularization, what typically happens in the bias-variance decomposition?",
        options: [
          "Bias increases and variance decreases",
          "Both bias and variance drop strictly to zero",
          "Bias decreases while variance increases (higher overfitting risk)",
          "Irreducible noise $\\sigma^2$ decreases linearly with parameter count",
        ],
        correctIndex: 2,
        explanation:
          "Higher capacity reduces approximation error (bias) on the training distribution, but sensitivity to finite-sample noise (variance) rises, inflating test error.",
        conceptLabel: "Bias-Variance Trade-Off",
      },
    ],
  },
  {
    key: "imlco-dl-eval",
    courseMatch: "IMLC 2026",
    topicTitle: "IMLC 2026 — International Machine Learning Competition",
    title: "IMLC Benchmark 2: Attention, Generalization & Evaluation Metrics",
    subtitle: "5 checks on Transformer scaling, data leakage, rare-class metrics, and regularization mechanics.",
    source: "curated",
    questions: [
      {
        prompt:
          "If components of $q, k \\in \\mathbb{R}^{d_k}$ are i.i.d. with mean $0$ and variance $1$, why do Transformers divide $q^\\top k$ by $\\sqrt{d_k}$ before softmax?",
        options: [
          "To force the attention weights to become strictly orthogonal",
          "Because $\\operatorname{Var}(q^\\top k) = d_k$, so dividing by $\\sqrt{d_k}$ restores unit variance and prevents softmax saturation",
          "To reduce the matrix multiplication complexity from $O(n^2 d_k)$ to $O(n d_k)$",
          "To keep all attention logits strictly positive",
        ],
        correctIndex: 1,
        explanation:
          "Summing $d_k$ independent unit-variance products produces variance $d_k$. Without scaling by $1/\\sqrt{d_k}$, large logits push softmax to one-hot corners where gradients nearly vanish.",
        conceptLabel: "Scaled Dot-Product Attention",
      },
      {
        prompt:
          "Which preprocessing step introduces subtle data leakage during k-fold cross-validation?",
        options: [
          "Fitting a `StandardScaler` inside each training fold and transforming the matching validation fold",
          "Computing global dataset mean and standard deviation before splitting into train/validation folds",
          "Using stratified splitting to preserve class ratios",
          "Setting a fixed random seed for reproducibility",
        ],
        correctIndex: 1,
        explanation:
          "Fitting scalers, imputers, or feature selectors on the full dataset leaks validation-set distribution statistics into training and yields optimistically biased CV scores.",
        conceptLabel: "Data Leakage Prevention",
      },
      {
        prompt:
          "On a binary anomaly-detection task where only 0.5% of rows are positive, which evaluation metric best exposes excessive false positives?",
        options: [
          "Overall Classification Accuracy",
          "Precision-Recall AUC (PR-AUC)",
          "Training cross-entropy loss alone",
          "Total number of predicted negatives",
        ],
        correctIndex: 1,
        explanation:
          "ROC-AUC can stay artificially high because the huge true-negative count keeps FPR small. PR-AUC focuses directly on minority-class precision and recall.",
        conceptLabel: "PR-AUC vs ROC-AUC",
      },
      {
        prompt:
          "With inverted dropout (keep probability $p$) during training, how are activations scaled at training and inference time?",
        options: [
          "Scaled by $1/p$ during training, and left unscaled at inference time",
          "Left unscaled during training, and multiplied by $1/p$ at inference time",
          "Always normalized to unit L2 norm at inference time",
          "Zeroed out permanently for the bottom $1-p$ neurons after epoch 1",
        ],
        correctIndex: 0,
        explanation:
          "Inverted dropout divides surviving activations by $p$ during training so their expected value matches the full unmasked network during evaluation.",
        conceptLabel: "Dropout Scaling",
      },
      {
        prompt:
          "How does AdamW differ from applying standard L2 weight decay inside Adam's loss function?",
        options: [
          "AdamW removes momentum completely to save memory",
          "AdamW decouples weight decay from the adaptive second-moment scaling $v_t$",
          "AdamW forces all learning rates to decay to zero after 10 steps",
          "AdamW only updates bias vectors rather than weight matrices",
        ],
        correctIndex: 1,
        explanation:
          "In plain Adam, L2 regularization gets divided by the adaptive gradient magnitude $\\sqrt{v_t}$, weakening decay on frequently updated parameters. AdamW applies decay directly to the weights.",
        conceptLabel: "Decoupled Weight Decay (AdamW)",
      },
    ],
  },
  {
    key: "chess-structures",
    courseMatch: "Caro-Kann",
    topicTitle: "Chess: Caro-Kann Defense Mastery (1.e4 c6)",
    title: "Chess Structural & Opening Benchmark",
    subtitle: "5 positional checks spanning the Caro-Kann Defense and Queen's Gambit pawn skeletons.",
    source: "curated",
    questions: [
      {
        prompt:
          "What is the primary strategic advantage of playing `1...c6` (Caro-Kann) instead of `1...e6` (French Defense) before preparing `...d5`?",
        options: [
          "It wins the `e4` pawn by force on move 2",
          "It keeps the `c8` light-squared bishop free to develop outside the pawn chain (`...Bf5` or `...Bg4`)",
          "It prevents White from ever playing `d4`",
          "It lets Black castle queenside on move 4",
        ],
        correctIndex: 1,
        explanation:
          "Unlike `1...e6`, which traps the light-squared bishop behind its own pawns, `1...c6` preserves the `c8-h3` diagonal so Black can solve the bad-bishop problem early.",
        conceptLabel: "Caro-Kann Bishop Solution",
      },
      {
        prompt:
          "In the Carlsbad pawn structure (shared by Exchange Caro-Kann and QGD Exchange, colors reversed), what is the canonical minority attack plan?",
        options: [
          "Pushing the `h`-pawn to `h5-h4` against an empty wing",
          "Pushing fewer pawns (`b4-b5` for White, or `...b5-b4` for Black) to create a backward pawn or isolated target",
          "Sacrificing the queen for two minor pieces in the center",
          "Trading every pawn on the kingside immediately",
        ],
        correctIndex: 1,
        explanation:
          "Advancing the two minority pawns against the opponent's three creates a structural weakness on the `c`-file (`c6`/`c3`) or `d`-file after the pawn exchange.",
        conceptLabel: "Carlsbad Minority Attack",
      },
      {
        prompt:
          "After `1.d4 d5 2.c4 dxc4 3.e3` (Queen's Gambit Accepted), why does trying to greedily hold the pawn with `3...b5?` fail?",
        options: [
          "White wins immediately with `4.Qh5` mate",
          "White undermines the chain with `4.a4`, and after `4...c6 5.axb5 cxb5 6.Qf3` attacks the trapped `a8` rook",
          "Black loses the queen to `4.Bxc4`",
          "It allows `4.e4` trapping the Black king",
        ],
        correctIndex: 1,
        explanation:
          "Because Black's queenside pawns are overextended and the `a8-h1` diagonal opens after `a4`, `Qf3` skewers the rook on `a8` and forces heavy material loss.",
        conceptLabel: "QGA Pawn-Grab Trap",
      },
      {
        prompt:
          "In the Queen's Gambit, how does the Slav (`2...c6`) most cleanly differ from the QGD (`2...e6`) on move 2?",
        options: [
          "The Slav keeps the `c8` bishop unblocked while supporting `d5` with a pawn",
          "The Slav prevents White from developing the `b1` knight",
          "The Slav forces White to play `3.cxd5` immediately",
          "The Slav gives up the center on move 3 by force",
        ],
        correctIndex: 0,
        explanation:
          "Just like the Caro-Kann against `1.e4`, the Slav defends `d5` with the `c`-pawn so the light-squared bishop isn't entombed behind `e6`.",
        conceptLabel: "Slav vs QGD Structure",
      },
      {
        prompt:
          "In the Advance Caro-Kann (`1.e4 c6 2.d4 d5 3.e5 Bf5`), what is Black's essential thematic pawn break to challenge White's `d4-e5` center?",
        options: ["`...a5`", "`...c5`", "`...g5`", "`...h5`"],
        correctIndex: 1,
        explanation:
          "After developing `...Bf5` and `...e6`, Black undermines the base of White's pawn chain (`d4`) with `...c5`, keeping the queenside and center active.",
        conceptLabel: "Advance Caro-Kann Counter-Strike",
      },
    ],
  },
  {
    key: "rubik-cfop-sub60",
    courseMatch: "Rubik's Cube",
    topicTitle: "3x3 Rubik's Cube: Sub-60 CFOP Mastery",
    title: "3×3 CFOP Recognition & Sub-60 Diagnostics",
    subtitle: "5 crisp checks on algorithm alignment, lookahead habits, and WCA timing rules.",
    source: "curated",
    questions: [
      {
        prompt:
          "How is an official WCA Average of 5 (Ao5) calculated from five solve times?",
        options: [
          "The simple arithmetic mean of all five times",
          "The median single time only",
          "Drop the single fastest and single slowest times, then average the remaining three",
          "Drop the two slowest times and average the fastest three",
        ],
        correctIndex: 2,
        explanation:
          "Trimming the best and worst solves prevents a lucky skip or a single pop from distorting your true session consistency.",
        conceptLabel: "WCA Ao5 Rules",
      },
      {
        prompt:
          "In 2-Look OLL after forming the top yellow cross, how do you recognize and hold **Sune** (`R U R' U R U2 R'`)?",
        options: [
          "Zero yellow corners on top with headlights on front and back",
          "Exactly one yellow corner on top placed at front-left (UFL), with a yellow sticker facing you on front-right (UFR)",
          "Two diagonal yellow corners on top",
          "All four yellow corners already oriented on top",
        ],
        correctIndex: 1,
        explanation:
          "The classic Sune 'fish' has its single yellow corner head at UFL and a yellow sticker on the front-right sticker facing you (clockwise twist cycle).",
        conceptLabel: "2-Look OLL Sune Recognition",
      },
      {
        prompt:
          "During 2-Look PLL corner permutation, if you spot exactly ONE pair of matching headlights on a side, where must you hold it before executing T-Perm?",
        options: [
          "On the Front face (F)",
          "On the Left face (L)",
          "On the Right face (R)",
          "On the Back face (B)",
        ],
        correctIndex: 1,
        explanation:
          "T-Perm swaps the two corners on the Right side (UFR ↔ UBR), so placing the already-solved headlight pair on the Left solves all four corners in one go.",
        conceptLabel: "2-Look PLL Alignment",
      },
      {
        prompt:
          "Why does slightly slower, steady turning usually beat max-TPS burst turning for breaking Sub-60 in F2L?",
        options: [
          "Slow turning legally earns a 2-second WCA bonus",
          "Eliminating long recognition pauses saves more total seconds than shaving fractions off individual triggers",
          "Fast turns break the parity of corner permutation",
          "Higher TPS is only allowed during the Cross stage",
        ],
        correctIndex: 1,
        explanation:
          "Pausing 2–3 seconds between four F2L pairs adds 10+ dead seconds to a solve. Steady turning keeps the next pair trackable while solving the current one.",
        conceptLabel: "F2L Lookahead Efficiency",
      },
      {
        prompt:
          "Which concise M-slice algorithm swaps OPPOSITE top-layer edges (`F ↔ B` and `L ↔ R`) during 2-Look PLL?",
        options: [
          "`R U R' U'` (Sexy Move)",
          "`M2 U M2 U2 M2 U M2` (H-Perm)",
          "`F R U R' U' F'` (Cross Line)",
          "`R U R' U R U2 R'` (Sune)",
        ],
        correctIndex: 1,
        explanation:
          "H-Perm uses only M2 and U moves to cleanly swap both pairs of opposite edges in under 2 seconds with zero cube rotations.",
        conceptLabel: "H-Perm Edge Swap",
      },
    ],
  },
];

export interface TopicWithLessonQuestions {
  id: string;
  title: string;
  questions: Array<{ lessonTitle: string; item: CheckQuestion }>;
}

/**
 * Generates zero-token 5-question Diagnostic Benchmarks from existing
 * lesson Quick Check questions for any enrolled topic not already covered
 * by CURATED_BENCHMARKS.
 */
export function buildTopicFallbackBenchmarks(
  topics: TopicWithLessonQuestions[],
  existingCourseMatches: string[]
): DiagnosticBenchmark[] {
  const out: DiagnosticBenchmark[] = [];

  for (const topic of topics) {
    const titleLower = topic.title.toLowerCase();
    const alreadyCovered = existingCourseMatches.some((m) =>
      titleLower.includes(m.toLowerCase())
    );
    if (alreadyCovered) continue;

    const validQuestions = topic.questions.filter(
      (q) =>
        q.item &&
        typeof q.item.question === "string" &&
        Array.isArray(q.item.options) &&
        q.item.options.length === 4 &&
        typeof q.item.correctIndex === "number"
    );
    if (validQuestions.length < 3) continue;

    const step = Math.max(1, Math.floor(validQuestions.length / 5));
    const picked: typeof validQuestions = [];
    for (let i = 0; i < validQuestions.length && picked.length < 5; i += step) {
      picked.push(validQuestions[i]);
    }
    for (let i = 0; i < validQuestions.length && picked.length < 5; i++) {
      if (!picked.includes(validQuestions[i])) {
        picked.push(validQuestions[i]);
      }
    }

    out.push({
      key: `course-${topic.id.slice(0, 8)}`,
      courseMatch: topic.title,
      topicId: topic.id,
      topicTitle: topic.title,
      title: `${topic.title} — Theory Check`,
      subtitle: `${picked.length} sampled questions drawn directly from your saved lessons (0 AI tokens).`,
      source: "course",
      questions: picked.map((p) => ({
        prompt: p.item.question,
        options: [
          p.item.options[0],
          p.item.options[1],
          p.item.options[2],
          p.item.options[3],
        ],
        correctIndex: p.item.correctIndex,
        explanation: p.item.explanation,
        conceptLabel: p.lessonTitle,
      })),
    });
  }

  return out;
}

export function matchTopicIdByCourse(
  topics: Array<{ id: string; title: string }>,
  courseMatch: string
): string | null {
  const needle = courseMatch.toLowerCase();
  const found = topics.find((t) => t.title.toLowerCase().includes(needle));
  return found?.id ?? null;
}

export function formatDurationCompact(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getCourseTemplates(topicTitle: string): MiniProjectTemplate[] {
  const titleLower = topicTitle.toLowerCase();
  return CURATED_PROJECT_TEMPLATES.filter((tpl) =>
    titleLower.includes(tpl.courseMatch.toLowerCase())
  );
}

export function getCourseBenchmarks(
  topic: { id: string; title: string },
  lessons: Array<{ title: string; check_questions?: CheckQuestion[] | null }>
): DiagnosticBenchmark[] {
  const titleLower = topic.title.toLowerCase();
  const curated = CURATED_BENCHMARKS.filter((b) =>
    titleLower.includes(b.courseMatch.toLowerCase())
  ).map((b) => ({
    ...b,
    topicId: topic.id,
    topicTitle: topic.title,
  }));

  if (curated.length > 0) return curated;

  const topicQuestions: TopicWithLessonQuestions = {
    id: topic.id,
    title: topic.title,
    questions: lessons.flatMap((l) =>
      Array.isArray(l.check_questions)
        ? l.check_questions.map((item) => ({ lessonTitle: l.title, item }))
        : []
    ),
  };

  return buildTopicFallbackBenchmarks([topicQuestions], []);
}

export function getLessonBonusTaskTemplate(
  topicTitle: string,
  lesson: {
    id: string;
    title: string;
    objective: string;
    key_concepts?: Array<{ term: string; explanation: string }> | null;
  },
  lessonIndex: number
): MiniProjectTemplate {
  const key = `lesson-${lesson.id}`;
  const courseTemplates = getCourseTemplates(topicTitle);
  const haystack = `${lesson.title} ${lesson.objective}`.toLowerCase();

  if (courseTemplates.length > 0) {
    const keywordMap: Array<{ templateKey: string; terms: string[] }> = [
      { templateKey: "imlco-attention-saturation", terms: ["attention", "softmax", "transformer"] },
      { templateKey: "imlco-pr-threshold-audit", terms: ["imbalance", "precision", "recall", "auc", "threshold", "f1", "metric"] },
      { templateKey: "imlco-ablation-memo", terms: ["regulariz", "ablation", "overfit", "bias", "variance", "dropout", "adam"] },
      { templateKey: "caro-kann-carlsbad-study", terms: ["exchange", "carlsbad", "minority"] },
      { templateKey: "caro-kann-3-game-review", terms: ["caro-kann", "advance", "classical", "panov", "c6"] },
      { templateKey: "queens-gambit-iqp-notes", terms: ["iqp", "isolated", "tarrasch", "carlsbad", "exchange"] },
      { templateKey: "queens-gambit-3-game-review", terms: ["qgd", "qga", "slav", "albin", "gambit"] },
      { templateKey: "rubik-blind-cross-drill", terms: ["cross", "inspection", "first layer"] },
      { templateKey: "rubik-ao5-split-audit", terms: ["ao5", "sub-60", "timer", "split", "roadmap", "f2l", "lookahead"] },
    ];

    for (const rule of keywordMap) {
      if (rule.terms.some((t) => haystack.includes(t))) {
        const match = courseTemplates.find((tpl) => tpl.key === rule.templateKey);
        if (match) {
          return { ...match, key };
        }
      }
    }

    if (lessonIndex === 0) {
      return { ...courseTemplates[0], key };
    }
  }

  const concepts = Array.isArray(lesson.key_concepts) ? lesson.key_concepts : [];
  const firstTerm = concepts[0]?.term ?? lesson.title;
  const secondTerm = concepts[1]?.term ?? null;

  const deliverables: string[] = [
    `Create one worked example, drill, or short snippet applying "${firstTerm}" without looking back at the lesson`,
    secondTerm
      ? `Test one edge case or contrast "${firstTerm}" against "${secondTerm}"`
      : `Identify one common mistake or failure case related to "${firstTerm}"`,
    `Write a 2–3 sentence note below explaining the outcome and how it proves: ${lesson.objective}`,
  ];

  return {
    key,
    courseMatch: topicTitle,
    category: "Applied Bonus Task",
    estimatedMinutes: 20,
    title: `Apply: ${lesson.title}`,
    brief: `Turn this lesson into something concrete you can verify right now — build a small example, solve a focused problem, or run a targeted drill centered on **${firstTerm}**.`,
    deliverables,
    successCriteria: `A short artifact, drill result, or note demonstrating you can apply "${lesson.title}" independently.`,
  };
}
