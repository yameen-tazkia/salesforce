import { Radar } from "lucide-react";
import { getStore } from "@/modules/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader, SectionHeader } from "@/components/ui/misc";

export const dynamic = "force-dynamic";
export const metadata = { title: "Salesforce Radar" };

const WATCH = ["Salesforce releases", "Agentforce", "Service Cloud", "Flow", "Data Cloud", "Experience Cloud", "Knowledge", "Analytics", "Security", "Integrations"];
const FIELDS = ["What changed?", "Why it matters", "Who is affected", "Exam relevance", "Consultant relevance", "Business relevance", "Action required", "Source", "Release", "Last verified"];

export default async function RadarPage() {
  const updates = await getStore().list("release_updates");
  return (
    <div className="hq-page space-y-8">
      <PageHeader eyebrow="Foundation" title="Salesforce Radar" description="Release intelligence: raw updates turned into what changed, why it matters and what to do. Ingestion from official feeds arrives in a later phase." />
      {updates.length === 0 ? (
        <EmptyState icon={<Radar />} title="Latest Salesforce updates will appear here" description="No release updates have been ingested. The data model, source metadata and AI release-analysis capability are ready for when official feeds are connected." />
      ) : (
        <div className="space-y-3">
          {updates.map((u) => (
            <Card key={u.id} className="p-4">
              <p className="text-sm font-semibold">{u.title}</p>
              <p className="text-xs text-muted-foreground">{u.product} · {u.release}</p>
            </Card>
          ))}
        </div>
      )}
      <section className="grid gap-4 md:grid-cols-2">
        <div>
          <SectionHeader title="Will monitor" />
          <div className="flex flex-wrap gap-1.5">
            {WATCH.map((w) => (
              <Badge key={w} variant="neutral" className="normal-case tracking-normal">{w}</Badge>
            ))}
          </div>
        </div>
        <div>
          <SectionHeader title="Every update becomes" />
          <ul className="grid grid-cols-2 gap-1 text-sm text-muted-foreground">
            {FIELDS.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
