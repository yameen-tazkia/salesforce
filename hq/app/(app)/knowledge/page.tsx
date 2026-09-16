import { redirect } from "next/navigation";
import { BookOpen, ExternalLink } from "lucide-react";
import { getCurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Callout, PageHeader, SectionHeader } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Knowledge Hub" };

const TIERS = [
  { tier: "Tier 1 — Official Salesforce", items: ["Salesforce Help", "Trailhead", "Salesforce Architects", "Salesforce Release Notes", "Official product documentation", "Official Salesforce blogs"], variant: "success" as const },
  { tier: "Tier 2 — Trusted third-party", items: ["Vetted courses and communities (for example your Focus on Force course)"], variant: "info" as const },
  { tier: "Tier 3 — Personal", items: ["Your notes, exam clues and consultant insights"], variant: "neutral" as const },
];

const RELEVANCE = { high: "danger", medium: "warning", low: "neutral", none: "neutral" } as const;

export default async function KnowledgePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const items = await store.list("knowledge_items");
  const notes = await store.list("notes", { userId: user.id }, { orderBy: "updatedAt", direction: "desc", limit: 5 });

  return (
    <div className="hq-page space-y-8">
      <PageHeader eyebrow="Foundation" title="Knowledge Hub" description="The central Salesforce knowledge system. Phase 1 establishes the source-grounded model: every item knows its source, product, release, authority, relevance and when it was last verified." />

      <Callout tone="info" title="Source-grounded by design">
        HQ does not build “AI that knows Salesforce”. It builds a system where every answer can be traced to a source, a release and a verification date. Ingestion of Salesforce Help, Trailhead, Architects and Release Notes arrives in a later phase; the schema and the AI grounding already expect it.
      </Callout>

      <section>
        <SectionHeader title="Source hierarchy" />
        <div className="grid gap-3 md:grid-cols-3">
          {TIERS.map((t) => (
            <Card key={t.tier} className="p-4">
              <Badge variant={t.variant}>{t.tier}</Badge>
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {t.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="Knowledge items" description="Pointers to official product areas with full metadata. Article bodies are not stored." />
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((k) => (
            <Card key={k.id}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" /> {k.title}
                  </span>
                  {k.sourceUrl && (
                    <a href={k.sourceUrl} target="_blank" rel="noreferrer" aria-label="Open source">
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </a>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{k.summary}</p>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-2xs text-muted-foreground sm:grid-cols-3">
                  <div><dt className="inline">Product: </dt><dd className="inline text-foreground">{k.product}</dd></div>
                  <div><dt className="inline">Source: </dt><dd className="inline text-foreground">{k.sourceType.replace(/_/g, " ")}</dd></div>
                  <div><dt className="inline">Authority: </dt><dd className="inline text-foreground">{k.authority === "tier1_official" ? "Official" : k.authority === "tier2_trusted" ? "Trusted" : "Personal"}</dd></div>
                  <div><dt className="inline">Release: </dt><dd className="inline text-foreground">{k.releaseVersion ?? "n/a"}</dd></div>
                  <div><dt className="inline">Published: </dt><dd className="inline text-foreground">{formatDate(k.publishedAt)}</dd></div>
                  <div><dt className="inline">Last verified: </dt><dd className="inline text-foreground">{k.lastVerifiedAt ? formatDate(k.lastVerifiedAt) : "Unverified"}</dd></div>
                </dl>
                <div className="mt-3 flex gap-1.5">
                  <Badge variant={RELEVANCE[k.examRelevance]}>exam {k.examRelevance}</Badge>
                  <Badge variant={RELEVANCE[k.consultantRelevance]}>consultant {k.consultantRelevance}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <Card className="p-4">
          <p className="hq-eyebrow">Personal knowledge</p>
          <p className="mt-1 text-sm text-muted-foreground">{notes.length ? `${notes.length} recent notes feed Tier 3.` : "Notes you write become Tier 3 knowledge."}</p>
        </Card>
        <Card className="p-4">
          <p className="hq-eyebrow">AI search</p>
          <p className="mt-1 text-sm text-muted-foreground">Semantic search across knowledge, notes, questions and release updates is planned. Global search (⌘K) already covers navigation, domains and topics.</p>
        </Card>
      </section>
    </div>
  );
}
