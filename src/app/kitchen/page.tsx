import { redirect } from "next/navigation";
import { KitchenBoard } from "@/components/kitchen";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { getWorkspaceContext } from "@/lib/workspace";
import { queueEntryFields, toQueueEntry } from "@/lib/queue";

export default async function KitchenPage() {
  if (!hasSupabaseConfig()) return <KitchenBoard/>;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fkitchen");
  if (!workspace.establishmentId) redirect("/signup?workspace=missing");
  const { data } = await workspace.supabase!.from("queue_entries").select(queueEntryFields).in("status", ["waiting", "preparing", "ready"]).eq("establishment_id", workspace.establishmentId).order("created_at");
  return <KitchenBoard mode="live" establishmentId={workspace.establishmentId} establishmentName={workspace.establishmentName ?? undefined} initialEntries={(data ?? []).map(toQueueEntry)}/>;
}
