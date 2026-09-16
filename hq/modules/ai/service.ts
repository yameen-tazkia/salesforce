import "server-only";
import type { KnowledgeItem, PracticeQuestion, Resource, Topic } from "@/modules/core/types";
import { ClaudeProvider } from "./claude";
import type { AIMessage, AIProvider } from "./provider";

/**
 * AIService — the only place the application calls a model from.
 * Every capability is a named method with a source-grounded system prompt.
 * UI components never call a provider directly.
 */

export interface GroundingContext {
  certificationName: string;
  examVersion: string;
  topics: Topic[];
  knowledge: KnowledgeItem[];
  resources: Resource[];
}

const SOURCE_RULES = `
You are Ask HQ, the Salesforce study and consulting assistant inside Salesforce Intelligence HQ.

Rules you must follow:
1. Prefer Tier 1 official Salesforce sources (Salesforce Help, Trailhead, Salesforce Architects, Release Notes). Tier 2 are trusted third-party sources. Tier 3 are the learner's personal notes.
2. Never invent Salesforce features, limits or behaviour. If you cannot verify something against the provided sources or well-established product behaviour, say so explicitly and suggest which official source to check.
3. Salesforce changes every release. When behaviour may differ by release, say which release you are describing.
4. End every answer with a short "Sources" line listing the sources you relied on, each with release (if known) and last-verified date (or "unverified").
5. When asked, distinguish an EXAM PERSPECTIVE (what the certification expects) from a CONSULTANT PERSPECTIVE (scalability, maintenance, security, adoption, trade-offs).
6. Be concise and use British English.
`.trim();

function renderGrounding(ctx: GroundingContext): string {
  const topics = ctx.topics.map((t) => `- ${t.name}: ${t.description}`).join("\n");
  const knowledge = ctx.knowledge
    .map(
      (k) =>
        `- ${k.title} [${k.authority}; product ${k.product}; release ${k.releaseVersion ?? "n/a"}; last verified ${k.lastVerifiedAt ?? "unverified"}]: ${k.summary}`,
    )
    .join("\n");
  const resources = ctx.resources
    .filter((r) => r.authority !== "tier3_personal")
    .map((r) => `- ${r.title} (${r.source}, ${r.authority}, ${r.url ?? "no url"}, last verified ${r.lastVerifiedAt ?? "unverified"})`)
    .join("\n");
  return `Certification: ${ctx.certificationName} (exam version ${ctx.examVersion}).

Blueprint topics:
${topics}

Knowledge items available (metadata only, no article bodies):
${knowledge || "- none"}

Resources:
${resources || "- none"}`;
}

export class AIService {
  constructor(private readonly provider: AIProvider = new ClaudeProvider()) {}

  isConfigured(): boolean {
    return this.provider.isConfigured();
  }

  providerName(): string {
    return this.provider.name;
  }

  /** Ask HQ: free-form tutoring grounded in the certification context. */
  async ask(question: string, grounding: GroundingContext, history: AIMessage[] = []) {
    const system = `${SOURCE_RULES}\n\n${renderGrounding(grounding)}`;
    return this.provider.complete({
      system,
      messages: [...history.slice(-8), { role: "user", content: question }],
      maxTokens: 2048,
      effort: "medium",
    });
  }

  /** Explains a practice question from both perspectives. */
  async explainQuestion(question: PracticeQuestion, grounding: GroundingContext, learnerQuestion?: string) {
    const system = `${SOURCE_RULES}\n\n${renderGrounding(grounding)}`;
    const content = `Practice question (original, not an official exam question):
Scenario: ${question.scenario}
Question: ${question.question}
Options: ${question.options.map((o) => `${o.id}) ${o.text}`).join(" | ")}
Correct: ${question.correctOptionIds.join(", ")}
Existing explanation: ${question.explanation}

${learnerQuestion ?? "Explain why the correct answer is right and the others are less appropriate, from an exam perspective and a consultant perspective."}`;
    return this.provider.complete({ system, messages: [{ role: "user", content }], maxTokens: 1500, effort: "medium" });
  }

  /**
   * Draft-question generation. Output is a draft with reviewStatus "draft"
   * and must be reviewed before it enters the bank. Not wired to the UI in
   * Phase 1; provided so the pipeline has a home.
   */
  async draftQuestion(params: { topic: Topic; domainName: string; difficulty: string; questionType: string; grounding: GroundingContext }) {
    const system = `${SOURCE_RULES}\n\n${renderGrounding(params.grounding)}\n\nYou write ORIGINAL scenario-based practice questions. Never reproduce real exam questions or copyrighted question banks. Answer only with JSON.`;
    const content = `Write one ${params.difficulty} ${params.questionType} question for topic "${params.topic.name}" (${params.domainName}). Return JSON with keys: scenario, question, options (array of {id,text}), correctOptionIds, explanation, distractorExplanations (object by option id), examClue, consultantInsight, sourceRefs (array of {label,url}). The answer must be supported by the provided sources or well-established product behaviour; if unsure, set "uncertain": true.`;
    return this.provider.complete({ system, messages: [{ role: "user", content }], maxTokens: 2048, effort: "high" });
  }
}

let singleton: AIService | null = null;
export function getAIService(): AIService {
  if (!singleton) singleton = new AIService();
  return singleton;
}
