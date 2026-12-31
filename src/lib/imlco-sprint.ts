import type { ImlcoPillarId } from "./imlco-syllabus";

export type SprintQuestionType = "mcq" | "short";

export interface ImlcoSprintQuestion {
  id: string;
  pillar: ImlcoPillarId;
  type: SprintQuestionType;
  points: 1 | 2;
  timeLimitSeconds: number;
  promptMarkdown: string;
  options?: string[];
  correctOptionIndex?: number;
  acceptedAnswers?: string[];
  numericTarget?: number;
  tolerance?: number;
  placeholder?: string;
  explanationMarkdown: string;
  relatedConcepts: string[];
}

export const IMLCO_SPRINT_QUESTIONS: ImlcoSprintQuestion[] = [
  // --- FUNDAMENTALS (3) ---
  {
    id: "sp-fund-1",
    pillar: "fundamentals",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "A binary dataset node contains 100 positive examples and 0 negative examples. What is its Shannon entropy $H(S)$?",
    options: ["$1.0$", "$0.5$", "$0$", "$\\log_2(100)$"],
    correctOptionIndex: 2,
    explanationMarkdown:
      "A completely pure node has $p_+ = 1, p_- = 0$. Since $1\\log_2 1 = 0$ and $\\lim_{p\\to 0^+} p\\log_2 p = 0$, $H(S) = 0$.",
    relatedConcepts: ["Decision Trees"],
  },
  {
    id: "sp-fund-2",
    pillar: "fundamentals",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "In logistic regression with binary cross-entropy loss, a positive example ($y = 1$) receives predicted probability $\\hat{y} = 0.2$. What is the gradient w.r.t. the logit, $\\frac{\\partial L}{\\partial z}$?",
    acceptedAnswers: ["-0.8", "-0.80", "-4/5"],
    numericTarget: -0.8,
    tolerance: 0.01,
    placeholder: "e.g. -0.5",
    explanationMarkdown:
      "For logistic regression + BCE, the chain rule simplifies neatly to $\\frac{\\partial L}{\\partial z} = \\hat{y} - y = 0.2 - 1 = -0.8$.",
    relatedConcepts: ["Linear Models", "Loss Function", "Gradient"],
  },
  {
    id: "sp-fund-3",
    pillar: "fundamentals",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "A hard-margin SVM has weight vector $w$ with Euclidean norm $\\|w\\| = 4$. What is the total width of the separating margin $\\frac{2}{\\|w\\|}$?",
    acceptedAnswers: ["0.5", "0.50", "1/2", ".5"],
    numericTarget: 0.5,
    tolerance: 0.005,
    placeholder: "Enter a number",
    explanationMarkdown:
      "The distance between the $+1$ and $-1$ hyperplanes is $\\frac{2}{\\|w\\|} = \\frac{2}{4} = 0.5$.",
    relatedConcepts: ["Support Vector Machines"],
  },
  {
    id: "sp-fund-4",
    pillar: "fundamentals",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "What does the **kernel trick** $K(x, x') = \\langle \\phi(x), \\phi(x') \\rangle$ allow an SVM to avoid?",
    options: [
      "Choosing a regularization hyperparameter $C$",
      "Explicitly computing and storing high-dimensional feature vectors $\\phi(x)$",
      "Using support vectors at prediction time",
      "Checking whether the training data has labels",
    ],
    correctOptionIndex: 1,
    explanationMarkdown:
      "Kernels evaluate inner products directly in input space, giving nonlinear boundaries without explicitly materializing $\\phi(x)$.",
    relatedConcepts: ["Support Vector Machines"],
  },

  // --- OPTIMIZATION & GENERALIZATION (3) ---
  {
    id: "sp-opt-1",
    pillar: "optimization_generalization",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "After 40 epochs, a model reaches **train loss = 0.02** and **validation loss = 1.85** (climbing since epoch 12). Which diagnosis fits best?",
    options: [
      "Underfitting (high bias)",
      "Overfitting (high variance)",
      "Learning rate is identically zero",
      "Global Bayes-optimal convergence",
    ],
    correctOptionIndex: 1,
    explanationMarkdown:
      "Near-zero training loss paired with diverging validation loss is the textbook signature of overfitting / high variance.",
    relatedConcepts: ["Overfitting", "Bias-Variance Tradeoff"],
  },
  {
    id: "sp-opt-2",
    pillar: "optimization_generalization",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "Consider L2-regularized GD: $\\theta_{t+1} = (1 - \\eta\\lambda)\\theta_t - \\eta\\nabla L(\\theta_t)$. If $\\theta_t = 10$, $\\eta = 0.1$, $\\lambda = 1$, and $\\nabla L(\\theta_t) = 0$, what is $\\theta_{t+1}$?",
    acceptedAnswers: ["9", "9.0"],
    numericTarget: 9,
    tolerance: 0.01,
    placeholder: "Enter a number",
    explanationMarkdown:
      "$\\theta_{t+1} = (1 - 0.1 \\cdot 1)\\cdot 10 - 0 = 0.9 \\times 10 = 9$. This multiplicative shrinkage is weight decay.",
    relatedConcepts: ["Regularization", "Gradient Descent"],
  },
  {
    id: "sp-opt-3",
    pillar: "optimization_generalization",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "A hospital dataset has 5 MRI scans per patient. Splitting individual scans randomly across 5-fold CV causes optimistically fake accuracy because of:",
    options: [
      "Vanishing gradients",
      "High bias from small folds",
      "Data leakage between train and validation folds",
      "Excessive L1 sparsity",
    ],
    correctOptionIndex: 2,
    explanationMarkdown:
      "The same patient appearing in both train and val leaks identity/anatomy information. Use **Grouped K-Fold** by patient ID.",
    relatedConcepts: ["Cross-Validation"],
  },

  // --- DEEP LEARNING (4) ---
  {
    id: "sp-dl-1",
    pillar: "deep_learning",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "What is the **maximum value** of the sigmoid derivative $\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))$?",
    options: ["$1.0$", "$0.5$", "$0.25$", "$0.125$"],
    correctOptionIndex: 2,
    explanationMarkdown:
      "At $z = 0$, $\\sigma(0) = 0.5$, so $\\sigma'(0) = 0.5 \\times 0.5 = 0.25$. Multiplying many factors $\\le 0.25$ causes vanishing gradients.",
    relatedConcepts: ["Activation Functions", "Backpropagation"],
  },
  {
    id: "sp-dl-2",
    pillar: "deep_learning",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "An input feature map of height $H = 32$ passes through a 2D convolution with kernel size $K = 5$, padding $P = 0$, and stride $S = 1$. What is the output height $H_{\\text{out}}$?",
    acceptedAnswers: ["28"],
    numericTarget: 28,
    tolerance: 0.01,
    placeholder: "Integer output size",
    explanationMarkdown:
      "$H_{\\text{out}} = \\left\\lfloor \\frac{H + 2P - K}{S} \\right\\rfloor + 1 = \\frac{32 + 0 - 5}{1} + 1 = 28$.",
    relatedConcepts: ["Convolutional Networks"],
  },
  {
    id: "sp-dl-3",
    pillar: "deep_learning",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "Entries of $q, k \\in \\mathbb{R}^{64}$ are independent with mean $0$ and variance $1$. What is the **standard deviation** of the unscaled dot product $q^\\top k$?",
    acceptedAnswers: ["8", "8.0"],
    numericTarget: 8,
    tolerance: 0.01,
    placeholder: "Enter std dev",
    explanationMarkdown:
      "$\\text{Var}(q^\\top k) = d_k = 64$, so $\\text{SD}(q^\\top k) = \\sqrt{64} = 8$. That is why attention divides by $\\sqrt{d_k}$.",
    relatedConcepts: ["Attention & Transformers"],
  },
  {
    id: "sp-dl-4",
    pillar: "deep_learning",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "For sequence length $n$ and head dimension $d$, what is the **memory complexity** of storing the full self-attention matrix $QK^\\top$?",
    options: ["$O(n + d)$", "$O(n d)$", "$O(n^2)$", "$O(d^3)$"],
    correctOptionIndex: 2,
    explanationMarkdown:
      "$Q \\in \\mathbb{R}^{n \\times d}$ times $K^\\top \\in \\mathbb{R}^{d \\times n}$ produces an $n \\times n$ score matrix, requiring $O(n^2)$ memory.",
    relatedConcepts: ["Attention & Transformers"],
  },

  // --- FRONTIER MODELS (3) ---
  {
    id: "sp-fr-1",
    pillar: "frontier_models",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "A linear layer $W \\in \\mathbb{R}^{1024 \\times 1024}$ is adapted using LoRA with rank $r = 8$. How many **total trainable parameters** are in matrices $A$ and $B$ combined?",
    acceptedAnswers: ["16384", "16,384"],
    numericTarget: 16384,
    tolerance: 1,
    placeholder: "Exact integer",
    explanationMarkdown:
      "$A \\in \\mathbb{R}^{8 \\times 1024}$ and $B \\in \\mathbb{R}^{1024 \\times 8}$ give $2 \\times r \\times d = 2 \\times 8 \\times 1024 = 16{,}384$ parameters.",
    relatedConcepts: ["Parameter-Efficient Fine-Tuning (LoRA)"],
  },
  {
    id: "sp-fr-2",
    pillar: "frontier_models",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "Quantizing LLM weights from **FP16 (16-bit)** down to **INT4 (4-bit)** reduces raw weight memory by approximately:",
    options: ["$2\\times$", "$4\\times$", "$8\\times$", "$16\\times$"],
    correctOptionIndex: 1,
    explanationMarkdown:
      "$16 / 4 = 4\\times$ smaller (ignoring tiny per-group quantization scales/zero-points).",
    relatedConcepts: ["Quantization"],
  },
  {
    id: "sp-fr-3",
    pillar: "frontier_models",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "In **knowledge distillation**, raising the softmax temperature $T > 1$ primarily serves to:",
    options: [
      "Turn probabilities into hard one-hot vectors",
      "Soften teacher logits to expose relative class similarities ('dark knowledge')",
      "Freeze student gradients during backpropagation",
      "Eliminate the need for a teacher model",
    ],
    correctOptionIndex: 1,
    explanationMarkdown:
      "Higher $T$ prevents tiny non-target class probabilities from collapsing to zero, giving the student richer relational signal.",
    relatedConcepts: ["Distillation"],
  },

  // --- APPLICATIONS (3) ---
  {
    id: "sp-app-1",
    pillar: "applications",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "A binary classifier produces $TP = 40$, $FP = 10$, and $FN = 10$. What is its **$F_1$ score**?",
    acceptedAnswers: ["0.8", "0.80", "4/5", ".8", "80%"],
    numericTarget: 0.8,
    tolerance: 0.01,
    placeholder: "e.g. 0.75",
    explanationMarkdown:
      "Precision $= 40/(40+10) = 0.8$, Recall $= 40/(40+10) = 0.8$, so $F_1 = \\frac{2(0.8)(0.8)}{0.8+0.8} = 0.8$.",
    relatedConcepts: ["Evaluation Metrics"],
  },
  {
    id: "sp-app-2",
    pillar: "applications",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "In a rare-disease screening task where only **1% of patients are positive**, which metric is LEAST likely to be fooled by a majority-class dummy model?",
    options: [
      "Raw Classification Accuracy",
      "True Negative Rate (Specificity)",
      "Precision-Recall AUC (PR-AUC)",
      "Percentage of negative predictions",
    ],
    correctOptionIndex: 2,
    explanationMarkdown:
      "PR-AUC ignores true negatives and focuses directly on catching rare positives cleanly with minimal false alarms.",
    relatedConcepts: ["Class Imbalance", "Evaluation Metrics", "Healthcare Applications"],
  },
  {
    id: "sp-app-3",
    pillar: "applications",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "In object detection, **Intersection over Union (IoU)** measures:",
    options: [
      "Pixel accuracy across the whole image",
      "Area of overlap divided by area of union between predicted and true boxes",
      "Ratio of false positives to true negatives",
      "Number of anchor boxes divided by image width",
    ],
    correctOptionIndex: 1,
    explanationMarkdown:
      "$\\text{IoU} = \\frac{|B_{\\text{pred}} \\cap B_{\\text{true}}|}{|B_{\\text{pred}} \\cup B_{\\text{true}}|}$, ranging from $0$ (disjoint) to $1$ (perfect match).",
    relatedConcepts: ["Computer Vision"],
  },

  // --- TRUSTWORTHY AI (3) ---
  {
    id: "sp-tr-1",
    pillar: "trustworthy_ai",
    type: "short",
    points: 2,
    timeLimitSeconds: 90,
    promptMarkdown:
      "An FGSM attack uses $\\epsilon = 0.05$ on a linear model with $d = 500$ weights where every $|w_i| = 0.04$. What is the total logit shift $\\Delta z = \\epsilon \\sum_{i=1}^{d} |w_i|$?",
    acceptedAnswers: ["1", "1.0", "1.00"],
    numericTarget: 1,
    tolerance: 0.01,
    placeholder: "Enter number",
    explanationMarkdown:
      "$\\Delta z = 0.05 \\times 500 \\times 0.04 = 0.05 \\times 20 = 1.0$. Tiny per-feature changes compound linearly with $d$.",
    relatedConcepts: ["Adversarial Examples", "Robustness"],
  },
  {
    id: "sp-tr-2",
    pillar: "trustworthy_ai",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "Which mathematical statement defines **covariate shift** between training and deployment?",
    options: [
      "$P(X)$ changes, while $P(Y \\mid X)$ stays unchanged",
      "$P(Y \\mid X)$ changes, while $P(X)$ stays unchanged",
      "The loss function changes from MSE to cross-entropy",
      "Both $P(X)$ and $P(Y \\mid X)$ stay identical",
    ],
    correctOptionIndex: 0,
    explanationMarkdown:
      "Covariate shift alters the input feature distribution (e.g., images from a new camera) while keeping the underlying label rule $P(Y \\mid X)$ intact.",
    relatedConcepts: ["Robustness"],
  },
  {
    id: "sp-tr-3",
    pillar: "trustworthy_ai",
    type: "mcq",
    points: 1,
    timeLimitSeconds: 60,
    promptMarkdown:
      "In the FGSM formula $x_{\\text{adv}} = x + \\epsilon \\cdot \\text{sign}(\\nabla_x L)$, why is there a **plus sign** and gradient w.r.t. **$x$**?",
    options: [
      "To minimize loss by updating model weights",
      "To maximize loss by moving the input pixels in the worst-case direction",
      "To regularize the layer norms during fine-tuning",
      "To compress floating-point activations into INT8",
    ],
    correctOptionIndex: 1,
    explanationMarkdown:
      "Training performs gradient *descent* on $\\theta$; FGSM performs single-step gradient *ascent* on the input $x$ within an $\\ell_\\infty$ ball of radius $\\epsilon$.",
    relatedConcepts: ["Adversarial Examples", "Gradient"],
  },
];

export const IMLCO_SPRINT_WARMUP_IDS = [
  "sp-fund-2",
  "sp-opt-1",
  "sp-dl-3",
  "sp-fr-2",
  "sp-app-1",
  "sp-tr-2",
] as const;

export function gradeSprintAnswer(
  q: ImlcoSprintQuestion,
  rawAnswer: string | number | null
): boolean {
  if (rawAnswer === null || rawAnswer === undefined) return false;

  if (q.type === "mcq") {
    return Number(rawAnswer) === q.correctOptionIndex;
  }

  const raw = String(rawAnswer).trim();
  if (!raw) return false;

  const cleaned = raw.toLowerCase().replace(/\s+/g, "").replace(/,/g, "");
  if (q.acceptedAnswers) {
    for (const ans of q.acceptedAnswers) {
      if (cleaned === ans.toLowerCase().replace(/\s+/g, "").replace(/,/g, "")) {
        return true;
      }
    }
  }

  if (q.numericTarget !== undefined) {
    const tol = q.tolerance ?? 0.01;
    let candidate = cleaned;
    const isPercent = candidate.endsWith("%");
    if (isPercent) {
      candidate = candidate.slice(0, -1);
    }
    let parsed: number | null = null;
    if (candidate.includes("/")) {
      const [numStr, denStr] = candidate.split("/");
      const num = Number(numStr);
      const den = Number(denStr);
      if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
        parsed = num / den;
      }
    } else {
      const val = Number(candidate);
      if (Number.isFinite(val)) parsed = val;
    }
    if (parsed !== null) {
      if (isPercent && Math.abs(q.numericTarget) <= 1) {
        parsed = parsed / 100;
      }
      if (Math.abs(parsed - q.numericTarget) <= tol) {
        return true;
      }
    }
  }

  return false;
}
