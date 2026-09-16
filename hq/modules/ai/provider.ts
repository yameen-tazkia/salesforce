/**
 * AI provider abstraction. The application talks to `AIProvider`; concrete
 * providers (Claude today) live behind it so the model vendor can change
 * without touching services or UI. Providers are server-side only.
 */

export interface AIMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AICompletionRequest {
  system: string;
  messages: AIMessage[];
  maxTokens?: number;
  /** Provider-specific effort hint. */
  effort?: "low" | "medium" | "high";
}

export interface AICompletionResult {
  text: string;
  model: string;
  provider: string;
  inputTokens?: number;
  outputTokens?: number;
  refused?: boolean;
}

export interface AIProvider {
  readonly name: string;
  isConfigured(): boolean;
  complete(req: AICompletionRequest): Promise<AICompletionResult>;
}

export class AIProviderNotConfiguredError extends Error {
  constructor(provider: string) {
    super(`${provider} is not configured. Set the provider API key in the server environment.`);
    this.name = "AIProviderNotConfiguredError";
  }
}
