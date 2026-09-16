import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/modules/data";
import { HqMark } from "@/components/layout/HqMark";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string; sent?: string } }) {
  if (!isSupabaseConfigured()) redirect("/");
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <HqMark className="h-9 w-9" />
          <div>
            <p className="text-sm font-semibold">Salesforce Intelligence HQ</p>
            <p className="text-xs text-muted-foreground">Sign in to continue</p>
          </div>
        </div>
        <LoginForm next={searchParams.next ?? "/"} error={searchParams.error} sent={searchParams.sent === "1"} />
      </div>
    </div>
  );
}
