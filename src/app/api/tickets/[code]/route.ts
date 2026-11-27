import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { z } from "zod";

const secretSchema = z.string().min(32).max(128).regex(/^[A-Za-z0-9_-]+$/);

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Ticket inconnu." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  const { code } = await params;
  const key = new URL(request.url).searchParams.get("key");
  if (!key || !secretSchema.safeParse(key).success) return NextResponse.json({ error: "Ticket inconnu." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  const { data, error } = await supabase.rpc("get_public_ticket_status", { p_ticket_code: code, p_ticket_key: key }).maybeSingle();
  if (error) return NextResponse.json({ error: "Statut temporairement indisponible." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  if (!data) return NextResponse.json({ error: "Ticket inconnu." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
