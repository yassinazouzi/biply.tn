import { redirect } from "next/navigation";
import { TvScreen } from "@/components/tv-screen";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { getWorkspaceContext } from "@/lib/workspace";
import { toQueueEntry } from "@/lib/queue";

export default async function ScreenPage() {
  if (!hasSupabaseConfig()) return <TvScreen/>;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fscreen");
  if (!workspace.establishmentId) redirect("/signup?workspace=missing");
  const { data } = await workspace.supabase!.from("queue_entries").select("id,ticket_code,status,created_at,ready_at").eq("establishment_id", workspace.establishmentId).eq("status", "ready").order("ready_at", { ascending: false }).limit(30);
  return <TvScreen mode="live" establishmentId={workspace.establishmentId} establishmentName={workspace.establishmentName ?? undefined}
    initialEntries={(data ?? []).map((row) => toQueueEntry({ ...row, customer_name: "", order_summary: "", line_items: [], amount_tnd: 0 }))}/>;
}
