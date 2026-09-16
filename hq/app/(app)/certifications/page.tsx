import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/modules/auth";
import { loadHome } from "@/modules/services";
import { CertificationCard } from "@/components/certification/CertificationCard";
import { PageHeader } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Certification HQ" };

export default async function CertificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const home = await loadHome(user);
  return (
    <div className="hq-page">
      <PageHeader eyebrow="Certification HQ" title="Your Salesforce certification command centre." description="Adaptive preparation for each credential: readiness, blueprint mastery, targeted practice and what to do next." />
      <div className="grid gap-4 md:grid-cols-2">
        {home.certifications.map((row) => (
          <div key={row.cert.id} className={row.cert.status === "active" ? "md:col-span-2" : ""}>
            <CertificationCard cert={row.cert} userCert={row.userCert} ctx={row.context} />
          </div>
        ))}
        <Card className="flex min-h-[140px] flex-col items-center justify-center border-dashed p-5 text-center">
          <Plus className="h-5 w-5 text-muted-foreground" />
          <p className="mt-2 text-sm font-semibold">Add certification</p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">New credentials are added as data: a certification, an exam version, domains, objectives and topics in the content seed or database.</p>
        </Card>
      </div>
    </div>
  );
}
