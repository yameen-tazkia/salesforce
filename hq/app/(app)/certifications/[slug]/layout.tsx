import { getCertificationContext } from "@/lib/server/context";
import { CertHeader } from "@/components/certification/CertHeader";

export const dynamic = "force-dynamic";

export default async function CertificationLayout({ params, children }: { params: { slug: string }; children: React.ReactNode }) {
  const ctx = await getCertificationContext(params.slug);
  return (
    <div>
      <CertHeader ctx={ctx} />
      <div className="hq-page">{children}</div>
    </div>
  );
}
