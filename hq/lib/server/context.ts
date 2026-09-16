import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth";
import { loadCertificationContext, type CertificationContext } from "@/modules/services";

/** Per-request cached certification context so layout + page load it once. */
export const getCertificationContext = cache(async (slug: string): Promise<CertificationContext> => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) notFound();
  return ctx;
});
