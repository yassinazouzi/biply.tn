import { redirect } from "next/navigation";
import { TeamManager } from "@/components/team-manager";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { getWorkspaceContext } from "@/lib/workspace";

export default async function TeamPage() {
  if (!hasSupabaseConfig()) return <TeamManager demo members={[{ id:"owner-demo",name:"Yasmine Ben Ali",role:"owner",joined:"Propriétaire · démo" },{ id:"staff-demo",name:"Sami Rahal",role:"staff",joined:"Équipe · exemple" }]}/>;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fsettings%2Fteam");
  if (!workspace.organizationId) redirect("/signup?workspace=missing");
  const { data: memberships } = await workspace.supabase!.from("organization_members").select("user_id,role,created_at").eq("organization_id", workspace.organizationId);
  const ids = (memberships ?? []).map((row) => row.user_id);
  const { data: profiles } = ids.length ? await workspace.supabase!.from("profiles").select("id,full_name").in("id", ids) : { data: [] };
  const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name]));
  const members = (memberships ?? []).map((row) => ({ id: row.user_id, name: names.get(row.user_id) || "Membre Biply", role: row.role, joined: row.created_at }));
  return <TeamManager organizationId={workspace.organizationId} members={members}/>;
}
