import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const inviteSchema = z.object({
  organizationId: z.string().uuid(),
  email: z.string().trim().email().max(254),
  role: z.enum(["manager", "staff"]).default("staff"),
});

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Supabase n’est pas configuré." }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Connectez-vous pour inviter un membre." }, { status: 401 });
  const parsed = inviteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Adresse e-mail ou rôle invalide." }, { status: 400 });
  const inviteToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(inviteToken).digest("hex");
  const { error } = await supabase.from("team_invites").insert({
    organization_id: parsed.data.organizationId,
    email: parsed.data.email.toLowerCase(),
    role: parsed.data.role,
    invite_token_hash: tokenHash,
    created_by: user.id,
  });
  if (error) return NextResponse.json({ error: "Invitation refusée. Vérifiez votre rôle dans cet espace." }, { status: error.code === "42501" ? 403 : 400 });
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  return NextResponse.json({ url: `${origin}/invite/${inviteToken}`, expiresInDays: 7 }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
