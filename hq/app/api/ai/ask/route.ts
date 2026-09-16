import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";
import { getAIService } from "@/modules/ai";
import { currentVersionFor } from "@/modules/services";

const Body = z.object({
  question: z.string().min(1).max(4000),
  certificationSlug: z.string().optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) })).max(16).optional(),
});

/** Ask HQ — server-side only. The provider key never reaches the client. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: { status: 401, message: "Authentication required." } }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: { status: 400, message: "Invalid request." } }, { status: 400 });

  const ai = getAIService();
  if (!ai.isConfigured()) {
    return NextResponse.json({ error: { status: 503, message: "Ask HQ is not configured. Set ANTHROPIC_API_KEY on the server." } }, { status: 503 });
  }

  const store = getStore();
  const certs = await store.list("certifications", { status: "active" }, { orderBy: "displayOrder" });
  const cert = certs.find((c) => c.slug === parsed.data.certificationSlug) ?? certs[0];
  const version = cert ? await currentVersionFor(store, cert.id) : null;
  const topics = version ? await store.list("topics", { examVersionId: version.id }) : [];
  const knowledge = await store.list("knowledge_items");
  const resources = cert ? await store.list("resources", { certificationId: cert.id }) : [];

  try {
    const result = await ai.ask(
      parsed.data.question,
      { certificationName: cert?.name ?? "Salesforce", examVersion: version?.versionName ?? "n/a", topics, knowledge, resources },
      parsed.data.history ?? [],
    );
    return NextResponse.json({ data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI request failed.";
    return NextResponse.json({ error: { status: 502, message } }, { status: 502 });
  }
}
