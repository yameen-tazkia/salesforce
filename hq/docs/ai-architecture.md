# AI architecture

## Principle

Build a **source-grounded Salesforce intelligence system**, not "AI that knows Salesforce". Every AI answer must be traceable to a source with a release and a verification date, and the model must say when it cannot verify something.

## Layers (`modules/ai`)

- `provider.ts` — `AIProvider` interface (`isConfigured`, `complete({system, messages, maxTokens, effort})`). Vendors are interchangeable.
- `claude.ts` — `ClaudeProvider` on the official `@anthropic-ai/sdk`. Model from `HQ_AI_MODEL` (default `claude-opus-5`). Reads `ANTHROPIC_API_KEY` server-side only. Handles the `refusal` stop reason.
- `service.ts` — `AIService`, the only place the app calls a model. Methods: `ask` (Ask HQ tutor), `explainQuestion` (exam + consultant perspective), `draftQuestion` (JSON draft with `reviewStatus: "draft"`; not wired to the UI yet). Each method builds a system prompt from `SOURCE_RULES` (tier hierarchy, no fabrication, release awareness, mandatory Sources line, British English) plus a grounding block rendered from the blueprint topics, knowledge items (metadata) and resources.
- `app/api/ai/ask/route.ts` — authenticated POST endpoint used by the Ask HQ page. Returns 503 with a clear message when no key is configured. Keys never reach the client.

## Planned capabilities (Phase 4+)

Ask HQ (in place) → AI Tutor with retrieval over ingested Knowledge Hub content → Adaptive Question Generator with draft → reviewed → approved workflow and source validation → Knowledge Summariser → Release Analyst (Radar) → Exam Coach → Consultant Copilot → Solution Designer. All of these are additional `AIService` methods plus data; none change the provider contract.

## Question generation contract (future)

Input: exam version, domain, objective, topic, authoritative sources, difficulty, question type. Output: scenario, question, options, correct answer, explanation, distractor explanations, exam clue, consultant insight, source refs, `uncertain` flag. Generated questions enter the bank as `generatedBy: "ai"`, `reviewStatus: "draft"` and are excluded from selection until approved (the selector already skips `rejected`; add `draft` exclusion when generation lands).

## Prompt caching and cost

The system prompt is stable per certification (rules + grounding) and the user question is last, which is the right shape for prompt caching when volumes justify it. Ask HQ runs at `effort: "medium"`; drafting at `high`.
