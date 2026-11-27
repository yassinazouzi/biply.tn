import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { statusUpdateSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Supabase n’est pas configuré." }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Connectez-vous pour modifier une commande." }, { status: 401 });
  const parsed = statusUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Statut inconnu." }, { status: 400 });
  const { id } = await params;
  const { data, error } = await supabase.from("queue_entries").update({ status: parsed.data.status }).eq("id", id).select("id").maybeSingle();
  if (error || !data) return NextResponse.json({ error: "Commande introuvable ou accès refusé." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
