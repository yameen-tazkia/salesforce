"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Route error boundary for the authenticated app. In development, Next.js can
 * report a stale server action right after a recompile; a reload clears it.
 */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="hq-page">
      <div className="mx-auto max-w-lg rounded-lg border border-danger/30 bg-danger-soft p-6">
        <p className="hq-eyebrow text-danger">Something went wrong</p>
        <h1 className="mt-1 text-lg font-semibold">This page hit an error</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message || "Unknown error."}</p>
        {error.digest && <p className="mt-1 font-mono text-2xs text-muted-foreground">digest {error.digest}</p>}
        <div className="mt-4 flex gap-2">
          <Button onClick={() => reset()}>Try again</Button>
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw /> Reload page
          </Button>
        </div>
      </div>
    </div>
  );
}
