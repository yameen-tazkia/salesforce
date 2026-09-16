import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AIProviderNotConfiguredError, type AICompletionRequest, type AICompletionResult, type AIProvider } from "./provider";

export const DEFAULT_CLAUDE_MODEL = "claude-opus-5";

/** Claude provider via the official Anthropic SDK. API key stays server-side. */
export class ClaudeProvider implements AIProvider {
  readonly name = "claude";
  private client: Anthropic | null = null;
  private readonly model: string;

  constructor(model?: string) {
    this.model = model ?? process.env.HQ_AI_MODEL ?? DEFAULT_CLAUDE_MODEL;
  }

  isConfigured(): boolean {
    return Boolean(process.env.ANTHROPIC_API_KEY);
  }

  private getClient(): Anthropic {
    if (!this.isConfigured()) throw new AIProviderNotConfiguredError("Claude");
    if (!this.client) this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    return this.client;
  }

  async complete(req: AICompletionRequest): Promise<AICompletionResult> {
    const client = this.getClient();
    const response = await client.messages.create({
      model: this.model,
      max_tokens: req.maxTokens ?? 4096,
      system: req.system,
      messages: req.messages.map((m) => ({ role: m.role, content: m.content })),
      ...(req.effort ? { output_config: { effort: req.effort } } : {}),
    });
    const refused = response.stop_reason === "refusal";
    const text = response.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("")
      .trim();
    return {
      text,
      model: response.model,
      provider: this.name,
      inputTokens: response.usage?.input_tokens,
      outputTokens: response.usage?.output_tokens,
      refused,
    };
  }
}
