import { redirect } from "next/navigation";
import { AppShell } from "@/components/brand";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { DEMO_QUEUE, type QueueStatus } from "@/lib/queue";
import { getWorkspaceContext } from "@/lib/workspace";
import { Activity, Clock4, CheckCheck, ShoppingBag } from "lucide-react";
import { LocalDate, Translated } from "@/lib/i18n";

function isoDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export default async function AnalyticsPage() {
  if (!hasSupabaseConfig()) return <AnalyticsView rows={DEMO_QUEUE.map((row) => ({ status:row.status, created_at:"2026-11-27T10:00:00.000Z", ready_at:row.status === "ready" ? "2026-11-27T10:06:00.000Z" : null }))} demo/>;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fanalytics");
  if (!workspace.establishmentId) redirect("/signup?workspace=missing");
  const start = isoDaysAgo(7);
  const { data } = await workspace.supabase!.from("queue_entries").select("status,created_at,ready_at").eq("establishment_id", workspace.establishmentId).gte("created_at", start);
  return <AnalyticsView rows={data ?? []}/>;
}

function AnalyticsView({ rows, demo = false }: { rows: Array<{status:QueueStatus;created_at:string;ready_at:string|null}>; demo?: boolean }) {
  const completed = rows.filter((row) => ["ready","picked_up"].includes(row.status));
  const durations = rows.filter((row) => row.ready_at).map((row) => Math.max(0, new Date(row.ready_at!).getTime()-new Date(row.created_at).getTime())/60_000);
  const avg = durations.length ? durations.reduce((sum, value) => sum+value,0)/durations.length : 0;
  const byDay = Array.from({length:7},(_,index)=>{
    const day = new Date(); day.setDate(day.getDate()-(6-index));
    const key = day.toLocaleDateString("en-CA",{timeZone:"Africa/Tunis"});
    return { key, date:day.toISOString(), count:rows.filter((row)=>new Date(row.created_at).toLocaleDateString("en-CA",{timeZone:"Africa/Tunis"})===key).length };
  });
  const max = Math.max(1,...byDay.map((day)=>day.count));
  return <AppShell active="analytics" demo={demo}><div className="page-heading"><div><h1><Translated text="Le rythme de la semaine."/></h1><p><Translated text="Un aperçu des sept derniers jours dans cet établissement."/></p></div><span className="tag"><Activity size={13}/> <Translated text="7 jours glissants"/></span></div>{demo && <div className="demo-banner"><Translated text="Chiffres issus des trois tickets de démonstration. Ils ne représentent pas une activité réelle."/></div>}<div className="metric-row"><div className="metric"><span><Translated text="Tickets créés"/></span><strong>{rows.length}</strong></div><div className="metric"><span><Translated text="Prêtes ou récupérées"/></span><strong>{rows.length ? Math.round(completed.length/rows.length*100) : 0}<small style={{fontSize:12}}>%</small></strong></div><div className="metric"><span><Translated text="Délai prêt moyen"/></span><strong>{avg.toFixed(0)} <small style={{fontSize:12}}><Translated text="min"/></small></strong></div></div><section className="surface surface-pad"><div className="surface-title"><div><h2><Translated text="Commandes par jour"/></h2><p><Translated text="Nombre de tickets créés · heure de Tunis"/></p></div><ShoppingBag size={17} color="var(--orange-dark)"/></div><div className="bar-chart">{byDay.map((day)=><div className="bar-col" key={day.key}><span>{day.count}</span><div className="bar-track"><div className="bar-fill" style={{height:`${Math.max(day.count?8:2,day.count/max*100)}%`}}/></div><span className="muted"><LocalDate value={day.date} short /></span></div>)}</div></section><section className="surface surface-pad" style={{marginTop:16}}><div className="surface-title"><div><h2><Translated text="Temps de préparation"/></h2><p><Translated text="De la création au statut « prête »."/></p></div><Clock4 size={17} color="var(--orange-dark)"/></div>{durations.length ? <div className="analytics-summary"><span><CheckCheck size={15}/> {durations.length} <Translated text={durations.length===1?"commande":"commandes"}/> <Translated text={durations.length===1?"suivie":"suivies"}/></span><strong>{avg.toFixed(1)} <Translated text="min"/></strong></div> : <p className="empty-state"><Translated text="Les délais apparaîtront quand des commandes passeront au statut « prête »."/></p>}</section></AppShell>;
}
