import { z } from "zod";

export type LearningLevel = "beginner" | "intermediate" | "advanced";
export type LearningStyle = "balanced" | "visual" | "practical" | "socratic";
export type LessonStatus = "not_started" | "in_progress" | "completed";
export type TopicStatus = "active" | "completed" | "archived";
export type TutorMode = "tutor" | "socratic" | "eli5" | "quiz";
export type AccentColor =
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "sky"
  | "violet";

export type KnowledgeCategory =
  | "concept"
  | "principle"
  | "skill"
  | "mental_model";

export type EdgeRelation =
  | "prerequisite"
  | "analogy"
  | "contrast"
  | "application"
  | "related";

export interface Profile {
  id: string;
  display_name: string | null;
  learning_style: LearningStyle;
  daily_goal_minutes: number;
  streak_days: number;
  last_studied_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Topic {
  id: string;
  user_id: string;
  title: string;
  goal: string;
  level: LearningLevel;
  summary: string;
  estimated_hours: number;
  accent_color: AccentColor | string;
  status: TopicStatus;
  created_at: string;
  updated_at: string;
}

export interface TopicWithProgress extends Topic {
  total_lessons: number;
  completed_lessons: number;
  next_lesson_id: string | null;
}

export interface Module {
  id: string;
  topic_id: string;
  user_id: string;
  position: number;
  title: string;
  description: string;
  created_at: string;
}

export interface KeyConcept {
  term: string;
  explanation: string;
}

export interface CheckQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  topic_id: string;
  user_id: string;
  position: number;
  title: string;
  objective: string;
  estimated_minutes: number;
  status: LessonStatus;
  content_markdown: string | null;
  personal_notes?: string;
  key_concepts: KeyConcept[];
  check_questions: CheckQuestion[];
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ModuleWithLessons extends Module {
  lessons: Lesson[];
}

export interface TutorMessage {
  id: string;
  user_id: string;
  topic_id: string;
  lesson_id: string | null;
  role: "user" | "assistant";
  content: string;
  mode: TutorMode;
  created_at: string;
}

// --- Knowledge Graph Types ---

export interface KnowledgeNode {
  id: string;
  user_id: string;
  topic_id: string | null;
  lesson_id: string | null;
  label: string;
  normalized_label: string;
  summary: string;
  mastery: number;
  category: KnowledgeCategory;
  stability_days: number;
  difficulty: number;
  review_count: number;
  last_reviewed_at: string | null;
  next_review_at: string;
  created_at: string;
  updated_at: string;
}

export interface GraphNodeView extends KnowledgeNode {
  topic_title: string | null;
  topic_accent_color: string | null;
  lesson_title: string | null;
}

export interface KnowledgeEdge {
  id: string;
  user_id: string;
  source_node_id: string;
  target_node_id: string;
  relation: EdgeRelation;
  strength: number;
  bridge_explanation: string;
  created_at: string;
}

export interface LessonBridgeView {
  edgeId: string;
  localLabel: string;
  targetNodeId: string;
  targetLabel: string;
  targetTopicTitle: string | null;
  targetTopicAccentColor: string | null;
  targetMastery: number;
  relation: EdgeRelation;
  strength: number;
  bridgeExplanation: string;
}

export interface ReviewCardAnalogy {
  targetLabel: string;
  relation: EdgeRelation;
  bridgeExplanation: string;
}

export interface ReviewCardView {
  id: string;
  label: string;
  summary: string;
  category: KnowledgeCategory;
  topic_id: string | null;
  topic_title: string | null;
  topic_accent_color: string | null;
  lesson_id: string | null;
  mastery: number;
  stability_days: number;
  difficulty: number;
  review_count: number;
  last_reviewed_at: string | null;
  next_review_at: string;
  analogies: ReviewCardAnalogy[];
}

export const EDGE_RELATION_META: Record<
  EdgeRelation,
  {
    label: string;
    description: string;
    stroke: string;
    badgeLight: string;
    badgeDark: string;
    dot: string;
  }
> = {
  analogy: {
    label: "Works Like",
    description: "Shares a similar underlying pattern or mental model.",
    stroke: "#F59E0B",
    badgeLight: "bg-amber-50 text-amber-800 border-amber-200",
    badgeDark: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    dot: "bg-amber-400",
  },
  prerequisite: {
    label: "Builds On",
    description: "Foundational knowledge that unlocks this concept.",
    stroke: "#38BDF8",
    badgeLight: "bg-sky-50 text-sky-800 border-sky-200",
    badgeDark: "bg-sky-500/15 text-sky-300 border-sky-400/30",
    dot: "bg-sky-400",
  },
  application: {
    label: "Applied In",
    description: "Shows where this principle comes alive in practice.",
    stroke: "#10B981",
    badgeLight: "bg-emerald-50 text-emerald-800 border-emerald-200",
    badgeDark: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    dot: "bg-emerald-400",
  },
  contrast: {
    label: "Contrasts With",
    description: "Highlights an illuminating difference or trade-off.",
    stroke: "#FB7185",
    badgeLight: "bg-rose-50 text-rose-800 border-rose-200",
    badgeDark: "bg-rose-500/15 text-rose-300 border-rose-400/30",
    dot: "bg-rose-400",
  },
  related: {
    label: "Connects To",
    description: "Tightly coupled concept learned alongside it.",
    stroke: "#818CF8",
    badgeLight: "bg-indigo-50 text-indigo-800 border-indigo-200",
    badgeDark: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
    dot: "bg-indigo-400",
  },
};

export const KNOWLEDGE_CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  concept: "Concept",
  principle: "Principle",
  skill: "Skill",
  mental_model: "Mental Model",
};

// --- Gemini Structured Output: Roadmap ---

export const roadmapJsonSchema = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "Concise, motivating title for the learning roadmap (3-7 words).",
    },
    summary: {
      type: "string",
      description: "1-2 sentence overview of what the learner will master.",
    },
    estimated_hours: {
      type: "number",
      description: "Realistic total study hours for the complete roadmap (e.g., 4.5).",
    },
    accent_color: {
      type: "string",
      enum: ["indigo", "emerald", "amber", "rose", "sky", "violet"],
      description: "A fitting color theme name for this subject.",
    },
    modules: {
      type: "array",
      description: "3 to 5 logical modules progressing from foundations to mastery.",
      items: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Clear module title.",
          },
          description: {
            type: "string",
            description: "1 concise sentence describing what this module unlocks.",
          },
          lessons: {
            type: "array",
            description: "3 to 4 focused lessons inside this module.",
            items: {
              type: "object",
              properties: {
                title: {
                  type: "string",
                  description: "Specific, compelling lesson title.",
                },
                objective: {
                  type: "string",
                  description: "1 sentence describing what the learner will be able to do or explain after this lesson.",
                },
                estimated_minutes: {
                  type: "integer",
                  description: "Estimated minutes to complete this lesson (between 5 and 30).",
                },
              },
              required: ["title", "objective", "estimated_minutes"],
            },
          },
        },
        required: ["title", "description", "lessons"],
      },
    },
  },
  required: ["title", "summary", "estimated_hours", "accent_color", "modules"],
} as const;

export const roadmapZodSchema = z.object({
  title: z.string().min(2).max(120),
  summary: z.string().min(5).max(500),
  estimated_hours: z.number().min(0.5).max(500),
  accent_color: z.enum(["indigo", "emerald", "amber", "rose", "sky", "violet"]),
  modules: z
    .array(
      z.object({
        title: z.string().min(2).max(120),
        description: z.string().min(2).max(300),
        lessons: z
          .array(
            z.object({
              title: z.string().min(2).max(140),
              objective: z.string().min(5).max(400),
              estimated_minutes: z.number().int().min(3).max(120),
            })
          )
          .min(1)
          .max(8),
      })
    )
    .min(1)
    .max(8),
});

export type GeneratedRoadmap = z.infer<typeof roadmapZodSchema>;

// --- Gemini Structured Output: Lesson Content (with Knowledge Bridges) ---

export const lessonContentJsonSchema = {
  type: "object",
  properties: {
    content_markdown: {
      type: "string",
      description:
        "Rich, clearly structured Markdown lesson with headings (##, ###), intuitive mental models, concrete worked examples, common pitfalls to avoid, and a short hands-on mini exercise at the end. When prior knowledge nodes are provided, weave 1-2 natural transfer-learning analogies directly into the lesson. Do not include the lesson title as an H1.",
    },
    key_concepts: {
      type: "array",
      description: "3 to 5 crisp core concepts/terms introduced in this lesson.",
      items: {
        type: "object",
        properties: {
          term: { type: "string" },
          explanation: {
            type: "string",
            description: "1-2 clear sentences explaining the term and why it matters.",
          },
        },
        required: ["term", "explanation"],
      },
    },
    check_questions: {
      type: "array",
      description: "3 multiple-choice comprehension questions testing real understanding.",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: {
            type: "array",
            description: "Exactly 4 plausible answer choices.",
            items: { type: "string" },
          },
          correctIndex: {
            type: "integer",
            description: "0-based index of the correct option (0, 1, 2, or 3).",
          },
          explanation: {
            type: "string",
            description: "Clear 1-2 sentence explanation of why the correct answer is right.",
          },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
    knowledge_bridges: {
      type: "array",
      description:
        "0 to 4 transfer-learning synapses linking a new key_concept term from this lesson to an exact existing_node_id from the learner's prior knowledge list. Leave empty if no prior nodes were provided.",
      items: {
        type: "object",
        properties: {
          new_concept_term: {
            type: "string",
            description: "Exact term from key_concepts in this lesson.",
          },
          existing_node_id: {
            type: "string",
            description: "Exact UUID of a prior knowledge node provided in the prompt.",
          },
          relation: {
            type: "string",
            enum: ["prerequisite", "analogy", "contrast", "application", "related"],
          },
          strength: {
            type: "number",
            description: "Relevance strength between 0.3 and 1.0.",
          },
          bridge_explanation: {
            type: "string",
            description: "1-2 crisp sentences explaining how knowing the prior concept helps understand the new one faster.",
          },
        },
        required: [
          "new_concept_term",
          "existing_node_id",
          "relation",
          "strength",
          "bridge_explanation",
        ],
      },
    },
  },
  required: ["content_markdown", "key_concepts", "check_questions"],
} as const;

export const generatedBridgeZodSchema = z.object({
  new_concept_term: z.string().min(1).max(160),
  existing_node_id: z.string().uuid(),
  relation: z.enum(["prerequisite", "analogy", "contrast", "application", "related"]),
  strength: z.number().min(0.1).max(1).default(0.75),
  bridge_explanation: z.string().min(5).max(500),
});

export type GeneratedBridge = z.infer<typeof generatedBridgeZodSchema>;

export const lessonContentZodSchema = z.object({
  content_markdown: z.string().min(50),
  key_concepts: z
    .array(
      z.object({
        term: z.string().min(1).max(120),
        explanation: z.string().min(5).max(500),
      })
    )
    .min(1)
    .max(8),
  check_questions: z
    .array(
      z.object({
        question: z.string().min(5).max(500),
        options: z.array(z.string().min(1).max(300)).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(5).max(600),
      })
    )
    .min(1)
    .max(6),
  knowledge_bridges: z.array(generatedBridgeZodSchema).max(6).optional().default([]),
});

export type GeneratedLessonContent = z.infer<typeof lessonContentZodSchema>;

// --- Gemini Structured Output: Graph Auto-Connect ---

export const graphConnectionsJsonSchema = {
  type: "object",
  properties: {
    connections: {
      type: "array",
      description:
        "4 to 10 high-value, non-obvious synaptic connections between distinct nodes (prioritize cross-topic analogies, prerequisites, applications, and contrasts).",
      items: {
        type: "object",
        properties: {
          source_node_id: { type: "string" },
          target_node_id: { type: "string" },
          relation: {
            type: "string",
            enum: ["prerequisite", "analogy", "contrast", "application", "related"],
          },
          strength: {
            type: "number",
            description: "Strength between 0.3 and 1.0.",
          },
          bridge_explanation: {
            type: "string",
            description: "1-2 concise sentences revealing the mental shortcut or structural link between these two ideas.",
          },
        },
        required: [
          "source_node_id",
          "target_node_id",
          "relation",
          "strength",
          "bridge_explanation",
        ],
      },
    },
  },
  required: ["connections"],
} as const;

export const graphConnectionsZodSchema = z.object({
  connections: z
    .array(
      z.object({
        source_node_id: z.string().uuid(),
        target_node_id: z.string().uuid(),
        relation: z.enum([
          "prerequisite",
          "analogy",
          "contrast",
          "application",
          "related",
        ]),
        strength: z.number().min(0.1).max(1),
        bridge_explanation: z.string().min(5).max(500),
      })
    )
    .max(20),
});

export type DiscoveredConnection = z.infer<
  typeof graphConnectionsZodSchema
>["connections"][number];

// --- Gemini Structured Output: Single Bridge Synthesis ---

export const bridgeSynthesisJsonSchema = {
  type: "object",
  properties: {
    relation: {
      type: "string",
      enum: ["prerequisite", "analogy", "contrast", "application", "related"],
    },
    strength: {
      type: "number",
      description: "Strength of connection from 0.2 to 1.0.",
    },
    bridge_explanation: {
      type: "string",
      description: "Crisp 1-2 sentence summary explaining how these two concepts link.",
    },
    deep_transfer_guide: {
      type: "string",
      description:
        "Concise GitHub-Flavored Markdown (~200-350 words) with three short sections: **What transfers directly**, **Where the analogy breaks**, and **Fast-track mental shortcut**.",
    },
  },
  required: ["relation", "strength", "bridge_explanation", "deep_transfer_guide"],
} as const;

export const bridgeSynthesisZodSchema = z.object({
  relation: z.enum([
    "prerequisite",
    "analogy",
    "contrast",
    "application",
    "related",
  ]),
  strength: z.number().min(0.1).max(1),
  bridge_explanation: z.string().min(5).max(500),
  deep_transfer_guide: z.string().min(20).max(4000),
});

export type SynthesizedBridge = z.infer<typeof bridgeSynthesisZodSchema>;

// --- Gemini Structured Output: Feynman Technique Evaluation ---

export const feynmanEvaluationJsonSchema = {
  type: "object",
  properties: {
    clarity_score: {
      type: "integer",
      description: "Overall conceptual clarity score from 0 to 100.",
    },
    verdict: {
      type: "string",
      description: "Warm, crisp 1-sentence verdict on the learner's explanation.",
    },
    strengths: {
      type: "array",
      description: "2 to 4 specific points the learner nailed accurately.",
      items: { type: "string" },
    },
    gaps: {
      type: "array",
      description: "0 to 4 missing concepts or misconceptions found.",
      items: {
        type: "object",
        properties: {
          concept: {
            type: "string",
            description: "Short concept name (2-5 words) suitable as a Knowledge Net neuron label.",
          },
          severity: {
            type: "string",
            enum: ["gap", "misconception"],
          },
          explanation: {
            type: "string",
            description: "Clear, gentle fix explaining what was missed or inaccurate.",
          },
        },
        required: ["concept", "severity", "explanation"],
      },
    },
    simplified_rewrite: {
      type: "string",
      description: "A crisp 2-4 sentence Feynman-style explanation a curious 12-year-old would immediately grasp.",
    },
    follow_up_question: {
      type: "string",
      description: "One sharp deepening question to push their mental model further.",
    },
  },
  required: [
    "clarity_score",
    "verdict",
    "strengths",
    "gaps",
    "simplified_rewrite",
    "follow_up_question",
  ],
} as const;

export const feynmanEvaluationZodSchema = z.object({
  clarity_score: z.number().int().min(0).max(100),
  verdict: z.string().min(4).max(300),
  strengths: z.array(z.string().min(2).max(400)).max(6),
  gaps: z
    .array(
      z.object({
        concept: z.string().min(2).max(100),
        severity: z.enum(["gap", "misconception"]),
        explanation: z.string().min(5).max(500),
      })
    )
    .max(6),
  simplified_rewrite: z.string().min(10).max(1200),
  follow_up_question: z.string().min(5).max(400),
});

export type FeynmanEvaluation = z.infer<typeof feynmanEvaluationZodSchema>;

// --- Gemini Structured Output: Source Distiller ---

export const distillSourceJsonSchema = {
  type: "object",
  properties: {
    source_summary: {
      type: "string",
      description: "1-2 sentence synthesis of the pasted source material.",
    },
    concepts: {
      type: "array",
      description: "3 to 8 atomic concepts extracted from the source.",
      items: {
        type: "object",
        properties: {
          label: { type: "string", description: "Short, crisp neuron label (2-6 words)." },
          summary: { type: "string", description: "1-2 clear sentences capturing the core idea." },
          category: {
            type: "string",
            enum: ["concept", "principle", "skill", "mental_model"],
          },
        },
        required: ["label", "summary", "category"],
      },
    },
    internal_edges: {
      type: "array",
      description: "Synapses connecting pairs of extracted concepts from this source.",
      items: {
        type: "object",
        properties: {
          source_label: { type: "string" },
          target_label: { type: "string" },
          relation: {
            type: "string",
            enum: ["prerequisite", "analogy", "contrast", "application", "related"],
          },
          strength: { type: "number" },
          bridge_explanation: { type: "string" },
        },
        required: [
          "source_label",
          "target_label",
          "relation",
          "strength",
          "bridge_explanation",
        ],
      },
    },
    prior_bridges: {
      type: "array",
      description: "0 to 4 bridges connecting extracted concepts to existing Knowledge Net node UUIDs.",
      items: {
        type: "object",
        properties: {
          new_concept_label: { type: "string" },
          existing_node_id: { type: "string" },
          relation: {
            type: "string",
            enum: ["prerequisite", "analogy", "contrast", "application", "related"],
          },
          strength: { type: "number" },
          bridge_explanation: { type: "string" },
        },
        required: [
          "new_concept_label",
          "existing_node_id",
          "relation",
          "strength",
          "bridge_explanation",
        ],
      },
    },
  },
  required: ["source_summary", "concepts", "internal_edges"],
} as const;

export const distillSourceZodSchema = z.object({
  source_summary: z.string().min(5).max(500),
  concepts: z
    .array(
      z.object({
        label: z.string().min(2).max(100),
        summary: z.string().min(5).max(500),
        category: z.enum(["concept", "principle", "skill", "mental_model"]),
      })
    )
    .min(1)
    .max(10),
  internal_edges: z
    .array(
      z.object({
        source_label: z.string().min(1).max(120),
        target_label: z.string().min(1).max(120),
        relation: z.enum([
          "prerequisite",
          "analogy",
          "contrast",
          "application",
          "related",
        ]),
        strength: z.number().min(0.1).max(1).default(0.7),
        bridge_explanation: z.string().min(3).max(400),
      })
    )
    .max(15)
    .default([]),
  prior_bridges: z
    .array(
      z.object({
        new_concept_label: z.string().min(1).max(120),
        existing_node_id: z.string().uuid(),
        relation: z.enum([
          "prerequisite",
          "analogy",
          "contrast",
          "application",
          "related",
        ]),
        strength: z.number().min(0.1).max(1).default(0.75),
        bridge_explanation: z.string().min(3).max(400),
      })
    )
    .max(8)
    .optional()
    .default([]),
});

export type DistilledSource = z.infer<typeof distillSourceZodSchema>;

// --- Request validation schemas ---

export const generateRoadmapRequestSchema = z.object({
  topic: z.string().trim().min(2, "Please enter a topic to learn.").max(160),
  goal: z.string().trim().max(400).optional().default(""),
  level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
});

export const tutorChatRequestSchema = z.object({
  topicId: z.string().uuid(),
  lessonId: z.string().uuid().optional().nullable(),
  message: z.string().trim().min(1).max(4000),
  mode: z.enum(["tutor", "socratic", "eli5", "quiz"]).default("tutor"),
});

export const updateLessonSchema = z.object({
  status: z.enum(["not_started", "in_progress", "completed"]),
});

export const updateLessonNotesSchema = z.object({
  notes: z.string().max(20000),
});

export const updateProfileSchema = z.object({
  display_name: z.string().trim().max(80).optional().nullable(),
  learning_style: z.enum(["balanced", "visual", "practical", "socratic"]),
  daily_goal_minutes: z.number().int().min(5).max(480),
});

export const createNodeSchema = z.object({
  label: z.string().trim().min(2, "Enter a concept name.").max(120),
  summary: z.string().trim().max(600).optional().default(""),
  mastery: z.number().min(0).max(1).optional().default(0.65),
  category: z
    .enum(["concept", "principle", "skill", "mental_model"])
    .optional()
    .default("concept"),
  topic_id: z.string().uuid().optional().nullable(),
});

export const updateNodeSchema = z.object({
  label: z.string().trim().min(2).max(120).optional(),
  summary: z.string().trim().max(600).optional(),
  mastery: z.number().min(0).max(1).optional(),
  category: z
    .enum(["concept", "principle", "skill", "mental_model"])
    .optional(),
});

export const createEdgeSchema = z.object({
  source_node_id: z.string().uuid(),
  target_node_id: z.string().uuid(),
  relation: z
    .enum(["prerequisite", "analogy", "contrast", "application", "related"])
    .default("related"),
  strength: z.number().min(0.1).max(1).default(0.7),
  bridge_explanation: z.string().trim().max(500).optional().default(""),
});

export const synthesizeBridgeSchema = z.object({
  sourceNodeId: z.string().uuid(),
  targetNodeId: z.string().uuid(),
});

export const reviewSubmitSchema = z.object({
  nodeId: z.string().uuid(),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
});

export const feynmanRequestSchema = z.object({
  conceptLabel: z.string().trim().min(2).max(160),
  conceptSummary: z.string().trim().max(1000).optional().default(""),
  lessonContext: z.string().trim().max(3000).optional().default(""),
  explanation: z
    .string()
    .trim()
    .min(10, "Write at least a sentence or two explaining it in your own words.")
    .max(5000),
  nodeId: z.string().uuid().optional().nullable(),
});

export const distillRequestSchema = z.object({
  title: z.string().trim().max(160).optional().default(""),
  text: z
    .string()
    .trim()
    .min(40, "Paste at least a paragraph (40+ characters) to distill.")
    .max(20000),
  topicId: z.string().uuid().optional().nullable(),
});

// --- IMLC 2026 Competition Prep Schemas ---

export const imlcoPillarSchema = z.enum([
  "fundamentals",
  "optimization_generalization",
  "deep_learning",
  "frontier_models",
  "applications",
  "trustworthy_ai",
]);

export const imlcoRoundSchema = z.enum([
  "qualification",
  "prefinal_paper",
  "final_timed",
  "derivation",
]);

export const imlcoProblemJsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    pillar: {
      type: "string",
      enum: [
        "fundamentals",
        "optimization_generalization",
        "deep_learning",
        "frontier_models",
        "applications",
        "trustworthy_ai",
      ],
    },
    round_type: {
      type: "string",
      enum: ["qualification", "prefinal_paper", "final_timed", "derivation"],
    },
    difficulty: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
    estimated_minutes: { type: "integer" },
    problem_markdown: {
      type: "string",
      description:
        "Clear competition problem using Markdown and LaTeX math ($...$ inline, $$...$$ display) with 2-3 numbered sub-questions.",
    },
    hints: {
      type: "array",
      description: "Exactly 3 progressive hints from gentle nudge to near-solution step.",
      items: { type: "string" },
    },
    key_concepts: {
      type: "array",
      description: "2 to 4 exact IMLC syllabus concept labels tested by this problem.",
      items: { type: "string" },
    },
    reference_solution_markdown: {
      type: "string",
      description: "Step-by-step rigorous solution in Markdown + LaTeX math.",
    },
    common_traps: {
      type: "array",
      description: "2 to 3 subtle exam mistakes contestants frequently make.",
      items: { type: "string" },
    },
  },
  required: [
    "title",
    "pillar",
    "round_type",
    "difficulty",
    "estimated_minutes",
    "problem_markdown",
    "hints",
    "key_concepts",
    "reference_solution_markdown",
    "common_traps",
  ],
} as const;

export const imlcoProblemZodSchema = z.object({
  title: z.string().min(3).max(160),
  pillar: imlcoPillarSchema,
  round_type: imlcoRoundSchema,
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimated_minutes: z.number().int().min(5).max(90),
  problem_markdown: z.string().min(30).max(5000),
  hints: z.array(z.string().min(4).max(500)).min(1).max(4),
  key_concepts: z.array(z.string().min(2).max(100)).min(1).max(6),
  reference_solution_markdown: z.string().min(30).max(6000),
  common_traps: z.array(z.string().min(4).max(400)).max(5),
});

export type GeneratedImlcoProblem = z.infer<typeof imlcoProblemZodSchema>;

export const imlcoGradeJsonSchema = {
  type: "object",
  properties: {
    score: { type: "integer", description: "Exam score from 0 to 100." },
    verdict: { type: "string", description: "1 crisp sentence summarizing overall quality." },
    correct_steps: { type: "array", items: { type: "string" } },
    mistake_steps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          step: { type: "string" },
          issue: { type: "string" },
          correction: { type: "string" },
        },
        required: ["step", "issue", "correction"],
      },
    },
    key_takeaway: { type: "string" },
    concepts_to_review: { type: "array", items: { type: "string" } },
  },
  required: [
    "score",
    "verdict",
    "correct_steps",
    "mistake_steps",
    "key_takeaway",
    "concepts_to_review",
  ],
} as const;

export const imlcoGradeZodSchema = z.object({
  score: z.number().int().min(0).max(100),
  verdict: z.string().min(4).max(400),
  correct_steps: z.array(z.string().min(2).max(400)).max(8),
  mistake_steps: z
    .array(
      z.object({
        step: z.string().min(1).max(200),
        issue: z.string().min(3).max(400),
        correction: z.string().min(3).max(500),
      })
    )
    .max(6),
  key_takeaway: z.string().min(4).max(400),
  concepts_to_review: z.array(z.string().min(2).max(100)).max(6),
});

export type ImlcoGradeResult = z.infer<typeof imlcoGradeZodSchema>;

export const imlcoPaperJsonSchema = {
  type: "object",
  properties: {
    paper_title: { type: "string" },
    core_problem: { type: "string" },
    key_method_markdown: {
      type: "string",
      description: "Markdown + LaTeX math breakdown of the proposed method and key equations.",
    },
    experimental_setup: {
      type: "string",
      description: "Datasets, baselines, metrics, ablations, and main quantitative findings.",
    },
    assumptions_and_failure_modes: {
      type: "array",
      items: { type: "string" },
    },
    syllabus_links: {
      type: "array",
      items: {
        type: "object",
        properties: {
          concept_label: { type: "string" },
          relation: {
            type: "string",
            enum: ["prerequisite", "analogy", "contrast", "application", "related"],
          },
          explanation: { type: "string" },
        },
        required: ["concept_label", "relation", "explanation"],
      },
    },
    exam_questions: {
      type: "array",
      description: "4 to 5 realistic IMLC Pre-Final supervised exam questions.",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          expected_key_points: { type: "array", items: { type: "string" } },
          model_answer: { type: "string" },
        },
        required: ["question", "expected_key_points", "model_answer"],
      },
    },
  },
  required: [
    "paper_title",
    "core_problem",
    "key_method_markdown",
    "experimental_setup",
    "assumptions_and_failure_modes",
    "syllabus_links",
    "exam_questions",
  ],
} as const;

export const imlcoPaperZodSchema = z.object({
  paper_title: z.string().min(3).max(200),
  core_problem: z.string().min(10).max(1000),
  key_method_markdown: z.string().min(20).max(5000),
  experimental_setup: z.string().min(10).max(2000),
  assumptions_and_failure_modes: z.array(z.string().min(5).max(400)).max(6),
  syllabus_links: z
    .array(
      z.object({
        concept_label: z.string().min(2).max(120),
        relation: z.enum([
          "prerequisite",
          "analogy",
          "contrast",
          "application",
          "related",
        ]),
        explanation: z.string().min(5).max(400),
      })
    )
    .max(6),
  exam_questions: z
    .array(
      z.object({
        question: z.string().min(5).max(600),
        expected_key_points: z.array(z.string().min(2).max(300)).max(6),
        model_answer: z.string().min(10).max(2000),
      })
    )
    .min(1)
    .max(6),
});

export type ImlcoPaperBreakdown = z.infer<typeof imlcoPaperZodSchema>;

export const imlcoProblemRequestSchema = z.object({
  pillar: imlcoPillarSchema,
  roundType: imlcoRoundSchema.default("qualification"),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
});

export const imlcoGradeRequestSchema = z.object({
  pillar: z.union([imlcoPillarSchema, z.enum(["research_paper", "mixed"])]),
  roundType: imlcoRoundSchema,
  problemTitle: z.string().trim().min(2).max(200),
  problemMarkdown: z.string().min(10).max(8000),
  referenceSolution: z.string().min(10).max(8000),
  userAnswer: z
    .string()
    .trim()
    .min(5, "Write your attempt or derivation before grading.")
    .max(8000),
  timeSpentSeconds: z.number().int().min(0).max(36000).default(0),
  relatedConcepts: z.array(z.string()).max(8).optional().default([]),
});

export const imlcoPaperRequestSchema = z.object({
  title: z.string().trim().max(200).optional().default(""),
  text: z
    .string()
    .trim()
    .min(80, "Paste at least the abstract or key method section (80+ chars).")
    .max(20000),
  wireToGraph: z.boolean().optional().default(false),
});

export const imlcoOfflineAttemptSchema = z.object({
  pillar: z.union([imlcoPillarSchema, z.enum(["research_paper", "mixed"])]),
  roundType: imlcoRoundSchema,
  problemTitle: z.string().trim().min(2).max(240),
  problemMarkdown: z.string().min(2).max(8000),
  userAnswer: z.string().max(12000).optional().default(""),
  score: z.number().int().min(0).max(100),
  mistakeSummary: z.string().max(1000).optional().default(""),
  timeSpentSeconds: z.number().int().min(0).max(14400).optional().default(0),
  relatedConcepts: z.array(z.string().max(160)).max(24).optional().default([]),
  weakConcepts: z.array(z.string().max(160)).max(24).optional().default([]),
});

// --- Workbench: Mini-Projects & Diagnostic Benchmarks ---

export const workbenchDeliverableSchema = z.object({
  text: z.string().trim().min(1).max(300),
  done: z.boolean().default(false),
});

export const workbenchProjectCreateSchema = z.object({
  topicId: z.string().uuid().nullable().optional(),
  topicTitle: z.string().trim().min(1).max(180),
  templateKey: z.string().trim().max(120).nullable().optional(),
  title: z.string().trim().min(2, "Enter a project title.").max(180),
  brief: z.string().trim().min(4, "Add a concise project brief.").max(1200),
  deliverables: z.array(workbenchDeliverableSchema).min(1).max(12),
});

export const workbenchProjectUpdateSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(2).max(180).optional(),
  brief: z.string().trim().min(4).max(1200).optional(),
  deliverables: z.array(workbenchDeliverableSchema).min(1).max(12).optional(),
  status: z.enum(["in_progress", "shipped"]).optional(),
  artifactUrl: z.string().trim().max(500).optional(),
  artifactNotes: z.string().max(4000).optional(),
});

export const diagnosticAttemptSaveSchema = z.object({
  topicId: z.string().uuid().nullable().optional(),
  topicTitle: z.string().trim().min(1).max(180),
  benchmarkKey: z.string().trim().min(1).max(140),
  benchmarkTitle: z.string().trim().min(1).max(200),
  score: z.number().int().min(0).max(50),
  total: z.number().int().min(1).max(50),
  durationSeconds: z.number().int().min(0).max(14400).default(0),
  weakConcepts: z.array(z.string().max(160)).max(24).optional().default([]),
  passedConcepts: z.array(z.string().max(160)).max(24).optional().default([]),
});

export const workbenchGenerateRequestSchema = z.object({
  mode: z.enum(["project", "benchmark"]),
  topicTitle: z.string().trim().min(2, "Choose a topic first.").max(180),
  context: z.string().trim().max(1500).optional().default(""),
});

export const generatedMiniProjectJsonSchema = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "Concise, concrete deliverable title (4-9 words).",
    },
    brief: {
      type: "string",
      description: "2-3 sentence scoped brief describing what the learner will build or produce today.",
    },
    estimatedMinutes: {
      type: "integer",
      description: "Realistic time box between 20 and 90 minutes.",
    },
    deliverables: {
      type: "array",
      description: "3 to 5 specific, verifiable checklist items proving completion.",
      items: { type: "string" },
      minItems: 3,
      maxItems: 5,
    },
    successCriteria: {
      type: "string",
      description: "One sentence stating what a finished artifact looks like.",
    },
  },
  required: ["title", "brief", "estimatedMinutes", "deliverables", "successCriteria"],
} as const;

export const generatedMiniProjectZodSchema = z.object({
  title: z.string().min(3).max(160),
  brief: z.string().min(10).max(900),
  estimatedMinutes: z.number().int().min(15).max(120),
  deliverables: z.array(z.string().min(3).max(260)).min(3).max(5),
  successCriteria: z.string().min(5).max(360),
});

export type GeneratedMiniProject = z.infer<typeof generatedMiniProjectZodSchema>;

export const generatedBenchmarkJsonSchema = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "Crisp diagnostic benchmark title.",
    },
    subtitle: {
      type: "string",
      description: "One-line focus summary of what this test measures.",
    },
    questions: {
      type: "array",
      description: "Exactly 5 rigorous multiple-choice diagnostic questions.",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        properties: {
          prompt: {
            type: "string",
            description: "Sharp conceptual or quantitative test question (use inline $...$ LaTeX when helpful).",
          },
          options: {
            type: "array",
            items: { type: "string" },
            minItems: 4,
            maxItems: 4,
          },
          correctIndex: {
            type: "integer",
            description: "0-based index of the correct option (0..3).",
          },
          explanation: {
            type: "string",
            description: "Clear 1-3 sentence technical explanation of why the correct option holds.",
          },
          conceptLabel: {
            type: "string",
            description: "Short 2-5 word concept tag.",
          },
        },
        required: ["prompt", "options", "correctIndex", "explanation", "conceptLabel"],
      },
    },
  },
  required: ["title", "subtitle", "questions"],
} as const;

export const generatedBenchmarkZodSchema = z.object({
  title: z.string().min(4).max(160),
  subtitle: z.string().min(4).max(260),
  questions: z
    .array(
      z.object({
        prompt: z.string().min(8).max(700),
        options: z.tuple([
          z.string().min(1).max(280),
          z.string().min(1).max(280),
          z.string().min(1).max(280),
          z.string().min(1).max(280),
        ]),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(5).max(600),
        conceptLabel: z.string().min(2).max(100),
      })
    )
    .length(5),
});

export type GeneratedBenchmark = z.infer<typeof generatedBenchmarkZodSchema>;

export const LEARNING_STYLE_LABELS: Record<
  LearningStyle,
  { label: string; description: string }
> = {
  balanced: {
    label: "Balanced",
    description: "Clear theory paired with concrete examples and quick checks.",
  },
  visual: {
    label: "Visual & Analogies",
    description: "Strong mental models, vivid metaphors, and structured diagrams/tables.",
  },
  practical: {
    label: "Hands-On Practical",
    description: "Worked walkthroughs, real-world scenarios, and mini-exercises first.",
  },
  socratic: {
    label: "Socratic Discovery",
    description: "Guiding questions that help you reason your way to each insight.",
  },
};

export const TUTOR_MODE_META: Record<
  TutorMode,
  { label: string; shortLabel: string; description: string; placeholder: string }
> = {
  tutor: {
    label: "Explain",
    shortLabel: "Explain",
    description: "Direct, adaptive answers tailored to this lesson.",
    placeholder: "Ask anything about this lesson...",
  },
  socratic: {
    label: "Socratic",
    shortLabel: "Socratic",
    description: "Learn through guiding questions, not spoilers.",
    placeholder: "Share what you think or where you're stuck...",
  },
  eli5: {
    label: "ELI5",
    shortLabel: "ELI5",
    description: "Simple everyday analogies with zero jargon.",
    placeholder: "Which concept should I simplify?",
  },
  quiz: {
    label: "Quiz Me",
    shortLabel: "Quiz Me",
    description: "Rapid-fire practice questions with instant feedback.",
    placeholder: "Say 'quiz me' or reply with your answer...",
  },
};
