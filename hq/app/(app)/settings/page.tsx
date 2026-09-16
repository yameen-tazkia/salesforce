import { redirect } from "next/navigation";
import { ensureUserRecords, getCurrentUser } from "@/modules/auth";
import { getStore, isSupabaseConfigured } from "@/modules/data";
import { getAIService } from "@/modules/ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/misc";
import { SettingsForm } from "./SettingsForm";
import { CertificationStatusForm } from "./CertificationStatusForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await ensureUserRecords(user);
  const store = getStore();
  const certs = await store.list("certifications", { status: "active" });
  const userCerts = await store.list("user_certifications", { userId: user.id });
  const ai = getAIService();

  return (
    <div className="hq-page space-y-6">
      <PageHeader eyebrow="System" title="Settings" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card id="profile">
            <CardHeader>
              <CardTitle>Profile and study preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <SettingsForm settings={settings} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Certifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {certs.map((c) => (
                <CertificationStatusForm key={c.id} slug={c.slug} certificationId={c.id} name={c.shortName} status={userCerts.find((u) => u.certificationId === c.id)?.status ?? "in_progress"} />
              ))}
            </CardContent>
          </Card>
        </div>
        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Environment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Data</span>
                <Badge variant={isSupabaseConfigured() ? "success" : "neutral"}>{isSupabaseConfigured() ? "Supabase" : "Local file"}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Auth</span>
                <Badge variant={user.mode === "supabase" ? "success" : "neutral"}>{user.mode === "supabase" ? "Supabase Auth" : "Single user"}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">AI provider</span>
                <Badge variant={ai.isConfigured() ? "success" : "neutral"}>{ai.providerName()} · {ai.isConfigured() ? "configured" : "not configured"}</Badge>
              </div>
              <p className="pt-2 text-2xs text-muted-foreground">
                {isSupabaseConfigured() ? "Progress is stored in Postgres with row-level security." : "Progress is stored in hq/.data/hq-local.json. Configure Supabase in .env.local for multi-user, cloud persistence."}
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
