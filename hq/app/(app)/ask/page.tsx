import { getAIService } from "@/modules/ai";
import { listCertifications } from "@/modules/services";
import { AskHq } from "@/components/knowledge/AskHq";
import { PageHeader } from "@/components/ui/misc";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ask HQ" };

export default async function AskPage() {
  const ai = getAIService();
  const certs = await listCertifications();
  const primary = certs.find((c) => c.status === "active");
  return (
    <div className="hq-page">
      <PageHeader eyebrow={`AI tutor · provider: ${ai.providerName()}`} title="Ask HQ" description="Grounded in the blueprint, knowledge items and resources. Answers cite sources, release and verification status, and say when something cannot be verified." />
      <AskHq configured={ai.isConfigured()} certificationSlug={primary?.slug} />
    </div>
  );
}
