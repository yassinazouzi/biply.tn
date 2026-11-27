import { createHash, randomBytes, randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { catalogOrderSchema, createEntrySchema } from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Supabase n’est pas configuré." }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Connectez-vous pour créer une commande." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const catalogOrder = body && typeof body === "object" && "items" in body;
  const parsed = (catalogOrder ? catalogOrderSchema : createEntrySchema).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les champs de la commande." }, { status: 400 });

  const ticketKey = randomBytes(32).toString("base64url");
  const args = {
    p_establishment_id: parsed.data.establishmentId,
    p_ticket_key_hash: createHash("sha256").update(ticketKey).digest("hex"),
    p_customer_name: parsed.data.customerName,
  };
  const requestTicket = "items" in parsed.data
    ? supabase.rpc("create_catalog_ticket", { ...args, p_items: parsed.data.items })
    : supabase.rpc("create_queue_ticket", {
      ...args,
      p_ticket_code: `B-${randomInt(100, 1000)}`,
      p_order_summary: parsed.data.item,
      p_amount_tnd: parsed.data.amount,
    });
  const { data: rawData, error } = await requestTicket.maybeSingle();
  if (error) {
    const status = error.code === "23505" ? 409 : error.code === "42501" ? 403 : 400;
    if (catalogOrder && error.code === "22023") {
      return NextResponse.json({ error: "Vérifiez les articles, les quantités et les prix du catalogue." }, { status });
    }
    return NextResponse.json({ error: status === 409 ? "Réessayez, ce numéro vient d’être pris." : "La commande n’a pas pu être créée." }, { status });
  }
  const data = rawData as { queue_entry_id: string; ticket_code: string } | null;
  if (!data) return NextResponse.json({ error: "La commande n’a pas pu être créée." }, { status: 500 });
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const ticketUrl = `${origin}/ticket/${encodeURIComponent(data.ticket_code)}?key=${encodeURIComponent(ticketKey)}`;
  return NextResponse.json({ ticketUrl, ticketCode: data.ticket_code }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
