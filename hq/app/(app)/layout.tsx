import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import type { SearchEntry } from "@/components/layout/CommandPalette";
import { ensureUserRecords, getCurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await ensureUserRecords(user);
  const store = getStore();
  const certs = await store.list("certifications", undefined, { orderBy: "displayOrder" });
  const active = certs.filter((c) => c.status === "active");

  const entries: SearchEntry[] = [
    { id: "nav-home", group: "Navigate", label: "Home", href: "/" },
    { id: "nav-certs", group: "Navigate", label: "Certification HQ", href: "/certifications" },
    { id: "nav-knowledge", group: "Navigate", label: "Knowledge Hub", href: "/knowledge" },
    { id: "nav-ask", group: "Navigate", label: "Ask HQ", href: "/ask" },
    { id: "nav-radar", group: "Navigate", label: "Salesforce Radar", href: "/radar" },
    { id: "nav-consultant", group: "Navigate", label: "Consultant Mode", href: "/consultant" },
    { id: "nav-notes", group: "Navigate", label: "Notes", href: "/notes" },
    { id: "nav-saved", group: "Navigate", label: "Saved", href: "/saved" },
    { id: "nav-settings", group: "Navigate", label: "Settings", href: "/settings" },
  ];
  for (const c of active) {
    const base = `/certifications/${c.slug}`;
    entries.push({ id: `cert-${c.id}`, group: "Certifications", label: c.shortName, hint: "Overview", href: base, keywords: [c.name] });
    entries.push(
      { id: `act-study-${c.id}`, group: "Actions", label: "Start a study session", hint: c.shortName, href: `${base}/study` },
      { id: `act-practice-${c.id}`, group: "Actions", label: "Practise adaptive questions", hint: c.shortName, href: `${base}/practice` },
      { id: `act-mock-${c.id}`, group: "Actions", label: "Take a mock exam", hint: c.shortName, href: `${base}/mock-exams` },
      { id: `act-weak-${c.id}`, group: "Actions", label: "Show my weak areas", hint: c.shortName, href: `${base}/weak-areas` },
    );
    const versions = await store.list("exam_versions", { certificationId: c.id });
    const version = versions.find((v) => v.status === "current") ?? versions[0];
    if (!version) continue;
    const domains = await store.list("exam_domains", { examVersionId: version.id }, { orderBy: "displayOrder" });
    const topics = await store.list("topics", { examVersionId: version.id });
    for (const d of domains) entries.push({ id: `dom-${d.id}`, group: "Domains", label: d.name, hint: `${d.weight}% · ${c.shortName}`, href: `${base}/domains/${d.id}` });
    for (const t of topics) {
      const d = domains.find((x) => x.id === t.examDomainId);
      entries.push({ id: `top-${t.id}`, group: "Topics", label: t.name, hint: d?.name, href: `${base}/topics/${t.id}`, keywords: t.keywords });
    }
  }

  return (
    <AppShell
      user={{ name: settings.displayName, email: user.email, mode: user.mode }}
      certifications={certs.map((c) => ({ slug: c.slug, shortName: c.shortName, status: c.status }))}
      searchEntries={entries}
      notifications={[]}
      theme={settings.theme}
    >
      {children}
    </AppShell>
  );
}
