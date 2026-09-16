"use client";

import * as React from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Callout } from "@/components/ui/misc";

export function LoginForm({ next, error, sent }: { next: string; error?: string; sent: boolean }) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [status, setStatus] = React.useState<{ kind: "idle" | "busy" | "sent" | "error"; message?: string }>(sent ? { kind: "sent" } : error ? { kind: "error", message: error } : { kind: "idle" });

  const supabase = React.useMemo(
    () => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!),
    [],
  );

  async function signInWithPassword(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ kind: "busy" });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setStatus({ kind: "error", message: error.message });
    window.location.href = next;
  }

  async function sendMagicLink() {
    setStatus({ kind: "busy" });
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) return setStatus({ kind: "error", message: error.message });
    setStatus({ kind: "sent" });
  }

  return (
    <form onSubmit={signInWithPassword} className="space-y-4 rounded-lg border border-border bg-card p-6 shadow-card">
      {status.kind === "error" && <Callout tone="danger">{status.message}</Callout>}
      {status.kind === "sent" && <Callout tone="success">Check your inbox for a sign-in link.</Callout>}
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <Button type="submit" className="w-full" disabled={status.kind === "busy"}>
        Sign in
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={sendMagicLink} disabled={status.kind === "busy" || !email}>
        Email me a sign-in link
      </Button>
    </form>
  );
}
