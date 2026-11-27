import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getWorkspaceContext() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null, organizationId: null, establishmentId: null, establishmentName: null, memberRole: null };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, organizationId: null, establishmentId: null, establishmentName: null, memberRole: null };
  const { data: membership } = await supabase.from("organization_members").select("organization_id,role").eq("user_id", user.id).limit(1).maybeSingle();
  if (!membership) return { supabase, user, organizationId: null, establishmentId: null, establishmentName: null, memberRole: null };
  const { data: establishment } = await supabase.from("establishments").select("id,name").eq("organization_id", membership.organization_id).eq("is_active", true).order("created_at").limit(1).maybeSingle();
  return { supabase, user, organizationId: membership.organization_id as string, establishmentId: establishment?.id as string | null ?? null, establishmentName: establishment?.name as string | null ?? null, memberRole: membership.role as "owner" | "manager" | "staff" };
}
