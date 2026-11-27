import { redirect } from "next/navigation";
import { LocationManager } from "@/components/location-manager";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { getWorkspaceContext } from "@/lib/workspace";

export default async function LocationsPage() {
  if (!hasSupabaseConfig()) return <LocationManager demo initial={[{ id:"demo-location", name:"Chez Yasmine · Tunis", industry:"restaurant", timezone:"Africa/Tunis", is_active:true }]}/>;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fsettings%2Flocations");
  if (!workspace.organizationId) redirect("/signup?workspace=missing");
  const { data } = await workspace.supabase!.from("establishments").select("id,name,industry,timezone,is_active").eq("organization_id", workspace.organizationId).order("created_at");
  return <LocationManager organizationId={workspace.organizationId} initial={data ?? []}/>;
}
