import { getCertificationContext } from "@/lib/server/context";
import { PageHeader, SectionHeader, Callout } from "@/components/ui/misc";
import { ResourceCard } from "@/components/knowledge/ResourceCard";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Resources" };

export default async function ResourcesPage({ params }: { params: { slug: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const savedIds = new Set(ctx.savedItems.map((s) => `${s.itemType}:${s.itemId}`));
  const official = ctx.resources.filter((r) => !r.trackable);
  const courses = ctx.resources.filter((r) => r.trackable);
  const courseNames = [...new Set(courses.map((c) => c.courseName ?? "Course"))];
  const domainName = (id: string | null) => ctx.domains.find((d) => d.id === id)?.name;

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Source-grounded" title="Resources" description="Every resource carries its source, authority tier, release and last-verified date. Tier 1 official Salesforce sources take precedence." />

      <section>
        <SectionHeader title="Official and trusted sources" />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {official.map((r) => (
            <ResourceCard key={r.id} slug={ctx.cert.slug} resource={r} progress={ctx.resourceProgress.find((p) => p.resourceId === r.id)} saved={savedIds.has(`resource:${r.id}`)} domainName={domainName(r.domainId)} />
          ))}
        </div>
      </section>

      {courseNames.map((name) => {
        const rows = courses.filter((c) => (c.courseName ?? "Course") === name);
        const complete = rows.filter((c) => ctx.resourceProgress.find((p) => p.resourceId === c.id)?.status === "complete").length;
        return (
          <section key={name}>
            <SectionHeader title={name} description="Your external course. Track progress and personal notes here; the course content stays in the course." />
            <Card className="mb-3 p-4">
              <div className="flex items-center justify-between text-sm">
                <span>Course progress</span>
                <span className="hq-numeral font-semibold">
                  {complete}/{rows.length} modules complete
                </span>
              </div>
              <Progress value={rows.length ? (complete / rows.length) * 100 : 0} className="mt-2" tone="primary" />
            </Card>
            <Callout tone="neutral" className="mb-3">
              Focus on Force content is copyrighted. Record your progress and your own notes; do not paste course material or questions into HQ.
            </Callout>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {rows.map((r) => (
                <ResourceCard key={r.id} slug={ctx.cert.slug} resource={r} progress={ctx.resourceProgress.find((p) => p.resourceId === r.id)} saved={savedIds.has(`resource:${r.id}`)} domainName={domainName(r.domainId)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
