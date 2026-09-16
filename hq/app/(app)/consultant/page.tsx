import { Compass } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/ui/misc";

export const metadata = { title: "Consultant Mode" };

const INPUTS = ["Customer requirements", "Business problem", "Existing Salesforce environment", "Constraints", "Expected outcome"];
const OUTPUTS = ["Requirements analysis", "Recommended Salesforce capabilities", "Solution options", "Trade-offs", "Risks", "Implementation approach", "Questions to ask the customer", "Architecture considerations"];

export default function ConsultantPage() {
  return (
    <div className="hq-page space-y-8">
      <PageHeader eyebrow="Future phase" title="Consultant Mode" description="Solution design, discovery, architecture, requirements and scenario practice. Phase 1 reserves the space and the module boundary; the practice engine already teaches consultant perspective on every question." />
      <EmptyState icon={<Compass />} title="Consultant Mode is not yet active" description="When it lands, you will describe a customer situation and receive a structured, source-grounded solution analysis." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <p className="hq-eyebrow">You will provide</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">{INPUTS.map((i) => <li key={i}>{i}</li>)}</ul>
        </Card>
        <Card className="p-4">
          <p className="hq-eyebrow">HQ will produce</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">{OUTPUTS.map((i) => <li key={i}>{i}</li>)}</ul>
        </Card>
      </div>
    </div>
  );
}
