import type { EdgeRelation, KnowledgeCategory } from "@/types/learning";

export type ImlcoPillarId =
  | "fundamentals"
  | "optimization_generalization"
  | "deep_learning"
  | "frontier_models"
  | "applications"
  | "trustworthy_ai";

export type ImlcoRoundType =
  | "qualification"
  | "prefinal_paper"
  | "final_timed"
  | "derivation";

export interface ImlcoConcept {
  label: string;
  formula?: string;
  summary: string;
  category: KnowledgeCategory;
  estimatedMinutes: number;
  objective: string;
}

export interface ImlcoPillar {
  id: ImlcoPillarId;
  title: string;
  shortTitle: string;
  accentColor: "indigo" | "amber" | "violet" | "sky" | "emerald" | "rose";
  description: string;
  concepts: ImlcoConcept[];
}

export interface ImlcoSynapse {
  sourceLabel: string;
  targetLabel: string;
  relation: EdgeRelation;
  strength: number;
  bridgeExplanation: string;
}

export interface ImlcoStarterProblem {
  id: string;
  title: string;
  pillar: ImlcoPillarId;
  round_type: ImlcoRoundType;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimated_minutes: number;
  problem_markdown: string;
  hints: string[];
  key_concepts: string[];
  reference_solution_markdown: string;
  common_traps: string[];
}

export interface ImlcoBookGroup {
  category: string;
  books: Array<{ title: string; authors: string; publisher: string }>;
}

export interface ImlcoAttempt {
  id: string;
  pillar: ImlcoPillarId | "research_paper" | "mixed";
  round_type: ImlcoRoundType;
  problem_title: string;
  problem_markdown: string;
  user_answer: string;
  score: number;
  mistake_summary: string;
  time_spent_seconds: number;
  created_at: string;
}

export const IMLCO_TOPIC_TITLE =
  "IMLC 2026 — International Machine Learning Competition";

export const IMLCO_PILLARS: ImlcoPillar[] = [
  {
    id: "fundamentals",
    title: "Fundamentals",
    shortTitle: "Fundamentals",
    accentColor: "indigo",
    description:
      "The classical core behind all ML: linear models, SVMs, decision trees, losses, and gradients derived by hand.",
    concepts: [
      {
        label: "Linear Models",
        formula: "y = w^\\top x + b",
        summary:
          "Linear regression, logistic regression, and linear decision boundaries formed by weighted feature combinations.",
        category: "concept",
        estimatedMinutes: 15,
        objective:
          "Derive predictions, log-odds, and linear decision boundaries for linear and logistic regression by hand.",
      },
      {
        label: "Support Vector Machines",
        formula: "\\max_{w,b} \\frac{2}{\\|w\\|}",
        summary:
          "Maximum-margin classifiers separating classes with the widest street, extended to nonlinear data via the kernel trick.",
        category: "concept",
        estimatedMinutes: 18,
        objective:
          "Explain why maximizing margin improves generalization and how kernels compute inner products implicitly.",
      },
      {
        label: "Decision Trees",
        formula: "H(S) = -\\sum_c p_c \\log_2 p_c",
        summary:
          "Axis-aligned recursive partitions chosen using entropy, information gain, or Gini impurity.",
        category: "concept",
        estimatedMinutes: 14,
        objective:
          "Compute entropy and information gain by hand to select the optimal split on a small dataset.",
      },
      {
        label: "Loss Function",
        formula: "L(\\hat{y}, y)",
        summary:
          "A scalar objective measuring how wrong a model's prediction is compared to the true target.",
        category: "principle",
        estimatedMinutes: 12,
        objective:
          "Match MSE, cross-entropy, and hinge loss to regression, classification, and margin tasks and compute values.",
      },
      {
        label: "Gradient",
        formula: "\\nabla_\\theta L(\\theta)",
        summary:
          "The vector of partial derivatives pointing in the direction of steepest increase of the loss surface.",
        category: "mental_model",
        estimatedMinutes: 15,
        objective:
          "Differentiate simple scalar and logistic losses with respect to weights by hand.",
      },
    ],
  },
  {
    id: "optimization_generalization",
    title: "Optimization & Generalization",
    shortTitle: "Optimization",
    accentColor: "amber",
    description:
      "How models actually learn, why loss curves behave the way they do, and how to prevent memorization.",
    concepts: [
      {
        label: "Gradient Descent",
        formula: "\\theta \\leftarrow \\theta - \\eta \\nabla_\\theta L(\\theta)",
        summary:
          "Iterative parameter update stepping opposite the gradient scaled by learning rate eta.",
        category: "skill",
        estimatedMinutes: 15,
        objective:
          "Execute manual gradient descent updates and diagnose learning-rate divergence or slow convergence from loss curves.",
      },
      {
        label: "Bias-Variance Tradeoff",
        formula: "\\text{Err} = \\text{Bias}^2 + \\text{Var} + \\sigma^2",
        summary:
          "Balancing underfitting (high bias from overly simple models) against overfitting (high variance from unstable sensitivity).",
        category: "mental_model",
        estimatedMinutes: 14,
        objective:
          "Diagnose bias vs variance from train/validation curves and pick the right corrective intervention.",
      },
      {
        label: "Regularization",
        formula: "L(\\theta) + \\lambda \\|\\theta\\|^2",
        summary:
          "Penalizing parameter complexity (L2 ridge, L1 lasso, dropout) to trade small bias for better generalization.",
        category: "principle",
        estimatedMinutes: 15,
        objective:
          "Derive the gradient of L2-regularized loss and explain how L1 vs L2 shapes learned weights.",
      },
      {
        label: "Cross-Validation",
        formula: "\\text{CV}_k = \\frac{1}{k}\\sum_{i=1}^{k} E_i",
        summary:
          "Partitioning data into k folds to estimate out-of-sample performance reliably without touching the test set.",
        category: "skill",
        estimatedMinutes: 12,
        objective:
          "Design leak-free k-fold validation splits (including grouped/temporal splits) and interpret variance across folds.",
      },
      {
        label: "Overfitting",
        formula: "E_{\\text{val}} \\gg E_{\\text{train}}",
        summary:
          "When a model memorizes training noise, driving training loss near zero while failing on unseen data.",
        category: "concept",
        estimatedMinutes: 10,
        objective:
          "Spot overfitting early from diverging train/val loss curves and propose at least three fixes.",
      },
    ],
  },
  {
    id: "deep_learning",
    title: "Deep Learning",
    shortTitle: "Deep Learning",
    accentColor: "violet",
    description:
      "Multi-layer learned representations: backpropagation, nonlinearities, CNNs, RNNs, and Transformers.",
    concepts: [
      {
        label: "Backpropagation",
        formula:
          "\\frac{\\partial L}{\\partial \\theta_i} = \\frac{\\partial L}{\\partial y}\\frac{\\partial y}{\\partial \\theta_i}",
        summary:
          "Reverse-mode automatic differentiation applying the chain rule layer by layer to compute every weight gradient.",
        category: "skill",
        estimatedMinutes: 20,
        objective:
          "Trace forward activations and backward gradients through a 2-layer computational graph by hand.",
      },
      {
        label: "Activation Functions",
        formula: "\\text{ReLU}(z) = \\max(0, z)",
        summary:
          "Elementwise nonlinearities (ReLU, sigmoid, softmax) that let stacked layers represent curved functions.",
        category: "concept",
        estimatedMinutes: 12,
        objective:
          "Explain vanishing gradients in sigmoid/tanh, dead ReLU neurons, and when softmax outputs valid probabilities.",
      },
      {
        label: "Convolutional Networks",
        formula: "(I * K)_{i,j} = \\sum_{u,v} I_{i+u,j+v} K_{u,v}",
        summary:
          "Weight-shared spatial filters exploiting locality and translation equivariance on grids like images.",
        category: "concept",
        estimatedMinutes: 16,
        objective:
          "Compute output spatial dimensions and parameter counts for conv layers with padding and stride.",
      },
      {
        label: "Recurrent Networks",
        formula: "h_t = f(W_h h_{t-1} + W_x x_t)",
        summary:
          "Sequential networks carrying a hidden state forward through time, with LSTM/GRU gates stabilizing gradients.",
        category: "concept",
        estimatedMinutes: 15,
        objective:
          "Explain why vanilla RNNs suffer from vanishing/exploding gradients over long sequences and how gating helps.",
      },
      {
        label: "Attention & Transformers",
        formula: "\\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V",
        summary:
          "Dynamic pairwise weighting letting every token attend directly to the most relevant context tokens in parallel.",
        category: "mental_model",
        estimatedMinutes: 20,
        objective:
          "Explain why scaling by sqrt(d_k) stabilizes softmax gradients and compute self-attention complexity O(n^2 d).",
      },
    ],
  },
  {
    id: "frontier_models",
    title: "Frontier Models",
    shortTitle: "Frontier Models",
    accentColor: "sky",
    description:
      "Modern large-scale AI: LLMs, adaptation, LoRA, RAG, quantization, and knowledge distillation.",
    concepts: [
      {
        label: "Large Language Models",
        formula: "P(x_{1:T}) = \\prod_{t=1}^T P(x_t \\mid x_{<t})",
        summary:
          "Autoregressive Transformer models pretrained via next-token prediction over massive text corpora.",
        category: "concept",
        estimatedMinutes: 16,
        objective:
          "Explain causal masking, next-token cross-entropy pretraining, and scaling laws intuitively.",
      },
      {
        label: "Fine-Tuning",
        formula: "\\theta^* = \\arg\\min_\\theta L_{\\text{task}}(\\theta)",
        summary:
          "Continuing training of a pretrained model on narrower task or domain data to specialize behavior.",
        category: "skill",
        estimatedMinutes: 14,
        objective:
          "Compare full fine-tuning vs prompting vs RAG and identify catastrophic forgetting risks.",
      },
      {
        label: "Parameter-Efficient Fine-Tuning (LoRA)",
        formula: "W' = W + \\frac{\\alpha}{r}BA",
        summary:
          "Freezing base weights and learning low-rank adapter matrices B and A to cut trainable parameters drastically.",
        category: "principle",
        estimatedMinutes: 16,
        objective:
          "Compute LoRA trainable parameter counts and reason about rank r trade-offs vs full fine-tuning.",
      },
      {
        label: "Retrieval-Augmented Generation",
        formula: "y \\sim P(y \\mid x, \\text{TopK}(D, x))",
        summary:
          "Grounding LLM generation in dynamically retrieved external documents to reduce hallucination and stay fresh.",
        category: "concept",
        estimatedMinutes: 14,
        objective:
          "Analyze retrieval failure modes (recall vs precision, chunking) separately from generator hallucinations.",
      },
      {
        label: "Quantization",
        formula: "q = \\text{round}\\!\\left(\\frac{x}{s}\\right)",
        summary:
          "Storing weights and activations in fewer bits (INT8/INT4) to slash memory bandwidth and speed inference.",
        category: "skill",
        estimatedMinutes: 14,
        objective:
          "Calculate model memory footprints across FP32, FP16, INT8, and INT4 and discuss quantization error.",
      },
      {
        label: "Distillation",
        formula: "L = (1-\\alpha)L_{\\text{CE}} + \\alpha T^2 D_{KL}(p_T \\| q_T)",
        summary:
          "Training a compact student model to mimic a larger teacher's soft probability distribution (dark knowledge).",
        category: "principle",
        estimatedMinutes: 14,
        objective:
          "Explain why soft targets carry richer gradient signal than one-hot labels and the role of temperature T.",
      },
    ],
  },
  {
    id: "applications",
    title: "Applications",
    shortTitle: "Applications",
    accentColor: "emerald",
    description:
      "Translating ML theory into real domains—vision, NLP, recommenders, healthcare—and choosing metrics that don't lie.",
    concepts: [
      {
        label: "Computer Vision",
        summary:
          "Image classification, object detection (bounding boxes & IoU), and pixel-level segmentation pipelines.",
        category: "concept",
        estimatedMinutes: 14,
        objective:
          "Compute Intersection over Union (IoU) and contrast classification, detection, and segmentation losses.",
      },
      {
        label: "Natural Language Processing",
        summary:
          "Tokenization, embeddings, text classification, translation, and question answering over discrete language.",
        category: "concept",
        estimatedMinutes: 14,
        objective:
          "Explain subword tokenization trade-offs and evaluate sequence tasks using appropriate metrics.",
      },
      {
        label: "Recommender Systems",
        summary:
          "Predicting user-item affinity via collaborative filtering, matrix factorization, and ranking losses.",
        category: "concept",
        estimatedMinutes: 15,
        objective:
          "Identify cold-start, popularity bias, and train/test leakage pitfalls in recommender evaluation.",
      },
      {
        label: "Healthcare Applications",
        summary:
          "Diagnostic support, risk prediction, and medical imaging where calibration, false negatives, and shift are critical.",
        category: "concept",
        estimatedMinutes: 14,
        objective:
          "Weigh sensitivity vs specificity costs and spot subtle confounders or hospital distribution shift.",
      },
      {
        label: "Evaluation Metrics",
        formula: "F_1 = \\frac{2PR}{P + R}",
        summary:
          "Precision, recall, F1, ROC-AUC, and PR-AUC—knowing exactly what failure mode each number hides.",
        category: "principle",
        estimatedMinutes: 15,
        objective:
          "Compute precision, recall, and F1 from a confusion matrix and choose the right metric for a problem cost matrix.",
      },
      {
        label: "Class Imbalance",
        summary:
          "When one class dominates (e.g., 99:1), trivial majority prediction scores high accuracy while failing completely.",
        category: "mental_model",
        estimatedMinutes: 12,
        objective:
          "Diagnose misleading accuracy on skewed datasets and apply weighted loss, resampling, or threshold tuning.",
      },
    ],
  },
  {
    id: "trustworthy_ai",
    title: "Trustworthy AI",
    shortTitle: "Trustworthy AI",
    accentColor: "rose",
    description:
      "How models break, get fooled, or cause uneven harm—and how to build robust, interpretable, aligned systems.",
    concepts: [
      {
        label: "Adversarial Examples",
        formula: "x_{\\text{adv}} = x + \\epsilon \\cdot \\text{sign}(\\nabla_x L)",
        summary:
          "Tiny, imperceptible input perturbations crafted along the input gradient that flip a model's prediction.",
        category: "concept",
        estimatedMinutes: 15,
        objective:
          "Derive a single FGSM perturbation step and explain why high-dimensional linearity enables tiny-norm attacks.",
      },
      {
        label: "Robustness",
        summary:
          "Maintaining reliable performance under distribution shift, corruptions, noise, and adversarial perturbations.",
        category: "principle",
        estimatedMinutes: 14,
        objective:
          "Distinguish covariate shift, label shift, and adversarial shift, and propose concrete stress tests.",
      },
      {
        label: "Fairness",
        summary:
          "Examining whether error rates, calibration, or positive-prediction rates differ unfairly across demographic groups.",
        category: "principle",
        estimatedMinutes: 14,
        objective:
          "Compare demographic parity, equalized odds, and calibration—and why they can mathematically conflict.",
      },
      {
        label: "Alignment",
        summary:
          "Ensuring a model's real-world behavior matches designer intent rather than gaming a proxy reward signal.",
        category: "mental_model",
        estimatedMinutes: 14,
        objective:
          "Identify reward hacking and specification gaming failure modes and connect them to objective design.",
      },
      {
        label: "Interpretability",
        summary:
          "Explaining why a model predicted a result via saliency, SHAP/feature attribution, probing, or sparse circuits.",
        category: "skill",
        estimatedMinutes: 14,
        objective:
          "Critique post-hoc explanations (e.g., spurious correlations, shortcut learning) vs inherently interpretable models.",
      },
    ],
  },
];

export const IMLCO_TOTAL_CONCEPTS = IMLCO_PILLARS.reduce(
  (sum, p) => sum + p.concepts.length,
  0
);

export const IMLCO_SYNAPSES: ImlcoSynapse[] = [
  // Core optimization chain
  {
    sourceLabel: "Loss Function",
    targetLabel: "Gradient",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "To minimize a loss, you first differentiate it to find which direction raises it fastest.",
  },
  {
    sourceLabel: "Gradient",
    targetLabel: "Gradient Descent",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Gradient descent simply steps repeatedly opposite the gradient vector.",
  },
  {
    sourceLabel: "Gradient Descent",
    targetLabel: "Backpropagation",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Backpropagation efficiently computes the gradient vector that gradient descent consumes.",
  },
  {
    sourceLabel: "Linear Models",
    targetLabel: "Loss Function",
    relation: "related",
    strength: 0.8,
    bridgeExplanation: "MSE turns linear regression into a convex loss optimization problem; cross-entropy does the same for logistic regression.",
  },
  {
    sourceLabel: "Linear Models",
    targetLabel: "Support Vector Machines",
    relation: "contrast",
    strength: 0.85,
    bridgeExplanation: "Both draw linear hyperplanes, but logistic regression optimizes log-likelihood while SVMs maximize geometric margin.",
  },
  {
    sourceLabel: "Support Vector Machines",
    targetLabel: "Decision Trees",
    relation: "contrast",
    strength: 0.7,
    bridgeExplanation: "SVMs separate with smooth maximum-margin hyperplanes (or kernels), while trees carve axis-aligned boxes.",
  },
  {
    sourceLabel: "Decision Trees",
    targetLabel: "Interpretability",
    relation: "application",
    strength: 0.8,
    bridgeExplanation: "Shallow decision trees are inherently interpretable—you can read every decision rule directly.",
  },
  // Generalization cluster
  {
    sourceLabel: "Overfitting",
    targetLabel: "Bias-Variance Tradeoff",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Overfitting is the visible symptom of high variance dominating the bias-variance decomposition.",
  },
  {
    sourceLabel: "Regularization",
    targetLabel: "Overfitting",
    relation: "application",
    strength: 0.92,
    bridgeExplanation: "Adding a weight penalty directly shrinks variance and curbs overfitting.",
  },
  {
    sourceLabel: "Regularization",
    targetLabel: "Bias-Variance Tradeoff",
    relation: "analogy",
    strength: 0.85,
    bridgeExplanation: "Increasing lambda intentionally nudges up bias to purchase a larger drop in variance.",
  },
  {
    sourceLabel: "Cross-Validation",
    targetLabel: "Overfitting",
    relation: "application",
    strength: 0.85,
    bridgeExplanation: "Cross-validation exposes overfitting before you ever touch the final test set.",
  },
  {
    sourceLabel: "Regularization",
    targetLabel: "Support Vector Machines",
    relation: "analogy",
    strength: 0.85,
    bridgeExplanation: "Maximizing SVM margin (minimizing ||w||^2) is mathematically equivalent to L2 regularization on hinge loss.",
  },
  // Deep Learning cluster
  {
    sourceLabel: "Activation Functions",
    targetLabel: "Backpropagation",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Activation derivatives multiply through the chain rule—flat saturations cause vanishing gradients.",
  },
  {
    sourceLabel: "Linear Models",
    targetLabel: "Activation Functions",
    relation: "contrast",
    strength: 0.82,
    bridgeExplanation: "Without nonlinear activations, stacking 100 linear layers collapses to a single linear model.",
  },
  {
    sourceLabel: "Backpropagation",
    targetLabel: "Convolutional Networks",
    relation: "application",
    strength: 0.8,
    bridgeExplanation: "Shared conv filters accumulate gradients across every spatial position where they slide.",
  },
  {
    sourceLabel: "Convolutional Networks",
    targetLabel: "Recurrent Networks",
    relation: "analogy",
    strength: 0.78,
    bridgeExplanation: "Both reuse the exact same weights repeatedly—CNNs across space, RNNs across time.",
  },
  {
    sourceLabel: "Recurrent Networks",
    targetLabel: "Attention & Transformers",
    relation: "contrast",
    strength: 0.9,
    bridgeExplanation: "RNNs bottleneck history through a sequential hidden state; Transformers connect every token pair in parallel.",
  },
  {
    sourceLabel: "Convolutional Networks",
    targetLabel: "Computer Vision",
    relation: "application",
    strength: 0.9,
    bridgeExplanation: "Convolutional hierarchies form the classic backbone for classification, detection, and segmentation.",
  },
  // Frontier Models cluster
  {
    sourceLabel: "Attention & Transformers",
    targetLabel: "Large Language Models",
    relation: "prerequisite",
    strength: 0.95,
    bridgeExplanation: "Modern LLMs are scaled causal Transformer stacks trained on next-token cross-entropy.",
  },
  {
    sourceLabel: "Large Language Models",
    targetLabel: "Natural Language Processing",
    relation: "application",
    strength: 0.88,
    bridgeExplanation: "LLMs unify classification, translation, and QA under one general sequence-modeling objective.",
  },
  {
    sourceLabel: "Large Language Models",
    targetLabel: "Fine-Tuning",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Pretraining builds broad knowledge; fine-tuning adapts that base model to a specific task.",
  },
  {
    sourceLabel: "Fine-Tuning",
    targetLabel: "Parameter-Efficient Fine-Tuning (LoRA)",
    relation: "contrast",
    strength: 0.92,
    bridgeExplanation: "LoRA achieves near-full fine-tuning gains while updating only tiny low-rank adapter matrices.",
  },
  {
    sourceLabel: "Large Language Models",
    targetLabel: "Retrieval-Augmented Generation",
    relation: "application",
    strength: 0.88,
    bridgeExplanation: "RAG swaps brittle weight memorization for live external lookup at inference time.",
  },
  {
    sourceLabel: "Large Language Models",
    targetLabel: "Quantization",
    relation: "application",
    strength: 0.82,
    bridgeExplanation: "Quantization shrinks massive LLM weights to 4–8 bits so they fit and run fast on limited memory.",
  },
  {
    sourceLabel: "Distillation",
    targetLabel: "Quantization",
    relation: "contrast",
    strength: 0.78,
    bridgeExplanation: "Quantization lowers bit-precision of the same architecture; distillation trains a smaller architecture altogether.",
  },
  {
    sourceLabel: "Activation Functions",
    targetLabel: "Distillation",
    relation: "analogy",
    strength: 0.75,
    bridgeExplanation: "Temperature-scaled softmax reveals soft inter-class similarities ('dark knowledge') hidden by argmax.",
  },
  // Applications & Evaluation
  {
    sourceLabel: "Evaluation Metrics",
    targetLabel: "Class Imbalance",
    relation: "prerequisite",
    strength: 0.92,
    bridgeExplanation: "Class imbalance is the #1 reason raw accuracy misleads and precision/recall/PR-AUC matter.",
  },
  {
    sourceLabel: "Class Imbalance",
    targetLabel: "Healthcare Applications",
    relation: "application",
    strength: 0.88,
    bridgeExplanation: "Rare diseases make datasets heavily skewed, and false negatives carry far higher cost than false positives.",
  },
  {
    sourceLabel: "Evaluation Metrics",
    targetLabel: "Fairness",
    relation: "analogy",
    strength: 0.85,
    bridgeExplanation: "Fairness checks break down precision, recall, and false-positive rates across demographic subgroups.",
  },
  {
    sourceLabel: "Loss Function",
    targetLabel: "Recommender Systems",
    relation: "application",
    strength: 0.75,
    bridgeExplanation: "Ranking losses optimize relative item order rather than exact numeric rating error.",
  },
  // Trustworthy AI cross-bridges
  {
    sourceLabel: "Gradient",
    targetLabel: "Adversarial Examples",
    relation: "analogy",
    strength: 0.92,
    bridgeExplanation: "Training takes gradient steps on weights to lower loss; FGSM takes a gradient step on the INPUT to raise loss!",
  },
  {
    sourceLabel: "Adversarial Examples",
    targetLabel: "Robustness",
    relation: "prerequisite",
    strength: 0.9,
    bridgeExplanation: "Adversarial sensitivity reveals brittle decision boundaries that fail under worst-case shifts.",
  },
  {
    sourceLabel: "Robustness",
    targetLabel: "Healthcare Applications",
    relation: "application",
    strength: 0.84,
    bridgeExplanation: "Models trained at one hospital often drop sharply under scanner or population shift at another.",
  },
  {
    sourceLabel: "Alignment",
    targetLabel: "Loss Function",
    relation: "analogy",
    strength: 0.86,
    bridgeExplanation: "Misalignment often happens when a model optimizes an imperfect proxy loss function too effectively.",
  },
  {
    sourceLabel: "Interpretability",
    targetLabel: "Robustness",
    relation: "application",
    strength: 0.8,
    bridgeExplanation: "Saliency and attribution expose shortcut learning (e.g., relying on watermarks instead of anatomy).",
  },
];

export const IMLCO_BOOKS: ImlcoBookGroup[] = [
  {
    category: "Machine Learning Foundations",
    books: [
      {
        title: "Artificial Intelligence: A Modern Approach",
        authors: "Stuart Russell & Peter Norvig",
        publisher: "Pearson",
      },
      {
        title: "Pattern Recognition and Machine Learning",
        authors: "Christopher M. Bishop",
        publisher: "Springer",
      },
      {
        title: "Probabilistic Machine Learning: An Introduction",
        authors: "Kevin P. Murphy",
        publisher: "MIT Press",
      },
      {
        title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow",
        authors: "Aurélien Géron",
        publisher: "O'Reilly Media",
      },
      {
        title: "Understanding Machine Learning: From Theory to Algorithms",
        authors: "Shai Shalev-Shwartz & Shai Ben-David",
        publisher: "Cambridge University Press",
      },
    ],
  },
  {
    category: "Statistical Learning",
    books: [
      {
        title: "An Introduction to Statistical Learning",
        authors: "Gareth James, Daniela Witten, Trevor Hastie & Robert Tibshirani",
        publisher: "Springer",
      },
      {
        title: "The Elements of Statistical Learning",
        authors: "Trevor Hastie, Robert Tibshirani & Jerome Friedman",
        publisher: "Springer",
      },
    ],
  },
  {
    category: "Deep Learning",
    books: [
      {
        title: "Deep Learning",
        authors: "Ian Goodfellow, Yoshua Bengio & Aaron Courville",
        publisher: "MIT Press",
      },
      {
        title: "Deep Learning: Foundations and Concepts",
        authors: "Christopher M. Bishop & Hugh Bishop",
        publisher: "Springer",
      },
      {
        title: "Understanding Deep Learning",
        authors: "Simon J.D. Prince",
        publisher: "MIT Press",
      },
      {
        title: "Deep Learning with Python",
        authors: "François Chollet",
        publisher: "Manning Publications",
      },
      {
        title: "Dive into Deep Learning",
        authors: "Aston Zhang, Zachary C. Lipton, Mu Li & Alexander J. Smola",
        publisher: "Cambridge University Press",
      },
    ],
  },
  {
    category: "Mathematics for Machine Learning",
    books: [
      {
        title: "Mathematics for Machine Learning",
        authors: "Marc Peter Deisenroth, A. Aldo Faisal & Cheng Soon Ong",
        publisher: "Cambridge University Press",
      },
      {
        title: "Introduction to Linear Algebra",
        authors: "Gilbert Strang",
        publisher: "Wellesley-Cambridge Press",
      },
      {
        title: "Introduction to Probability",
        authors: "Dimitri P. Bertsekas & John N. Tsitsiklis",
        publisher: "Athena Scientific",
      },
      {
        title: "All of Statistics: A Concise Course in Statistical Inference",
        authors: "Larry Wasserman",
        publisher: "Springer",
      },
      {
        title: "Convex Optimization",
        authors: "Stephen Boyd & Lieven Vandenberghe",
        publisher: "Cambridge University Press",
      },
    ],
  },
  {
    category: "NLP, Vision & Reinforcement Learning",
    books: [
      {
        title: "Speech and Language Processing",
        authors: "Daniel Jurafsky & James H. Martin",
        publisher: "Pearson",
      },
      {
        title: "Computer Vision: Algorithms and Applications",
        authors: "Richard Szeliski",
        publisher: "Springer",
      },
      {
        title: "Reinforcement Learning: An Introduction",
        authors: "Richard S. Sutton & Andrew G. Barto",
        publisher: "MIT Press",
      },
    ],
  },
];

export const IMLCO_STARTER_PROBLEMS: ImlcoStarterProblem[] = [
  {
    id: "starter-fundamentals-logistic",
    title: "Hand-Derive the Logistic Regression Gradient",
    pillar: "fundamentals",
    round_type: "derivation",
    difficulty: "intermediate",
    estimated_minutes: 15,
    key_concepts: ["Linear Models", "Loss Function", "Gradient"],
    problem_markdown: `A binary classifier predicts $\\hat{y} = \\sigma(z)$ where $z = w^\\top x + b$ and $\\sigma(z) = \\frac{1}{1 + e^{-z}}$.

The binary cross-entropy loss for a single example $(x, y)$ with $y \\in \\{0, 1\\}$ is:

$$L(\\hat{y}, y) = -\\big[y \\log \\hat{y} + (1 - y) \\log(1 - \\hat{y})\\big]$$

1. Show that $\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))$.
2. Using the chain rule, derive the simplified gradient $\\frac{\\partial L}{\\partial z}$.
3. State $\\nabla_w L$ and $\\frac{\\partial L}{\\partial b}$, and explain intuitively why the error term looks identical to linear regression with MSE.`,
    hints: [
      "Rewrite sigmoid as $(1 + e^{-z})^{-1}$ before differentiating.",
      "Compute $\\frac{\\partial L}{\\partial \\hat{y}}$ separately and notice the denominators $\\hat{y}(1-\\hat{y})$ will cancel with $\\sigma'(z)$.",
      "For part 3, multiply $\\frac{\\partial L}{\\partial z}$ by $\\frac{\\partial z}{\\partial w} = x$ and $\\frac{\\partial z}{\\partial b} = 1$.",
    ],
    reference_solution_markdown: `### 1. Sigmoid derivative
$$\\sigma'(z) = -(1 + e^{-z})^{-2}(-e^{-z}) = \\frac{e^{-z}}{(1+e^{-z})^2} = \\frac{1}{1+e^{-z}} \\cdot \\frac{e^{-z}}{1+e^{-z}} = \\sigma(z)(1 - \\sigma(z))$$

### 2. Gradient w.r.t. logit $z$
$$\\frac{\\partial L}{\\partial \\hat{y}} = -\\frac{y}{\\hat{y}} + \\frac{1 - y}{1 - \\hat{y}} = \\frac{\\hat{y} - y}{\\hat{y}(1 - \\hat{y})}$$

Multiply by $\\sigma'(z) = \\hat{y}(1 - \\hat{y})$:

$$\\frac{\\partial L}{\\partial z} = \\frac{\\hat{y} - y}{\\hat{y}(1 - \\hat{y})} \\cdot \\hat{y}(1 - \\hat{y}) = \\hat{y} - y$$

### 3. Parameter gradients & intuition
$$\\nabla_w L = (\\hat{y} - y)x, \\qquad \\frac{\\partial L}{\\partial b} = \\hat{y} - y$$

Because cross-entropy is the negative log-likelihood of a Bernoulli distribution (a canonical generalized linear model), the nonlinear saturation cancels cleanly—so confident wrong predictions produce a large linear gradient instead of stalling near zero.`,
    common_traps: [
      "Sign error when differentiating $1 - \\hat{y}$ inside $\\log(1 - \\hat{y})$.",
      "Forgetting to cancel $\\hat{y}(1 - \\hat{y})$ and leaving a messy fraction.",
    ],
  },
  {
    id: "starter-opt-l2",
    title: "L2 Regularization, Loss Curves & Weight Decay",
    pillar: "optimization_generalization",
    round_type: "qualification",
    difficulty: "intermediate",
    estimated_minutes: 15,
    key_concepts: ["Gradient Descent", "Regularization", "Overfitting", "Bias-Variance Tradeoff"],
    problem_markdown: `Consider regularized empirical risk:

$$J(\\theta) = L(\\theta) + \\frac{\\lambda}{2} \\|\\theta\\|_2^2, \\qquad \\lambda > 0$$

1. Write one gradient descent update step $\\theta_{t+1}$ with learning rate $\\eta$, and rewrite it to show **why** L2 regularization is called *weight decay*.
2. During training, you observe:
   - Epoch 1–10: Train loss drops $2.1 \\to 0.7$, Val loss drops $2.2 \\to 0.85$.
   - Epoch 11–50: Train loss drops $0.7 \\to 0.04$, Val loss climbs $0.85 \\to 1.95$.
   Diagnose what is happening using the **Bias-Variance Tradeoff**, and propose 3 concrete fixes (explaining how each changes bias or variance).`,
    hints: [
      "Take the gradient of $\\frac{\\lambda}{2}\\|\\theta\\|_2^2$: the factor of 2 cancels neatly.",
      "Factor out $(1 - \\eta\\lambda)$ in front of $\\theta_t$.",
      "A giant gap where train loss approaches 0 while val loss climbs is classic overfitting (high variance).",
    ],
    reference_solution_markdown: `### 1. Weight decay equivalence
$$\\nabla_\\theta J(\\theta) = \\nabla_\\theta L(\\theta) + \\lambda \\theta$$

$$\\theta_{t+1} = \\theta_t - \\eta\\big(\\nabla_\\theta L(\\theta_t) + \\lambda \\theta_t\\big) = (1 - \\eta\\lambda)\\theta_t - \\eta \\nabla_\\theta L(\\theta_t)$$

Before applying the gradient step, the parameter vector is shrunk multiplicatively by $(1 - \\eta\\lambda) < 1$—literally decaying weights toward zero.

### 2. Diagnosis & 3 fixes
This is **overfitting (high variance)**: the model memorized training noise after ~epoch 10.
- **Increase $\\lambda$ (L2/dropout):** Slightly increases bias, strongly reduces variance by shrinking large noisy weights.
- **Early stopping (at epoch ~10):** Restricts effective model complexity, reducing variance.
- **More training data / augmentation:** Lowers variance without increasing bias (often the best fix when feasible).`,
    common_traps: [
      "Forgetting the learning rate $\\eta$ inside the weight-decay factor $(1 - \\eta\\lambda)$.",
      "Misdiagnosing rising validation loss as a too-low learning rate.",
    ],
  },
  {
    id: "starter-dl-attention",
    title: "Why Transformers Scale Dot-Product Attention by $1/\\sqrt{d_k}$",
    pillar: "deep_learning",
    round_type: "final_timed",
    difficulty: "advanced",
    estimated_minutes: 20,
    key_concepts: ["Attention & Transformers", "Activation Functions", "Backpropagation"],
    problem_markdown: `In scaled dot-product attention:

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V$$

Suppose entries of vectors $q, k \\in \\mathbb{R}^{d_k}$ are independent random variables with mean $0$ and variance $1$.

1. Compute $\\mathbb{E}[q^\\top k]$ and $\\text{Var}(q^\\top k)$.
2. Explain quantitatively what happens to the **softmax probabilities and gradients** when $d_k = 512$ *without* the $1/\\sqrt{d_k}$ scaling.
3. For a sequence of length $n$ and dimension $d_k$, what is the time/memory complexity of computing $QK^\\top$? Why is this a bottleneck for long documents?`,
    hints: [
      "For independent zero-mean unit-variance $q_i, k_i$, $\\text{Var}(q_i k_i) = \\mathbb{E}[q_i^2]\\mathbb{E}[k_i^2] - (\\mathbb{E}[q_i k_i])^2 = 1$.",
      "Without scaling, the standard deviation grows as $\\sqrt{512} \\approx 22.6$, pushing one logit way above the rest.",
      "Count the dimensions of the matrix product $(n \\times d_k)(d_k \\times n)$.",
    ],
    reference_solution_markdown: `### 1. Mean and variance of dot product
$$q^\\top k = \\sum_{i=1}^{d_k} q_i k_i$$

By independence and zero mean:
- $\\mathbb{E}[q^\\top k] = \\sum_{i=1}^{d_k} \\mathbb{E}[q_i]\\mathbb{E}[k_i] = 0$.
- $\\text{Var}(q^\\top k) = \\sum_{i=1}^{d_k} \\text{Var}(q_i k_i) = d_k$.

### 2. Why scaling prevents vanishing gradients
When $d_k = 512$, standard deviation is $\\sqrt{512} \\approx 22.6$. Large logit differences push **softmax** into its saturated corners (one entry $\\approx 1$, all others $\\approx 0$). Because the softmax Jacobian contains $p_i(\\delta_{ij} - p_j)$, saturation makes gradients vanish near $0$, halting learning. Dividing by $\\sqrt{d_k}$ restores unit variance.

### 3. Complexity bottleneck
$Q \\in \\mathbb{R}^{n \\times d_k}$ and $K^\\top \\in \\mathbb{R}^{d_k \\times n}$ yield an $n \\times n$ attention matrix:
- **Time:** $O(n^2 d_k)$
- **Memory:** $O(n^2)$

Doubling context length quadruples attention memory and compute.`,
    common_traps: [
      "Dividing by $d_k$ instead of $\\sqrt{d_k}$ (remember $\\text{Var}(cX) = c^2 \\text{Var}(X)$).",
      "Saying scaling 'makes attention faster'—it stabilizes gradients, it does not change asymptotic complexity.",
    ],
  },
  {
    id: "starter-frontier-lora",
    title: "LoRA Parameter Budget & Memory Calculation",
    pillar: "frontier_models",
    round_type: "qualification",
    difficulty: "intermediate",
    estimated_minutes: 15,
    key_concepts: ["Parameter-Efficient Fine-Tuning (LoRA)", "Quantization", "Fine-Tuning"],
    problem_markdown: `A Transformer layer contains a linear projection matrix $W \\in \\mathbb{R}^{4096 \\times 4096}$.

1. How many parameters are updated during **full fine-tuning** of $W$?
2. Instead, we apply **LoRA** with rank $r = 16$: $W' = W + \\frac{\\alpha}{r}BA$, freezing $W$. What are the shapes of $A$ and $B$, how many trainable parameters do they add, and what percentage of $W$ is that?
3. Explain **why** $B$ is initialized to zero while $A$ uses random Gaussian initialization (what would happen if both were zero?), and why LoRA adds **zero extra inference latency** once merged.`,
    hints: [
      "Match matrix dimensions so $BA$ is $4096 \\times 4096$ with inner dimension $r = 16$.",
      "At step 0, we want the adapted model to behave identically to the pretrained base model.",
      "If both $A = 0$ and $B = 0$, check $\\frac{\\partial L}{\\partial A}$ and $\\frac{\\partial L}{\\partial B}$ at step 0.",
    ],
    reference_solution_markdown: `### 1. Full fine-tuning
$4096 \\times 4096 = 16{,}777{,}216$ trainable parameters ($\approx 16.8$M).

### 2. LoRA parameter count ($r = 16$)
- $A \\in \\mathbb{R}^{16 \\times 4096}$, $B \\in \\mathbb{R}^{4096 \\times 16}$.
- Total trainable parameters: $16 \\times 4096 + 4096 \\times 16 = 131{,}072$.
- Fraction of $W$: $\\frac{131{,}072}{16{,}777{,}216} = \\frac{2r}{d} = \\frac{32}{4096} \\approx 0.78\\%$.

### 3. Initialization & zero-latency merging
- With $B = 0, A \\sim \\mathcal{N}(0, \\sigma^2)$, $\\Delta W = BA = 0$ at initialization so training starts cleanly from the pretrained model. Meanwhile $\\frac{\\partial L}{\\partial B} \\propto A^\\top \\neq 0$, allowing $B$ to immediately move away from zero. If both were zero, both gradients would vanish identically (symmetry trap).
- At deployment, precompute $W_{\\text{merged}} = W + \\frac{\\alpha}{r}BA$ once; inference executes the exact same single matrix multiplication as the base model.`,
    common_traps: [
      "Computing $r \\times d$ instead of $2 \\times r \\times d$ (forgetting both matrices).",
      "Claiming $A$ and $B$ can both be initialized to zero.",
    ],
  },
  {
    id: "starter-apps-imbalance",
    title: "The 99% Accuracy Trap in Healthcare Screening",
    pillar: "applications",
    round_type: "qualification",
    difficulty: "beginner",
    estimated_minutes: 12,
    key_concepts: ["Evaluation Metrics", "Class Imbalance", "Healthcare Applications"],
    problem_markdown: `A rare disease affects $1\\%$ of patients in a screening dataset of $10{,}000$ people ($100$ positive, $9{,}900$ negative).

Model A is a dummy classifier that predicts **Negative** for everyone.
Model B achieves: $TP = 90$, $FN = 10$, $FP = 900$, $TN = 9{,}000$.

1. Compute **Accuracy**, **Precision**, **Recall**, and **$F_1$** for both Model A and Model B.
2. Why does Accuracy make Model A look dramatically better even though it is clinically useless?
3. Explain one modeling change (loss or threshold) you would apply to improve Model B's operating point.`,
    hints: [
      "Precision $= TP / (TP + FP)$, Recall $= TP / (TP + FN)$.",
      "For Model A, $TP = 0$, so Recall is $0$.",
      "Consider the asymmetry between missing a disease ($FN$) vs triggering a follow-up test ($FP$).",
    ],
    reference_solution_markdown: `### 1. Metrics comparison
- **Model A (always Negative):**
  - Accuracy $= 9{,}900 / 10{,}000 = 99.0\\%$
  - Recall $= 0 / 100 = 0.0\\%$ (Precision undefined / $0$, $F_1 = 0$).
- **Model B:**
  - Accuracy $= (90 + 9{,}000) / 10{,}000 = 90.9\\%$
  - Precision $= 90 / (90 + 900) = 9.09\\%$
  - Recall $= 90 / (90 + 10) = 90.0\\%$
  - $F_1 = \\frac{2 \\cdot 0.0909 \\cdot 0.90}{0.0909 + 0.90} \\approx 0.165$

### 2. Why accuracy lies
With 99:1 imbalance, accuracy weights every negative equally with every positive, rewarding trivial majority-class prediction while hiding 100% failure on the rare positive cases that matter clinically.

### 3. Operating-point improvement
Adjust the decision threshold using the PR curve / cost matrix (or use **class-weighted cross-entropy / focal loss** during training) to trade false positives against missed diagnoses explicitly, and track **PR-AUC** instead of accuracy.`,
    common_traps: [
      "Confusing Precision (out of predicted positives) with Recall (out of actual positives).",
      "Relying on ROC-AUC alone without checking Precision at high Recall on severely skewed classes.",
    ],
  },
  {
    id: "starter-trust-fgsm",
    title: "Single-Step Adversarial Attack (FGSM) & Gradient Sign",
    pillar: "trustworthy_ai",
    round_type: "final_timed",
    difficulty: "advanced",
    estimated_minutes: 18,
    key_concepts: ["Adversarial Examples", "Robustness", "Gradient", "Interpretability"],
    problem_markdown: `The Fast Gradient Sign Method (FGSM) crafts an adversarial input constrained within an $\\ell_\\infty$ ball $\\|x_{\\text{adv}} - x\\|_\\infty \\le \\epsilon$:

$$x_{\\text{adv}} = x + \\epsilon \\cdot \\text{sign}\\big(\\nabla_x L(f_\\theta(x), y)\\big)$$

1. Contrast the objective and differentiation variable of **FGSM** versus standard **Gradient Descent** training.
2. Suppose a linear classifier uses weights $w \\in \\mathbb{R}^{1000}$ with average magnitude $|w_i| = 0.05$, and $\\epsilon = 0.02$. Using first-order dot product change $w^\\top (x_{\\text{adv}} - x)$, calculate the **total shift in the logit**!
3. Why does this tiny per-pixel perturbation ($\epsilon = 0.02$, visually invisible) flip high-dimensional models so easily?`,
    hints: [
      "Training minimizes $L$ w.r.t. $\\theta$; FGSM maximizes $L$ w.r.t. $x$.",
      "For a linear logit $w^\\top x$, $\\text{sign}(\\nabla_x) = \\text{sign}(w)$, so every term $w_i \\cdot \\epsilon \\cdot \\text{sign}(w_i) = \\epsilon |w_i|$ adds constructively!",
      "Multiply $1000 \\times 0.02 \\times 0.05$.",
    ],
    reference_solution_markdown: `### 1. FGSM vs Gradient Descent
- **Gradient Descent (training):** *Minimizes* loss w.r.t. model weights $\\theta$ (minus sign).
- **FGSM (attack):** *Maximizes* loss w.r.t. the input $x$ while keeping weights $\\theta$ frozen (plus sign), constrained so every pixel shifts by at most $\\epsilon$.

### 2. Total logit shift
For logit $z = w^\\top x$, each coordinate contributes $\\epsilon |w_i|$ in the same direction:

$$\\Delta z = \\epsilon \\sum_{i=1}^{1000} |w_i| = 0.02 \\times (1000 \\times 0.05) = 1.0$$

Even though every single pixel moved by only $0.02$, the combined logit jumped by **+1.0** (easily flipping probabilities across the decision boundary!).

### 3. Why high dimensions amplify tiny noise
In dimension $d$, an $\\ell_\\infty$-bounded perturbation has $\\ell_2$ norm $\\epsilon\\sqrt{d}$ and inner product scaling as $\\epsilon d$ with aligned weights. Even very small $\\epsilon$ accumulates linearly with input dimensionality—the core insight of Goodfellow et al.'s linearity hypothesis.`,
    common_traps: [
      "Taking the gradient w.r.t. weights $\\theta$ instead of the input $x$.",
      "Assuming a tiny $\\epsilon = 0.02$ implies a tiny change to the classifier's logit.",
    ],
  },
  // --- 6 ADDITIONAL OFFLINE PROBLEMS (2 per pillar total = 12) ---
  {
    id: "starter-fundamentals-entropy",
    title: "Decision Tree Entropy & Information Gain Split",
    pillar: "fundamentals",
    round_type: "qualification",
    difficulty: "beginner",
    estimated_minutes: 14,
    key_concepts: ["Decision Trees", "Loss Function"],
    problem_markdown: `A dataset $S$ has $8$ training examples: **$4$ positive ($+$)** and **$4$ negative ($-$)**.

We consider splitting $S$ on binary feature $A$:
- $A = 0$: $4$ examples ($3$ positive, $1$ negative)
- $A = 1$: $4$ examples ($1$ positive, $3$ negative)

1. Compute the parent Shannon entropy $H(S) = -\\sum_c p_c \\log_2 p_c$.
2. Compute the child entropy $H(S_{A=0})$ (note that by symmetry $H(S_{A=1}) = H(S_{A=0})$). Use $\\log_2(3) \\approx 1.585$.
3. Calculate the **Information Gain** $\\text{IG}(S, A)$ and explain why splitting on an ID column would artificially maximize IG while ruining generalization.`,
    hints: [
      "For a 50/50 binary split, $p_+ = p_- = 0.5$ and $\\log_2(0.5) = -1$.",
      "$H(3/4, 1/4) = -\\frac{3}{4}\\log_2(3/4) - \\frac{1}{4}\\log_2(1/4) = 2 - \\frac{3}{4}\\log_2(3)$.",
      "$\\text{IG}(S, A) = H(S) - \\sum_v \\frac{|S_v|}{|S|} H(S_v)$.",
    ],
    reference_solution_markdown: `### 1. Parent entropy
$$H(S) = -0.5\\log_2(0.5) - 0.5\\log_2(0.5) = 0.5 + 0.5 = 1.0\\text{ bit}$$

### 2. Child entropy
$$H(S_{A=0}) = -\\frac{3}{4}(\\log_2 3 - 2) - \\frac{1}{4}(-2) = 2 - \\frac{3}{4}(1.585) \\approx 0.811\\text{ bits}$$

By symmetry, $H(S_{A=1}) \\approx 0.811$ bits.

### 3. Information Gain & ID-column trap
$$\\text{IG}(S, A) = 1.0 - \\left(\\frac{4}{8}(0.811) + \\frac{4}{8}(0.811)\\right) = 1.0 - 0.811 = 0.189\\text{ bits}$$

An arbitrary ID column puts **one example per leaf**, driving every child entropy to $0$ (maximal IG $= 1.0$ bit) while purely memorizing training IDs with zero predictive power on unseen examples.`,
    common_traps: [
      "Using natural log ($\\ln$) instead of $\\log_2$ when reporting entropy in bits.",
      "Forgetting to weight child entropies by $|S_v| / |S|$.",
    ],
  },
  {
    id: "starter-opt-cv-leakage",
    title: "K-Fold Data Leakage & Validation Variance",
    pillar: "optimization_generalization",
    round_type: "qualification",
    difficulty: "intermediate",
    estimated_minutes: 14,
    key_concepts: ["Cross-Validation", "Overfitting", "Regularization"],
    problem_markdown: `A student trains a classifier on $2{,}000$ blood samples collected from **$400$ patients** ($5$ readings per patient) using this pipeline:

1. Fit \`StandardScaler\` on **all $2{,}000$ rows**.
2. Randomly split the $2{,}000$ rows into 5-fold Cross-Validation.
3. Tune 50 hyperparameters on the CV average and report the best CV score as the final test accuracy.

Identify **three distinct sources of optimistic bias / data leakage** in this pipeline, and rewrite the exact leak-free validation protocol.`,
    hints: [
      "Think about what information Step 1 passes from validation folds into training folds.",
      "Think about how $5$ readings from the same patient behave across random row splits.",
      "Selecting the max of 50 noisy hyperparameter estimates creates selection bias on the CV score itself.",
    ],
    reference_solution_markdown: `### Three sources of leakage / optimistic bias
1. **Preprocessing leakage (Step 1):** Fitting mean/std on all rows leaks validation distribution statistics into training. Every fold must fit scalers *only* on its training split.
2. **Entity/patient leakage (Step 2):** Random splitting puts the same patient's measurements in both train and validation, letting the model memorize patient baselines instead of generalizing to new patients. Use **GroupKFold** grouped by \`patient_id\`.
3. **Hyperparameter selection bias (Step 3):** Picking the winner among 50 models on the same CV score inflates reported performance (winner's curse).

### Leak-free protocol
- Hold out an untouched **grouped test set** (e.g., 80 patients) first.
- Run **GroupKFold CV** over the remaining 320 patients, wrapping \`StandardScaler\` + model inside a single **Pipeline** so scaling refits strictly inside each training fold.
- Evaluate the single chosen pipeline **once** on the held-out test patients.`,
    common_traps: [
      "Assuming 5-fold CV automatically prevents overfitting even when scalers are fit before splitting.",
      "Tuning endlessly on the final test set instead of using nested CV or a separate held-out test split.",
    ],
  },
  {
    id: "starter-dl-backprop-cnn",
    title: "2-Layer Backprop Gradient & CNN Spatial Dimensions",
    pillar: "deep_learning",
    round_type: "derivation",
    difficulty: "intermediate",
    estimated_minutes: 18,
    key_concepts: ["Backpropagation", "Convolutional Networks", "Activation Functions"],
    problem_markdown: `### Part A — Scalar Chain Rule
A tiny 2-layer network computes $h = \\text{ReLU}(w_1 x)$ and $\\hat{y} = w_2 h$, with loss $L = \\frac{1}{2}(\\hat{y} - y)^2$.
Given $x = 2$, $w_1 = 1$, $w_2 = -1$, and $y = 2$, compute the forward values and **exact gradients** $\\frac{\\partial L}{\\partial w_2}$ and $\\frac{\\partial L}{\\partial w_1}$.

### Part B — CNN Output Shape & Params
An RGB image batch $(3, 64, 64)$ enters a \`Conv2d\` layer with $16$ filters, kernel size $K = 3$, padding $P = 1$, and stride $S = 2$ (with bias terms). Compute the **output tensor shape** and **total trainable parameters**.`,
    hints: [
      "Since $w_1 x = 2 > 0$, $\\text{ReLU}'(2) = 1$.",
      "For Part B, apply $H_{\\text{out}} = \\lfloor (H + 2P - K)/S \\rfloor + 1$ to both height and width.",
      "Each filter has shape $(C_{\\text{in}}, K, K)$ plus $1$ bias scalar.",
    ],
    reference_solution_markdown: `### Part A — Forward & Backward
- Forward: $z_1 = w_1 x = 2$, $h = \\text{ReLU}(2) = 2$, $\\hat{y} = (-1)(2) = -2$.
- Error: $\\frac{\\partial L}{\\partial \\hat{y}} = \\hat{y} - y = -2 - 2 = -4$.
- $\\frac{\\partial L}{\\partial w_2} = (\\hat{y} - y) \\cdot h = (-4)(2) = -8$.
- $\\frac{\\partial L}{\\partial h} = (-4)w_2 = (-4)(-1) = 4$.
- Since $z_1 = 2 > 0$, $\\text{ReLU}'(z_1) = 1$, so $\\frac{\\partial L}{\\partial w_1} = 4 \\cdot 1 \\cdot x = 4(2) = 8$.

### Part B — Conv2d Shape & Parameters
- Spatial size: $\\left\\lfloor \\frac{64 + 2(1) - 3}{2} \\right\\rfloor + 1 = \\lfloor 31.5 \\rfloor + 1 = 32$.
- **Output shape:** $(16, 32, 32)$.
- **Trainable params:** $16 \\times (3 \\times 3 \\times 3 + 1) = 16 \\times 28 = 448$ parameters.`,
    common_traps: [
      "Forgetting to multiply by input channels $C_{\\text{in}} = 3$ or omitting the $16$ bias terms.",
      "Applying $\\text{ReLU}'(z) = 1$ even when $z \\le 0$ (dead neuron gradient is $0$).",
    ],
  },
  {
    id: "starter-frontier-quant-rag",
    title: "INT4 Quantization Memory & RAG Failure Diagnosis",
    pillar: "frontier_models",
    round_type: "qualification",
    difficulty: "intermediate",
    estimated_minutes: 15,
    key_concepts: ["Quantization", "Retrieval-Augmented Generation", "Large Language Models"],
    problem_markdown: `### Part A — LLM Memory Footprint
A $70$B-parameter LLM is stored in:
1. **FP16** ($2$ bytes/param)
2. **INT4** ($0.5$ bytes/param, ignoring tiny scaling factors)

Calculate raw weight memory in **GB** (using $10^9$ bytes/GB) for both, and explain why LLM inference on a single GPU is often **memory-bandwidth bound**.

### Part B — Debugging a RAG Pipeline
Your enterprise RAG chatbot answers a policy question incorrectly even though the correct paragraph *exists* in the company wiki. Outline a **2-stage diagnostic check** that separates a **retriever failure** from a **generator failure**, and give one targeted fix for each.`,
    hints: [
      "Multiply $70 \\times 2$ GB vs $70 \\times 0.5$ GB.",
      "During autoregressive decoding, generating 1 token reads every weight from VRAM.",
      "Inspect the exact Top-$K$ retrieved chunks *before* blaming the LLM.",
    ],
    reference_solution_markdown: `### Part A — Memory Footprint
- **FP16:** $70 \\times 10^9 \\times 2 = 140$ GB (exceeds a single 80 GB GPU!).
- **INT4:** $70 \\times 10^9 \\times 0.5 = 35$ GB (fits on a single 48–80 GB GPU with room for KV cache).

Because autoregressive generation processes one token at a time, arithmetic intensity is low: the GPU spends most cycles streaming billions of weights from VRAM to compute units—so halving/quartering bitwidth directly speeds up tokens/sec.

### Part B — 2-Stage RAG Diagnosis
1. **Check the Top-$K$ retrieved chunks:**
   - If the true paragraph is **missing** $\\rightarrow$ **Retriever failure** (low recall). Fix: adjust chunk size/overlap, add hybrid BM25 + dense search, or add a reranker.
   - If the true paragraph is **present** but the answer ignores or contradicts it $\\rightarrow$ **Generator failure**. Fix: tighten grounding instructions, require inline citations, shorten noisy context, or fine-tune on grounded QA.`,
    common_traps: [
      "Forgetting KV-cache and activation memory when planning real deployment VRAM.",
      "Prompt-tuning the LLM endlessly when the retriever never fetched the right document.",
    ],
  },
  {
    id: "starter-apps-iou-recsys",
    title: "Object Detection IoU & Recommender Cold-Start Bias",
    pillar: "applications",
    round_type: "qualification",
    difficulty: "beginner",
    estimated_minutes: 14,
    key_concepts: ["Computer Vision", "Recommender Systems", "Evaluation Metrics"],
    problem_markdown: `### Part A — IoU Calculation
An axis-aligned ground-truth bounding box covers $x \\in [10, 30],\\ y \\in [10, 30]$.
A predicted box covers $x \\in [20, 40],\\ y \\in [10, 30]$.

Compute the **Intersection over Union (IoU)** and state whether this prediction counts as a True Positive at the standard detection threshold $\\text{IoU} \\ge 0.5$.

### Part B — Recommender Systems Pitfalls
A streaming app trains a matrix factorization recommender using random train/test splits of user-item clicks. Explain **two failure modes**: (1) **cold-start users/items** and (2) **temporal leakage**, and propose one concrete fix for each.`,
    hints: [
      "Overlap width is $30 - 20 = 10$ and height is $30 - 10 = 20$.",
      "Union area $= \\text{Area}(A) + \\text{Area}(B) - \\text{Area}(A \\cap B)$.",
      "Think about predicting clicks from yesterday using interactions from tomorrow.",
    ],
    reference_solution_markdown: `### Part A — IoU
- $\\text{Area}(B_{\\text{true}}) = 20 \\times 20 = 400$
- $\\text{Area}(B_{\\text{pred}}) = 20 \\times 20 = 400$
- $\\text{Area}(B_{\\text{pred}} \\cap B_{\\text{true}}) = 10 \\times 20 = 200$
- $\\text{Area}(B_{\\text{pred}} \\cup B_{\\text{true}}) = 400 + 400 - 200 = 600$
- $\\text{IoU} = \\frac{200}{600} = \\frac{1}{3} \\approx 0.333$.

Since $0.333 < 0.5$, it is a **False Positive** (and the missed ground-truth object is a False Negative) at $\\text{IoU} \\ge 0.5$.

### Part B — Recommender Pitfalls
1. **Cold-start:** Pure collaborative filtering has no learned embedding for brand-new users or items. *Fix:* combine content features (metadata, genres, embeddings) in a **hybrid recommender** or use popularity/onboarding priors.
2. **Temporal leakage:** Random splits allow future clicks to predict past clicks. *Fix:* split strictly **by timestamp** (train on past, validate/test on future).`,
    common_traps: [
      "Adding areas $400 + 400 = 800$ for the union instead of subtracting the $200$ overlap.",
      "Using random k-fold splits for time-ordered recommendation logs.",
    ],
  },
  {
    id: "starter-trust-fairness-shift",
    title: "Distribution Shift Taxonomy & Fairness Metrics",
    pillar: "trustworthy_ai",
    round_type: "final_timed",
    difficulty: "advanced",
    estimated_minutes: 16,
    key_concepts: ["Robustness", "Interpretability", "Healthcare Applications"],
    problem_markdown: `### Part A — Identify the Shift
Classify each deployment failure as **covariate shift**, **label shift**, or **concept drift**:
1. A pneumonia X-ray classifier trained in Hospital A is deployed in Hospital B with newer scanners producing brighter images, while disease physiology is identical.
2. Fraudsters invent a brand-new scam pattern that flips which transaction features indicate fraud.
3. During winter flu season, the baseline fraction of positive flu tests jumps from $5\\%$ to $30\\%$, while symptom likelihoods given flu stay the same.

### Part B — Demographic Parity vs Equalized Odds
A binary hiring/loan model is evaluated across two groups $A$ and $B$. Contrast **Demographic Parity** with **Equalized Odds**, and explain one realistic scenario where forcing exact Demographic Parity can conflict with Equalized Odds.`,
    hints: [
      "Covariate shift: $P(X)$ changes, $P(Y|X)$ fixed. Label shift: $P(Y)$ changes, $P(X|Y)$ fixed. Concept drift: $P(Y|X)$ changes.",
      "Demographic parity equates $P(\\hat{Y}=1 \\mid G)$. Equalized odds equates both TPR and FPR across groups.",
    ],
    reference_solution_markdown: `### Part A — Shift Taxonomy
1. **Covariate shift:** Input distribution $P(X)$ changed (scanner brightness), while $P(Y \\mid X)$ is unchanged.
2. **Concept drift:** The conditional rule $P(Y \\mid X)$ itself changed because fraudsters adapted behavior.
3. **Label shift:** Prior $P(Y)$ changed (5% $\\to$ 30%), while $P(X \\mid Y)$ stayed unchanged.

### Part B — Fairness Trade-off
- **Demographic Parity:** $P(\\hat{Y}=1 \\mid G=A) = P(\\hat{Y}=1 \\mid G=B)$ (equal positive prediction rates regardless of true label).
- **Equalized Odds:** Equal **True Positive Rate** and **False Positive Rate** across both groups ($\\hat{Y} \\perp G \\mid Y$).

Whenever base rates $P(Y=1 \\mid G)$ differ across groups, Chouldechova / Kleinberg impossibility theorems show that a non-trivial imperfect classifier **cannot** satisfy Demographic Parity, Equalized Odds, and Calibration simultaneously—forcing equal selection rates alters TPR/FPR between groups.`,
    common_traps: [
      "Confusing covariate shift ($P(X)$) with concept drift ($P(Y|X)$).",
      "Assuming removing the sensitive attribute column ('fairness through unawareness') guarantees fairness when proxy features remain.",
    ],
  },
];

export interface ImlcoSamplePaper {
  id: string;
  title: string;
  year: string;
  pillar: ImlcoPillarId;
  text: string;
}

export const IMLCO_SAMPLE_PAPERS: ImlcoSamplePaper[] = [
  {
    id: "paper-attention",
    title: "Attention Is All You Need (Vaswani et al., 2017)",
    year: "2017",
    pillar: "deep_learning",
    text: `Title: Attention Is All You Need (Excerpt)
Abstract & Problem: Dominant sequence transduction models rely on complex recurrent (RNN/LSTM) or convolutional encoder-decoder networks. Because RNNs factor computation sequentially along hidden states h_t = f(h_{t-1}, x_t), parallelization across token positions is precluded, which becomes critical at longer sequence lengths due to memory constraints and vanishing/exploding gradient paths.
Proposed Method: We propose the Transformer, eschewing recurrence entirely and relying purely on self-attention to draw global dependencies between input and output. Multi-head attention computes Scaled Dot-Product Attention: Attention(Q, K, V) = softmax(QK^T / sqrt(d_k))V across h parallel subspaces, concatenated and linearly projected. Because self-attention contains no recurrence or convolution, sinusoidal Positional Encodings are summed with input embeddings to inject sequence order. During decoding, causal masking sets future logits to -infinity so predictions depend only on positions < t.
Key Insight & Scaling Rationale: For large d_k, dot products grow large in magnitude (variance d_k for unit-variance independent entries), pushing softmax into regions with extremely small gradients; dividing by sqrt(d_k) counteracts this.
Results & Complexity: The Transformer reduces maximum path length between any two tokens from O(n) (RNN) to O(1), while enabling full parallel training. However, full self-attention incurs O(n^2 d) per-layer time and O(n^2) memory complexity compared to O(n d^2) for recurrent layers when sequence length n exceeds representation dimension d. It achieved 28.4 BLEU on WMT 2014 En-De and 41.8 BLEU on En-Fr at a fraction of prior training compute.`,
  },
  {
    id: "paper-lora",
    title: "LoRA: Low-Rank Adaptation of Large Language Models (Hu et al., 2021)",
    year: "2021",
    pillar: "frontier_models",
    text: `Title: LoRA: Low-Rank Adaptation of Large Language Models (Excerpt)
Abstract & Problem: Full fine-tuning updates every weight of a pretrained LLM (e.g. GPT-3 175B), requiring storing optimizer states and a full 175B-parameter checkpoint per downstream task—prohibitively expensive for deployment and multi-task serving. Prior adapter layers inserted sequentially into Transformer blocks introduced noticeable inference latency.
Hypothesis & Method: Building on evidence that learned over-parameterized models reside on a low intrinsic dimension, we hypothesize that weight updates during adaptation also have low intrinsic rank. For a frozen pretrained weight matrix W_0 in R^{d x k}, LoRA constrains the update as W_0 + Delta W = W_0 + (alpha / r) BA, where B in R^{d x r}, A in R^{r x k}, and rank r << min(d, k). Only A and B receive gradients. We initialize A with random Gaussian noise and B to zero so Delta W = 0 at training step zero, preserving the base model's behavior while keeping gradients non-zero through A. The constant scaling alpha / r reduces the need to re-tune learning rates when varying r.
Results & Trade-offs: On GPT-3 175B, LoRA reduces trainable parameters by 10,000x and GPU memory by 3x compared to full fine-tuning while matching or outperforming full fine-tuning on GLUE, WikiSQL, and summarization benchmarks. Crucially, because Delta W is purely linear, we can explicitly merge W_merged = W_0 + (alpha / r) BA at deployment time, adding zero extra inference latency. Limitations include choosing which weight matrices (typically W_q, W_v) to adapt and selecting rank r under severe distribution shifts.`,
  },
  {
    id: "paper-resnet",
    title: "Deep Residual Learning for Image Recognition (He et al., 2015)",
    year: "2015",
    pillar: "deep_learning",
    text: `Title: Deep Residual Learning for Image Recognition (Excerpt)
Abstract & Degradation Problem: Deeper neural networks should theoretically represent strictly richer function classes than shallower ones (a deeper net can mimic a shallower net using identity mappings). Empirically, however, stacking 56 plain convolutional layers produces higher training error—not merely higher test error—than a 20-layer plain network. Thus the degradation problem is an optimization failure rather than overfitting, distinct from pure vanishing gradients solved by Batch Normalization.
Proposed Method: Instead of asking stacked nonlinear layers to fit an unreferenced target mapping H(x) directly, ResNet reformulates the block to learn a residual function F(x) = H(x) - x, producing output y = F(x, {W_i}) + x via parameter-free identity shortcut connections (or 1x1 projection shortcuts when dimensions change). Intuitively, pushing residual weights toward zero to realize an identity mapping is far easier for SGD than fitting an identity curve through multiple nonlinear ReLU layers.
Gradient Flow & Results: During backpropagation, the additive shortcut creates an unimpeded gradient highway: dL/dx = (dL/dy)(1 + dF/dx), allowing gradients to flow directly across dozens or hundreds of layers without decaying exponentially. On ImageNet, a 152-layer ResNet achieves lower complexity than VGG-16 while reaching 3.57% top-5 validation error (1st place ILSVRC 2015) and easily optimizes 1000+ layers on CIFAR-10.`,
  },
];
