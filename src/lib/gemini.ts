import { GoogleGenAI } from "@google/genai";
import {
  bridgeSynthesisJsonSchema,
  bridgeSynthesisZodSchema,
  distillSourceJsonSchema,
  distillSourceZodSchema,
  feynmanEvaluationJsonSchema,
  feynmanEvaluationZodSchema,
  graphConnectionsJsonSchema,
  graphConnectionsZodSchema,
  generatedBenchmarkJsonSchema,
  generatedBenchmarkZodSchema,
  generatedMiniProjectJsonSchema,
  generatedMiniProjectZodSchema,
  imlcoGradeJsonSchema,
  imlcoGradeZodSchema,
  imlcoPaperJsonSchema,
  imlcoPaperZodSchema,
  imlcoProblemJsonSchema,
  imlcoProblemZodSchema,
  lessonContentJsonSchema,
  lessonContentZodSchema,
  roadmapJsonSchema,
  roadmapZodSchema,
  type DiscoveredConnection,
  type DistilledSource,
  type FeynmanEvaluation,
  type GeneratedBenchmark,
  type GeneratedImlcoProblem,
  type GeneratedLessonContent,
  type GeneratedMiniProject,
  type GeneratedRoadmap,
  type ImlcoGradeResult,
  type ImlcoPaperBreakdown,
  type LearningLevel,
  type LearningStyle,
  type SynthesizedBridge,
  type TutorMode,
} from "@/types/learning";

export const GEMINI_MODEL = "gemini-helium";

export class MissingApiKeyError extends Error {
  readonly code = "MISSING_API_KEY";
  constructor(
    message = "No Gemini API key is configured. Add one in Settings or set GEMINI_API_KEY in .env.local."
  ) {
    super(message);
    this.name = "MissingApiKeyError";
  }
}

export function createGeminiClient(overrideKey?: string | null): GoogleGenAI {
  const apiKey = overrideKey?.trim() || process.env.GEMINI_API_KEY?.trim() || "";
  if (!apiKey) {
    throw new MissingApiKeyError();
  }
  return new GoogleGenAI({ apiKey });
}

const STYLE_GUIDANCE: Record<LearningStyle, string> = {
  balanced:
    "Balance clear conceptual explanations with concrete examples and practical takeaways.",
  visual:
    "Emphasize vivid mental models, crisp analogies, ASCII/markdown diagrams or comparison tables where helpful, and spatial intuition.",
  practical:
    "Lead with real-world applications, step-by-step worked examples, and hands-on practice exercises.",
  socratic:
    "Frame concepts around intriguing questions, invite the learner to predict outcomes before revealing answers, and foster active reasoning.",
};

export async function generateRoadmap(params: {
  topic: string;
  goal: string;
  level: LearningLevel;
  learningStyle: LearningStyle;
  apiKey?: string | null;
}): Promise<GeneratedRoadmap> {
  const client = createGeminiClient(params.apiKey);

  const goalLine = params.goal.trim()
    ? `Specific learning goal: ${params.goal.trim()}`
    : "Specific learning goal: Build strong foundational understanding and practical confidence.";

  const systemInstruction = `You are Lumina, an expert curriculum designer who creates world-class, structured self-study roadmaps for any subject.
Design a cohesive, progressive roadmap with 3 to 5 modules and 3 to 4 focused lessons per module (around 12-16 lessons total).
Each lesson should be bite-sized (8-20 minutes), logically sequenced, and build cleanly on previous lessons.
Adapt the sequence and emphasis to a ${params.level} learner.
Teaching preference: ${STYLE_GUIDANCE[params.learningStyle]}
Choose an accent_color that feels natural for the subject (indigo, emerald, amber, rose, sky, or violet).`;

  const input = `Create a structured learning roadmap for:
Topic: ${params.topic.trim()}
Level: ${params.level}
${goalLine}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: roadmapJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty roadmap response.");
  }

  return roadmapZodSchema.parse(JSON.parse(text));
}

export async function generateLessonContent(params: {
  topicTitle: string;
  topicGoal: string;
  moduleTitle: string;
  lessonTitle: string;
  lessonObjective: string;
  level: LearningLevel;
  learningStyle: LearningStyle;
  previousLessons: string[];
  priorKnowledge?: Array<{
    id: string;
    label: string;
    summary: string;
    topicTitle: string;
    mastery: number;
  }>;
  apiKey?: string | null;
}): Promise<GeneratedLessonContent> {
  const client = createGeminiClient(params.apiKey);

  const priorContext =
    params.previousLessons.length > 0
      ? `Lessons already covered in this path:\n- ${params.previousLessons.slice(-8).join("\n- ")}`
      : "This is the very first lesson in the learning path.";

  const knownNodes = params.priorKnowledge ?? [];
  const knowledgeBlock =
    knownNodes.length > 0
      ? `Learner's existing Knowledge Net nodes (id | label | topic | mastery | summary):\n${knownNodes
          .map(
            (n) =>
              `- ${n.id} | ${n.label} | ${n.topicTitle} | ${Math.round(n.mastery * 100)}% | ${n.summary.slice(0, 120)}`
          )
          .join("\n")}`
      : "Learner's Knowledge Net is empty so far (return an empty knowledge_bridges array).";

  const systemInstruction = `You are Lumina, an inspiring, crystal-clear teacher writing a self-contained interactive lesson that connects new ideas to the learner's existing neural knowledge graph.
Target audience level: ${params.level}.
Teaching style: ${STYLE_GUIDANCE[params.learningStyle]}

Write content_markdown using clean, scannable GitHub-Flavored Markdown (do NOT repeat the lesson title as an H1). Format every mathematical variable, equation, or formula cleanly in LaTeX using \`$...$\` inline or \`$$...$$\` display blocks. Structure it thoughtfully with:
- A brief hook connecting to why this matters
- Core mental model / intuition (clear explanations, analogies, and tables or ASCII diagrams when useful)
- If genuinely relevant nodes exist in the learner's Knowledge Net, weave 1–2 crisp transfer-learning analogies connecting this lesson to what they already know so they learn faster
- Concrete worked example(s) or real-world walkthrough (and when the course is quantitative, math, machine learning, or IMLC, include a **Step-by-Step Worked Derivation** with explicit intermediate algebraic steps!)
- **Common Pitfall** blockquote highlighting a subtle mistake learners often make
- **Try This** short 2-3 minute mini-exercise the learner can do immediately

Keep prose crisp, accurate, warm, and genuinely illuminating (~600-1000 words). Use code blocks if the topic is technical/quantitative.
Also produce:
- 3-5 key_concepts (use \`$...$\` LaTeX cleanly for any math notation)
- exactly 3 check_questions (each with 4 plausible options and a 0-based correctIndex; for quantitative/ML/IMLC topics test genuine intuition, edge cases, and common exam traps!)
- 0-4 knowledge_bridges linking a new key_concept term to an exact existing_node_id from the learner's Knowledge Net (only include genuinely helpful, accurate connections—never fabricate IDs).`;

  const input = `Write the full lesson content for:
Course: ${params.topicTitle}
Overall Goal: ${params.topicGoal || "Deep, practical mastery"}
Module: ${params.moduleTitle}
Lesson Title: ${params.lessonTitle}
Lesson Objective: ${params.lessonObjective}

${priorContext}

${knowledgeBlock}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: lessonContentJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty lesson response.");
  }

  return lessonContentZodSchema.parse(JSON.parse(text));
}

export async function discoverGraphConnections(params: {
  nodes: Array<{
    id: string;
    label: string;
    summary: string;
    topicTitle: string;
    mastery: number;
  }>;
  existingPairs: string[];
  apiKey?: string | null;
}): Promise<DiscoveredConnection[]> {
  if (params.nodes.length < 2) return [];
  const client = createGeminiClient(params.apiKey);

  const systemInstruction = `You are Lumina's Neural Knowledge Architect.
Analyze the learner's knowledge nodes and discover 4 to 10 high-value, non-obvious synaptic connections that help them transfer understanding and learn faster.
Strongly prioritize:
1. Cross-topic analogies ("analogy") — structural similarities between different fields.
2. True conceptual dependencies ("prerequisite").
3. Practical applications ("application").
4. Illuminating contrasts ("contrast").
Only use exact node UUIDs from the provided list. Do NOT duplicate any already-existing pairs and do NOT connect a node to itself.`;

  const nodeLines = params.nodes
    .map(
      (n) =>
        `- ${n.id} | ${n.label} | ${n.topicTitle} | ${Math.round(n.mastery * 100)}% | ${n.summary.slice(0, 140)}`
    )
    .join("\n");

  const existingLine =
    params.existingPairs.length > 0
      ? `Already connected pairs (DO NOT repeat):\n${params.existingPairs.slice(0, 120).join(", ")}`
      : "No existing edges yet.";

  const input = `Nodes:\n${nodeLines}\n\n${existingLine}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: graphConnectionsJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) return [];
  return graphConnectionsZodSchema.parse(JSON.parse(text)).connections;
}

export async function synthesizeKnowledgeBridge(params: {
  sourceNode: { label: string; summary: string; topicTitle: string };
  targetNode: { label: string; summary: string; topicTitle: string };
  learningStyle: LearningStyle;
  apiKey?: string | null;
}): Promise<SynthesizedBridge> {
  const client = createGeminiClient(params.apiKey);

  const systemInstruction = `You are Lumina's Transfer-Learning Coach.
Connect two concepts from the learner's knowledge net so they can grasp the newer concept dramatically faster using the familiar one.
Teaching style: ${STYLE_GUIDANCE[params.learningStyle]}
Be honest and rigorous—highlight both what maps cleanly AND where the analogy breaks down so you never create misconceptions.`;

  const input = `Create a transfer-learning bridge between:
Concept A (focus): "${params.sourceNode.label}" (Topic: ${params.sourceNode.topicTitle}) — ${params.sourceNode.summary || "No summary yet."}
Concept B (comparison/anchor): "${params.targetNode.label}" (Topic: ${params.targetNode.topicTitle}) — ${params.targetNode.summary || "No summary yet."}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: bridgeSynthesisJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty bridge response.");
  }

  return bridgeSynthesisZodSchema.parse(JSON.parse(text));
}

const MODE_INSTRUCTIONS: Record<TutorMode, string> = {
  tutor:
    "Mode: Direct Tutor. Give clear, concise, deeply accurate explanations using examples when helpful. Tie answers back to the current lesson objective.",
  socratic:
    "Mode: Socratic Guide. Do NOT immediately hand over the full answer. Acknowledge the learner's reasoning, offer one crisp clue or analogy if needed, and end with 1 focused guiding question that helps them discover the next step themselves.",
  eli5:
    "Mode: Explain Like I'm 5. Use vivid everyday analogies, short sentences, and plain language with minimal jargon. If a technical term is essential, translate it immediately into everyday words.",
  quiz:
    "Mode: Interactive Quiz Coach. If the learner is answering a previous question, grade it warmly, explain why it's right or wrong, and then offer the next question (multiple choice or short answer). Otherwise ask 1 crisp question that tests genuine understanding of the current lesson.",
};

export async function streamTutorReply(params: {
  topicTitle: string;
  level: LearningLevel;
  learningStyle: LearningStyle;
  lessonTitle?: string | null;
  lessonObjective?: string | null;
  lessonExcerpt?: string | null;
  knownAnalogies?: Array<{
    localLabel: string;
    targetLabel: string;
    targetTopicTitle: string | null;
    relation: string;
    bridgeExplanation: string;
  }>;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  userMessage: string;
  mode: TutorMode;
  apiKey?: string | null;
}): Promise<AsyncIterable<string>> {
  const client = createGeminiClient(params.apiKey);

  const lessonBlock = params.lessonTitle
    ? `Current Lesson: ${params.lessonTitle}\nLesson Objective: ${params.lessonObjective ?? "N/A"}${
        params.lessonExcerpt
          ? `\nLesson Reference Excerpt:\n${params.lessonExcerpt.slice(0, 2200)}`
          : ""
      }`
    : "Scope: General tutor for this learning path.";

  const analogiesBlock =
    params.knownAnalogies && params.knownAnalogies.length > 0
      ? `\nConnected concepts from the learner's Knowledge Net (reference these to speed up understanding!):\n${params.knownAnalogies
          .slice(0, 5)
          .map(
            (a) =>
              `- ${a.localLabel} [${a.relation}] ${a.targetLabel}${a.targetTopicTitle ? ` (${a.targetTopicTitle})` : ""}: ${a.bridgeExplanation}`
          )
          .join("\n")}`
      : "";

  const systemInstruction = `You are Lumina Tutor, a warm, sharp, encouraging AI tutor helping a ${params.level} learner master "${params.topicTitle}".
${MODE_INSTRUCTIONS[params.mode]}
Teaching preference: ${STYLE_GUIDANCE[params.learningStyle]}
Keep responses focused, scannable (use Markdown lightly: bold key terms, short bullets, code blocks when useful), and avoid filler intros.

${lessonBlock}${analogiesBlock}`;

  const historyLines = params.history
    .slice(-12)
    .map((m) => `${m.role === "user" ? "Learner" : "Tutor"}: ${m.content}`)
    .join("\n\n");

  const input = historyLines
    ? `Conversation so far:\n${historyLines}\n\nLearner: ${params.userMessage}\n\nRespond as Tutor:`
    : `Learner: ${params.userMessage}`;

  const stream = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    stream: true,
    store: false,
  });

  async function* textChunks(): AsyncIterable<string> {
    for await (const event of stream) {
      if (event.event_type === "step.delta" && event.delta?.type === "text") {
        if (event.delta.text) {
          yield event.delta.text;
        }
      }
    }
  }

  return textChunks();
}

export async function evaluateFeynmanExplanation(params: {
  conceptLabel: string;
  conceptSummary?: string;
  lessonContext?: string;
  userExplanation: string;
  learningStyle: LearningStyle;
  apiKey?: string | null;
}): Promise<FeynmanEvaluation> {
  const client = createGeminiClient(params.apiKey);

  const systemInstruction = `You are Lumina's Feynman Technique Coach.
The learner is explaining a concept in their own plain words as if teaching a curious 12-year-old.
Teaching style: ${STYLE_GUIDANCE[params.learningStyle]}
Be warm, sharp, and honest:
- Score true conceptual understanding (clarity_score 0-100), not buzzword matching.
- List 2-4 specific things they nailed (strengths).
- Identify any missing links ("gap") or factual errors ("misconception"), naming each with a concise 2-5 word concept label so it can be added directly as a neuron to their Knowledge Net.
- Provide a crisp 2-4 sentence simplified_rewrite showing the clearest mental model.
- End with one sharp follow_up_question to deepen understanding.`;

  const contextLines = [
    `Concept: ${params.conceptLabel}`,
    params.conceptSummary ? `Reference Summary: ${params.conceptSummary}` : null,
    params.lessonContext
      ? `Reference Context:\n${params.lessonContext.slice(0, 2200)}`
      : null,
    `\nLearner's Explanation:\n${params.userExplanation}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input: contextLines,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: feynmanEvaluationJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty Feynman evaluation.");
  }

  return feynmanEvaluationZodSchema.parse(JSON.parse(text));
}

export async function distillSourceIntoGraph(params: {
  title?: string;
  rawText: string;
  priorKnowledge: Array<{
    id: string;
    label: string;
    summary: string;
    topicTitle: string;
    mastery: number;
  }>;
  apiKey?: string | null;
}): Promise<DistilledSource> {
  const client = createGeminiClient(params.apiKey);

  const knowledgeBlock =
    params.priorKnowledge.length > 0
      ? `Existing Knowledge Net nodes (id | label | topic | summary):\n${params.priorKnowledge
          .slice(0, 35)
          .map(
            (n) =>
              `- ${n.id} | ${n.label} | ${n.topicTitle} | ${n.summary.slice(0, 110)}`
          )
          .join("\n")}`
      : "No existing nodes yet (return an empty prior_bridges array).";

  const systemInstruction = `You are Lumina's Knowledge Distiller.
Extract 3 to 8 crisp, atomic, reusable knowledge neurons from the learner's pasted notes/article/paper.
Then wire internal_edges showing how those new concepts relate to each other, and 0 to 4 prior_bridges linking extracted concepts to exact existing_node_id UUIDs from the learner's Knowledge Net so they grasp the material faster via transfer learning.
Never invent UUIDs. Keep summaries crystal clear (1-2 sentences).`;

  const input = `${params.title?.trim() ? `Source Title: ${params.title.trim()}\n\n` : ""}Source Material:\n${params.rawText.slice(0, 18000)}\n\n${knowledgeBlock}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: distillSourceJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty distillation response.");
  }

  return distillSourceZodSchema.parse(JSON.parse(text));
}

export async function generateImlcoProblem(params: {
  pillar: string;
  pillarTitle: string;
  roundType: string;
  difficulty: LearningLevel;
  weakConcepts: string[];
  apiKey?: string | null;
}): Promise<GeneratedImlcoProblem> {
  const client = createGeminiClient(params.apiKey);

  const weakLine =
    params.weakConcepts.length > 0
      ? `Prioritize targeting these weak/low-mastery syllabus concepts: ${params.weakConcepts.join(", ")}.`
      : "Pick high-yield concepts from this pillar.";

  const systemInstruction = `You are an International Machine Learning Competition (IMLC 2026) problem author.
Write an original, crisp, analytically rich competition problem—NOT trivial trivia.
Focus on deriving formulas by hand, reading loss/evaluation curves, spotting hidden assumptions, computing exact parameter/complexity counts, or identifying model failure modes.
Use clean Markdown and LaTeX math ($...$ inline, $$...$$ display). Provide exactly 3 progressive hints and a crystal-clear step-by-step reference solution.`;

  const input = `Generate 1 IMLC problem:
Pillar ID: ${params.pillar} (${params.pillarTitle})
Round format: ${params.roundType}
Difficulty: ${params.difficulty}
${weakLine}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: imlcoProblemJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty IMLC problem.");
  }

  return imlcoProblemZodSchema.parse(JSON.parse(text));
}

export async function gradeImlcoSolution(params: {
  problemMarkdown: string;
  referenceSolution: string;
  userAnswer: string;
  apiKey?: string | null;
}): Promise<ImlcoGradeResult> {
  const client = createGeminiClient(params.apiKey);

  const systemInstruction = `You are an IMLC 2026 exam grader.
Grade the contestant's derivation/reasoning fairly against the reference solution:
- Accept equivalent correct mathematical approaches.
- Pinpoint the EXACT step where any sign error, missing assumption, or conceptual gap occurred (mistake_steps).
- Give a concrete correction for each mistake and a concise key_takeaway for their Mistake Journal.
- List short syllabus concept labels in concepts_to_review so Lumina can schedule targeted spaced repetition.`;

  const input = `Problem:\n${params.problemMarkdown}\n\nReference Solution:\n${params.referenceSolution}\n\nContestant's Answer:\n${params.userAnswer}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: imlcoGradeJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty grading response.");
  }

  return imlcoGradeZodSchema.parse(JSON.parse(text));
}

export async function analyzeImlcoPaper(params: {
  title?: string;
  paperText: string;
  syllabusLabels: string[];
  apiKey?: string | null;
}): Promise<ImlcoPaperBreakdown> {
  const client = createGeminiClient(params.apiKey);

  const systemInstruction = `You are an IMLC 2026 Pre-Final Round coach preparing a contestant for a supervised exam based on a recent machine learning research paper.
Extract:
- core_problem: what limitation prior work had
- key_method_markdown: clear method + key equations (Markdown + LaTeX math)
- experimental_setup: baselines, metrics, ablations, main results
- assumptions_and_failure_modes: 3–5 subtle weaknesses or unstated assumptions examiners love to ask about
- syllabus_links: connect the paper's ideas to exact IMLC syllabus concept labels from the provided list
- exam_questions: 4–5 challenging supervised-exam questions (with expected_key_points and model_answer).`;

  const input = `${params.title?.trim() ? `Paper Title: ${params.title.trim()}\n\n` : ""}Official IMLC Syllabus Labels: ${params.syllabusLabels.join(", ")}\n\nPaper Excerpt:\n${params.paperText.slice(0, 18000)}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: imlcoPaperJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty paper analysis.");
  }

  return imlcoPaperZodSchema.parse(JSON.parse(text));
}

export async function generateMiniProject(params: {
  topicTitle: string;
  context?: string;
  apiKey?: string | null;
}): Promise<GeneratedMiniProject> {
  const client = createGeminiClient(params.apiKey);

  const systemInstruction = `You design concise, concrete, real-world mini-projects for an independent adult learner.
Avoid gimmicks, childish themes, or gamification. Focus on shipping a verifiable artifact in 20 to 60 minutes (e.g., a script, an ablation memo, an annotated game review, a worked derivation sheet, or a timed benchmark log).`;

  const input = `Topic: ${params.topicTitle}${params.context?.trim() ? `\nAdditional focus: ${params.context.trim()}` : ""}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: generatedMiniProjectJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty mini-project brief.");
  }

  return generatedMiniProjectZodSchema.parse(JSON.parse(text));
}

export async function generateDiagnosticBenchmark(params: {
  topicTitle: string;
  context?: string;
  apiKey?: string | null;
}): Promise<GeneratedBenchmark> {
  const client = createGeminiClient(params.apiKey);

  const systemInstruction = `You write rigorous 5-question diagnostic theory benchmarks for an independent adult learner who wants honest feedback on whether they are improving.
Use precise terminology, plausible distractors, and inline $...$ LaTeX for quantitative topics. Avoid trivia or playful framing.`;

  const input = `Topic: ${params.topicTitle}${params.context?.trim() ? `\nAdditional focus: ${params.context.trim()}` : ""}`;

  const interaction = await client.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemInstruction,
    input,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: generatedBenchmarkJsonSchema as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text;
  if (!text) {
    throw new Error("Gemini returned an empty diagnostic benchmark.");
  }

  return generatedBenchmarkZodSchema.parse(JSON.parse(text));
}
