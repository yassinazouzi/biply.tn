import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { getWorkspaceContext } from "@/lib/workspace";
import { queueEntryFields, toQueueEntry } from "@/lib/queue";

export default async function DashboardPage() {
  if (!hasSupabaseConfig()) return <Dashboard />;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fdashboard");
  if (!workspace.establishmentId) redirect("/signup?workspace=missing");
  const { data } = await workspace.supabase!.from("queue_entries").select(queueEntryFields).eq("establishment_id", workspace.establishmentId).order("created_at", { ascending: false }).limit(75);
  const entries = (data ?? []).map(toQueueEntry);
  return <Dashboard mode="live" establishmentId={workspace.establishmentId} establishmentName={workspace.establishmentName ?? undefined} initialEntries={entries} />;
}
