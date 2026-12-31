import type { ImlcoPillarId } from "./imlco-syllabus";

export interface FadedDerivationStep {
  id: string;
  label: string;
  promptMarkdown: string;
  placeholder: string;
  acceptedPatterns: string[];
  hint: string;
  solutionMarkdown: string;
}

export interface ImlcoFadedDerivation {
  id: string;
  pillar: ImlcoPillarId;
  title: string;
  goalMarkdown: string;
  setupMarkdown: string;
  steps: FadedDerivationStep[];
}

export const IMLCO_FADED_DERIVATIONS: ImlcoFadedDerivation[] = [
  {
    id: "fd-fundamentals-logistic",
    pillar: "fundamentals",
    title: "Logistic Regression BCE Gradient",
    goalMarkdown: "Fill each faded algebraic step to derive $\\frac{\\partial L}{\\partial z} = \\hat{y} - y$.",
    setupMarkdown:
      "Given $\\hat{y} = \\sigma(z) = \\frac{1}{1+e^{-z}}$ and $L = -\\big[y\\log\\hat{y} + (1-y)\\log(1-\\hat{y})\\big]$:",
    steps: [
      {
        id: "step-1",
        label: "Step 1 — Sigmoid Derivative",
        promptMarkdown: "Express $\\sigma'(z)$ solely in terms of $\\hat{y}$:",
        placeholder: "e.g. y_hat * (1 - y_hat)",
        acceptedPatterns: [
          "y_hat*(1-y_hat)",
          "yhat*(1-yhat)",
          "y(1-y)",
          "\\hat{y}(1-\\hat{y})",
          "sigma(z)*(1-sigma(z))",
          "\\sigma(z)(1-\\sigma(z))",
          "p*(1-p)",
        ],
        hint: "Use the quotient/chain rule on $(1 + e^{-z})^{-1}$ and factor out $\\hat{y}$.",
        solutionMarkdown: "$\\sigma'(z) = \\hat{y}(1 - \\hat{y})$",
      },
      {
        id: "step-2",
        label: "Step 2 — Loss w.r.t. Prediction",
        promptMarkdown: "Combine $-\\frac{y}{\\hat{y}} + \\frac{1-y}{1-\\hat{y}}$ over common denominator $\\hat{y}(1-\\hat{y})$. What is the **numerator**?",
        placeholder: "e.g. y_hat - y",
        acceptedPatterns: ["y_hat-y", "yhat-y", "\\hat{y}-y", "y^-y", "p-y"],
        hint: "Expand $-y(1-\\hat{y}) + (1-y)\\hat{y}$ and watch the $-y\\hat{y}$ and $+y\\hat{y}$ cancel!",
        solutionMarkdown: "$\\frac{\\partial L}{\\partial \\hat{y}} = \\frac{\\hat{y} - y}{\\hat{y}(1 - \\hat{y})}$",
      },
      {
        id: "step-3",
        label: "Step 3 — Chain Rule Closure",
        promptMarkdown: "Multiply Step 1 and Step 2 to get the simplified gradient $\\frac{\\partial L}{\\partial z}$:",
        placeholder: "e.g. y_hat - y",
        acceptedPatterns: ["y_hat-y", "yhat-y", "\\hat{y}-y", "p-y"],
        hint: "The $\\hat{y}(1-\\hat{y})$ factor cancels cleanly between numerator and denominator.",
        solutionMarkdown: "$\\frac{\\partial L}{\\partial z} = \\hat{y} - y$, so $\\nabla_w L = (\\hat{y} - y)x$!",
      },
    ],
  },
  {
    id: "fd-opt-l2",
    pillar: "optimization_generalization",
    title: "L2 Regularization as Weight Decay",
    goalMarkdown: "Derive why adding $\\frac{\\lambda}{2}\\|\\theta\\|_2^2$ shrinks weights multiplicatively.",
    setupMarkdown: "Regularized objective: $J(\\theta) = L(\\theta) + \\frac{\\lambda}{2}\\|\\theta\\|_2^2$, learning rate $\\eta$.",
    steps: [
      {
        id: "step-1",
        label: "Step 1 — Gradient of Penalty",
        promptMarkdown: "What is $\\nabla_\\theta \\left(\\frac{\\lambda}{2}\\|\\theta\\|_2^2\\right)$?",
        placeholder: "e.g. lambda * theta",
        acceptedPatterns: [
          "lambda*theta",
          "lambdatheta",
          "\\lambda\\theta",
          "\\lambda*\\theta",
          "l*theta",
        ],
        hint: "Differentiate $\\frac{\\lambda}{2}\\theta_i^2$ w.r.t. $\\theta_i$: the factor of 2 cancels.",
        solutionMarkdown: "$\\nabla_\\theta \\left(\\frac{\\lambda}{2}\\|\\theta\\|_2^2\\right) = \\lambda\\theta$",
      },
      {
        id: "step-2",
        label: "Step 2 — Weight Decay Factor",
        promptMarkdown: "In $\\theta_{t+1} = \\big(\\_\\_\\_\\big)\\theta_t - \\eta\\nabla_\\theta L(\\theta_t)$, what multiplier goes in front of $\\theta_t$?",
        placeholder: "e.g. 1 - eta * lambda",
        acceptedPatterns: [
          "1-eta*lambda",
          "1-etalambda",
          "1-\\eta\\lambda",
          "1-\\eta*\\lambda",
          "1-lambda*eta",
          "1-\\lambda\\eta",
        ],
        hint: "Expand $\\theta_t - \\eta\\lambda\\theta_t$ and factor out $\\theta_t$.",
        solutionMarkdown: "$\\theta_{t+1} = (1 - \\eta\\lambda)\\theta_t - \\eta\\nabla_\\theta L(\\theta_t)$",
      },
      {
        id: "step-3",
        label: "Step 3 — Numerical Check",
        promptMarkdown: "If $\\theta_t = 20$, $\\eta = 0.05$, $\\lambda = 2$, and $\\nabla L = 0$, what is $\\theta_{t+1}$?",
        placeholder: "Enter number",
        acceptedPatterns: ["18", "18.0"],
        hint: "Compute $(1 - 0.05 \\times 2) \\times 20 = 0.9 \\times 20$.",
        solutionMarkdown: "$\\theta_{t+1} = (1 - 0.1) \\times 20 = 18$.",
      },
    ],
  },
  {
    id: "fd-dl-attention",
    pillar: "deep_learning",
    title: "Attention Dot-Product Variance",
    goalMarkdown: "Prove why scaling by $\\frac{1}{\\sqrt{d_k}}$ restores unit variance to attention logits.",
    setupMarkdown: "Let $q_i, k_i$ be independent with $\\mathbb{E}[q_i]=\\mathbb{E}[k_i]=0$ and $\\text{Var}(q_i)=\\text{Var}(k_i)=1$ for $i=1,\\dots,d_k$.",
    steps: [
      {
        id: "step-1",
        label: "Step 1 — Single Product Variance",
        promptMarkdown: "Compute $\\text{Var}(q_i k_i) = \\mathbb{E}[q_i^2]\\mathbb{E}[k_i^2] - (\\mathbb{E}[q_i k_i])^2$:",
        placeholder: "Enter number",
        acceptedPatterns: ["1", "1.0"],
        hint: "Since mean is 0, $\\mathbb{E}[q_i^2] = \\text{Var}(q_i) = 1$.",
        solutionMarkdown: "$\\text{Var}(q_i k_i) = 1 \\cdot 1 - 0^2 = 1$.",
      },
      {
        id: "step-2",
        label: "Step 2 — Sum Variance",
        promptMarkdown: "What is $\\text{Var}\\!\\left(\\sum_{i=1}^{d_k} q_i k_i\\right)$?",
        placeholder: "e.g. d_k",
        acceptedPatterns: ["d_k", "dk", "d"],
        hint: "Variances of independent random variables add directly.",
        solutionMarkdown: "$\\text{Var}(q^\\top k) = \\sum_{i=1}^{d_k} 1 = d_k$.",
      },
      {
        id: "step-3",
        label: "Step 3 — Scaling Constant",
        promptMarkdown: "To achieve $\\text{Var}(c \\cdot q^\\top k) = 1$ using $\\text{Var}(cX) = c^2\\text{Var}(X)$, what must $c$ equal?",
        placeholder: "e.g. 1/sqrt(d_k)",
        acceptedPatterns: [
          "1/sqrt(d_k)",
          "1/sqrt(dk)",
          "1/\\sqrt{d_k}",
          "1/\\sqrt{dk}",
          "1/sqrt(d)",
          "d_k^-0.5",
          "dk^-0.5",
        ],
        hint: "Solve $c^2 d_k = 1$ for positive $c$.",
        solutionMarkdown: "$c = \\frac{1}{\\sqrt{d_k}}$, restoring $\\text{Var}\\!\\left(\\frac{q^\\top k}{\\sqrt{d_k}}\\right) = 1$.",
      },
    ],
  },
  {
    id: "fd-frontier-lora",
    pillar: "frontier_models",
    title: "LoRA Trainable Parameter Fraction",
    goalMarkdown: "Derive the exact compression ratio of LoRA relative to full fine-tuning.",
    setupMarkdown: "Square linear weight $W \\in \\mathbb{R}^{d \\times d}$ adapted with low-rank factor $W' = W + \\frac{\\alpha}{r}BA$, where $B \\in \\mathbb{R}^{d \\times r}$ and $A \\in \\mathbb{R}^{r \\times d}$.",
    steps: [
      {
        id: "step-1",
        label: "Step 1 — Total LoRA Params",
        promptMarkdown: "How many trainable parameters are in $A$ and $B$ **combined** (in terms of $d$ and $r$)?",
        placeholder: "e.g. 2*r*d",
        acceptedPatterns: ["2rd", "2dr", "2*r*d", "2*d*r"],
        hint: "Add the parameter count of $A$ ($r \\cdot d$) and $B$ ($d \\cdot r$).",
        solutionMarkdown: "$rd + dr = 2rd$ trainable parameters.",
      },
      {
        id: "step-2",
        label: "Step 2 — Compression Ratio",
        promptMarkdown: "Divide LoRA parameters by full parameters ($d^2$) and simplify:",
        placeholder: "e.g. 2r/d",
        acceptedPatterns: ["2r/d", "2*r/d", "\\frac{2r}{d}"],
        hint: "Cancel one factor of $d$ from numerator and denominator.",
        solutionMarkdown: "$\\frac{2rd}{d^2} = \\frac{2r}{d}$.",
      },
      {
        id: "step-3",
        label: "Step 3 — Plug in d=4096, r=8",
        promptMarkdown: "Compute the trainable percentage when $d = 4096$ and $r = 8$ (approx. %):",
        placeholder: "e.g. 0.39%",
        acceptedPatterns: ["0.39%", "0.39", "0.4%", "0.4", "1/256"],
        hint: "$\\frac{2 \\times 8}{4096} = \\frac{16}{4096} = \\frac{1}{256} \\approx 0.0039$.",
        solutionMarkdown: "$\\frac{16}{4096} \\approx 0.39\\%$ of the base layer!",
      },
    ],
  },
  {
    id: "fd-apps-f1",
    pillar: "applications",
    title: "Harmonic Mean F₁ from Confusion Counts",
    goalMarkdown: "Derive $F_1$ cleanly directly from $TP$, $FP$, and $FN$.",
    setupMarkdown: "Recall $P = \\frac{TP}{TP + FP}$, $R = \\frac{TP}{TP + FN}$, and $F_1 = \\frac{2PR}{P + R}$.",
    steps: [
      {
        id: "step-1",
        label: "Step 1 — Precision",
        promptMarkdown: "For $TP = 30$, $FP = 10$, $FN = 30$, what is **Precision** $P$?",
        placeholder: "e.g. 0.75",
        acceptedPatterns: ["0.75", "3/4", "75%", ".75"],
        hint: "Divide $TP$ by total predicted positives ($TP + FP = 40$).",
        solutionMarkdown: "$P = \\frac{30}{30 + 10} = 0.75$.",
      },
      {
        id: "step-2",
        label: "Step 2 — Recall",
        promptMarkdown: "For the same counts ($TP = 30, FN = 30$), what is **Recall** $R$?",
        placeholder: "e.g. 0.5",
        acceptedPatterns: ["0.5", "0.50", "1/2", "50%", ".5"],
        hint: "Divide $TP$ by total actual positives ($TP + FN = 60$).",
        solutionMarkdown: "$R = \\frac{30}{30 + 30} = 0.50$.",
      },
      {
        id: "step-3",
        label: "Step 3 — F₁ Score",
        promptMarkdown: "Compute $F_1 = \\frac{2TP}{2TP + FP + FN}$:",
        placeholder: "e.g. 0.6",
        acceptedPatterns: ["0.6", "0.60", "3/5", "60%", ".6"],
        hint: "$\\frac{2(30)}{60 + 10 + 30} = \\frac{60}{100}$.",
        solutionMarkdown: "$F_1 = \\frac{60}{100} = 0.60$ (Notice $0.60$ is lower than arithmetic mean $0.625$!).",
      },
    ],
  },
  {
    id: "fd-trust-fgsm",
    pillar: "trustworthy_ai",
    title: "FGSM First-Order Logit Shift",
    goalMarkdown: "Show why $\\ell_\\infty$-tiny perturbations accumulate linearly with dimension $d$.",
    setupMarkdown: "Linear logit $z(x) = w^\\top x$ with adversarial input $x_{\\text{adv}} = x + \\epsilon\\cdot\\text{sign}(w)$.",
    steps: [
      {
        id: "step-1",
        label: "Step 1 — Perturbation Vector",
        promptMarkdown: "What is the perturbation vector $\\delta = x_{\\text{adv}} - x$?",
        placeholder: "e.g. epsilon * sign(w)",
        acceptedPatterns: [
          "epsilon*sign(w)",
          "eps*sign(w)",
          "\\epsilon*sign(w)",
          "\\epsilon\\cdot\\text{sign}(w)",
          "\\epsilonsign(w)",
        ],
        hint: "Subtract $x$ from the FGSM update formula.",
        solutionMarkdown: "$\\delta = \\epsilon \\cdot \\text{sign}(w)$.",
      },
      {
        id: "step-2",
        label: "Step 2 — Coordinate Product",
        promptMarkdown: "For any real number $w_i$, what does $w_i \\cdot \\text{sign}(w_i)$ simplify to?",
        placeholder: "e.g. |w_i|",
        acceptedPatterns: ["|w_i|", "|wi|", "abs(w_i)", "abs(wi)", "|w|"],
        hint: "Positive stays positive; negative times $-1$ becomes positive.",
        solutionMarkdown: "$w_i \\cdot \\text{sign}(w_i) = |w_i|$, so every coordinate adds constructively!",
      },
      {
        id: "step-3",
        label: "Step 3 — Total Shift",
        promptMarkdown: "If $\\epsilon = 0.01$ and $\\sum_{i=1}^{d} |w_i| = 120$, what is the logit jump $\\Delta z$?",
        placeholder: "Enter number",
        acceptedPatterns: ["1.2", "1.20"],
        hint: "Multiply $\\epsilon$ by $\\sum |w_i|$.",
        solutionMarkdown: "$\\Delta z = 0.01 \\times 120 = 1.2$ — easily flipping a confident prediction!",
      },
    ],
  },
];

function normalizeMathToken(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/\$/g, "")
    .replace(/\s+/g, "")
    .replace(/\\cdot/g, "*")
    .replace(/×/g, "*")
    .replace(/,/g, "");
}

export function checkDerivationStep(
  step: FadedDerivationStep,
  userInput: string
): boolean {
  const norm = normalizeMathToken(userInput);
  if (!norm) return false;
  return step.acceptedPatterns.some(
    (pat) => normalizeMathToken(pat) === norm
  );
}
