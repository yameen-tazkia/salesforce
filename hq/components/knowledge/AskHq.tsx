"use client";

import * as React from "react";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Callout } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

interface Msg {
  role: "user" | "assistant";
  content: string;
  meta?: string;
}

const SUGGESTIONS = [
  "Explain Entitlements like I'm new to Salesforce.",
  "Give me a difficult Case Management question.",
  "What should I revise today?",
  "Explain milestone pausing from an exam perspective, then a consultant perspective.",
];

export function AskHq({ configured, certificationSlug }: { configured: boolean; certificationSlug?: string }) {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    setError(null);
    setInput("");
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: "user", content: question }]);
    setBusy(true);
    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, certificationSlug, history }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message ?? "Request failed");
      setMessages((m) => [...m, { role: "assistant", content: json.data.text || "(No answer returned.)", meta: `${json.data.provider} · ${json.data.model}` }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-14rem)] min-h-[420px] flex-col rounded-lg border border-border bg-card shadow-card">
      <div className="flex-1 space-y-4 overflow-y-auto p-4 scrollbar-thin">
        {messages.length === 0 && (
          <div className="mx-auto max-w-lg py-8 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-3 text-sm font-semibold">Ask HQ</p>
            <p className="mt-1 text-sm text-muted-foreground">Source-grounded answers about the Agentforce Service Consultant blueprint. Every answer names its sources, release and verification status.</p>
            {!configured && (
              <Callout tone="warning" className="mt-4 text-left">
                Ask HQ is not configured. Add <code className="font-mono text-xs">ANTHROPIC_API_KEY</code> to the server environment to enable it. The interface, grounding and provider abstraction are in place.
              </Callout>
            )}
            <div className="mt-5 grid gap-2 text-left">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" disabled={!configured} onClick={() => send(s)} className="rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-accent disabled:opacity-50">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-lg px-3.5 py-2.5 text-sm leading-relaxed", m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted")}>
              {m.content}
              {m.meta && <p className="mt-2 text-2xs opacity-60">{m.meta}</p>}
            </div>
          </div>
        ))}
        {busy && <p className="text-xs text-muted-foreground">Thinking…</p>}
        {error && <Callout tone="danger">{error}</Callout>}
        <div ref={endRef} />
      </div>
      <form
        className="flex items-end gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder={configured ? "Ask about a topic, a question, or what to study next…" : "Configure ANTHROPIC_API_KEY to enable Ask HQ"}
          rows={2}
          disabled={!configured || busy}
          className="min-h-[44px] resize-none"
        />
        <Button type="submit" size="icon" disabled={!configured || busy || !input.trim()} aria-label="Send">
          <Send />
        </Button>
      </form>
    </div>
  );
}
