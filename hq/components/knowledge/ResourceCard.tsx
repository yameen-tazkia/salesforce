"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink } from "lucide-react";
import type { Resource, ResourceProgress, ResourceProgressStatus } from "@/modules/core/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SaveButton } from "./SaveButton";
import { formatDate } from "@/lib/utils";
import { resourceProgressAction } from "@/app/actions";

export const AUTHORITY_LABEL = { tier1_official: "Tier 1 · Official Salesforce", tier2_trusted: "Tier 2 · Trusted", tier3_personal: "Tier 3 · Personal" } as const;
const AUTHORITY_VARIANT = { tier1_official: "success", tier2_trusted: "info", tier3_personal: "neutral" } as const;

export function ResourceCard({ slug, resource, progress, saved, domainName }: { slug: string; resource: Resource; progress?: ResourceProgress; saved: boolean; domainName?: string }) {
  const router = useRouter();
  const [status, setStatus] = React.useState<ResourceProgressStatus>(progress?.status ?? "not_started");
  const [notes, setNotes] = React.useState(progress?.notes ?? "");
  const [editing, setEditing] = React.useState(false);
  const [pending, start] = React.useTransition();

  const save = (s: ResourceProgressStatus, n?: string) =>
    start(async () => {
      await resourceProgressAction(slug, resource.id, s, n);
      router.refresh();
    });

  return (
    <Card className="flex h-full flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={AUTHORITY_VARIANT[resource.authority]}>{AUTHORITY_LABEL[resource.authority]}</Badge>
            {domainName && <Badge variant="neutral">{domainName}</Badge>}
          </div>
          <h3 className="mt-2 text-sm font-semibold leading-snug">
            {resource.url ? (
              <a href={resource.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                {resource.title} <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </a>
            ) : (
              resource.title
            )}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">{resource.description}</p>
        </div>
        <SaveButton itemType="resource" itemId={resource.id} saved={saved} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-2xs text-muted-foreground">
        <div>
          <dt className="inline">Source: </dt>
          <dd className="inline text-foreground">{resource.source}</dd>
        </div>
        <div>
          <dt className="inline">Release: </dt>
          <dd className="inline text-foreground">{resource.releaseVersion ?? "n/a"}</dd>
        </div>
        <div>
          <dt className="inline">Published: </dt>
          <dd className="inline text-foreground">{formatDate(resource.publishedAt)}</dd>
        </div>
        <div>
          <dt className="inline">Last verified: </dt>
          <dd className="inline text-foreground">{resource.lastVerifiedAt ? formatDate(resource.lastVerifiedAt) : "Unverified"}</dd>
        </div>
      </dl>
      {resource.trackable && (
        <div className="mt-3 border-t border-border pt-3">
          <div className="flex items-center gap-2">
            <Select
              value={status}
              onChange={(e) => {
                const s = e.target.value as ResourceProgressStatus;
                setStatus(s);
                save(s);
              }}
              className="h-8 w-40 text-xs"
              aria-label="Progress"
              disabled={pending}
            >
              <option value="not_started">Not started</option>
              <option value="in_progress">In progress</option>
              <option value="complete">Complete</option>
            </Select>
            {status === "complete" && <CheckCircle2 className="h-4 w-4 text-success" />}
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setEditing((e) => !e)}>
              {editing ? "Close" : notes ? "Edit notes" : "Add notes"}
            </Button>
          </div>
          {editing && (
            <div className="mt-2 space-y-2">
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Your own notes about this module (no course content, please)." rows={3} />
              <Button size="sm" disabled={pending} onClick={() => save(status, notes)}>
                Save notes
              </Button>
            </div>
          )}
          {!editing && notes && <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">{notes}</p>}
        </div>
      )}
    </Card>
  );
}
