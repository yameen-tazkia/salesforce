import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseServerClient } from "@/modules/data";

export async function GET(req: NextRequest) {
  if (isSupabaseConfigured()) await supabaseServerClient().auth.signOut();
  return NextResponse.redirect(new URL("/login", req.url));
}
