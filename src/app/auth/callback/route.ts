import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const candidate = request.nextUrl.searchParams.get("next") ?? "/dashboard";
  const next = candidate.startsWith("/") && !candidate.startsWith("//") ? candidate : "/dashboard";
  const supabase = await createSupabaseServerClient();
  if (code && supabase) await supabase.auth.exchangeCodeForSession(code);
  return NextResponse.redirect(new URL(next, request.url));
}
