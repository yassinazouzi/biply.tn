import { redirect } from "next/navigation";
import { Building2, ShieldCheck, Store } from "lucide-react";
import { AppShell } from "@/components/brand";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LocalAmount, LocalDate, Translated } from "@/lib/i18n";

const plans: Record<string, string> = { demo: "Démo", essential: "Essentiel", team: "Équipe", network: "Réseau" };
const statuses: Record<string, string> = {
  trialing: "Période de découverte", active: "Actif", past_due: "Paiement à vérifier", cancelled: "Résilié", incomplete: "À finaliser",
};

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/dashboard");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=%2Fadmin");
  const { data: isAdmin } = await supabase.rpc("is_platform_admin");
  if (!isAdmin) redirect("/dashboard");
  const { data: organizations } = await supabase.from("organizations").select("id,name,slug,created_at,subscriptions(plan_code,status,amount)").order("created_at", { ascending:false }).limit(100);
  const { count: establishmentCount } = await supabase.from("establishments").select("id", { count:"exact", head:true });
  const { count: memberCount } = await supabase.from("organization_members").select("user_id", { count:"exact", head:true });
  return (
    <AppShell active="admin" showAdmin>
      <div className="page-heading">
        <div><h1><Translated text="Les établissements sur Biply." /></h1>
          <p><Translated text="Vue d’ensemble SaaS réservée à l’administration de la plateforme." /></p></div>
        <span className="tag"><ShieldCheck size={15} aria-hidden="true" /> <Translated text="Administration" /></span>
      </div>
      <div className="metric-row">
        <div className="metric"><span><Translated text="Espaces" /></span><strong>{organizations?.length ?? 0}</strong></div>
        <div className="metric"><span><Translated text="Établissements" /></span><strong>{establishmentCount ?? 0}</strong></div>
        <div className="metric"><span><Translated text="Collaborateurs" /></span><strong>{memberCount ?? 0}</strong></div>
      </div>
      <section className="surface surface-pad">
        <div className="surface-title">
          <div><h2><Translated text="Espaces récents" /></h2>
            <p><Translated text="Seules les données de compte et d’abonnement sont listées ici." /></p></div>
          <Building2 size={17} aria-hidden="true" />
        </div>
        {(organizations ?? []).map((org) => {
          const subscription = Array.isArray(org.subscriptions) ? org.subscriptions[0] : org.subscriptions;
          return <div className="admin-row" key={org.id}>
            <div className="avatar"><Store size={15} aria-hidden="true" /></div>
            <div className="member-info">
              <strong><bdi>{org.name}</bdi></strong>
              <span><bdi>{org.slug}</bdi> · <LocalDate value={org.created_at} /></span>
            </div>
            {subscription && <span className="pill"><Translated text={plans[subscription.plan_code] ?? "Sans formule"} /></span>}
            <span className={`pill ${subscription?.status === "active" ? "status-ready" : "status-waiting"}`}>
              <Translated text={subscription ? (statuses[subscription.status] ?? "Sans formule") : "Sans formule"} />
            </span>
            <strong className="admin-amount"><LocalAmount amount={Number(subscription?.amount ?? 0)} /></strong>
          </div>;
        })}
        {!organizations?.length && <p className="empty-state"><Translated text="Aucun espace créé pour le moment." /></p>}
      </section>
    </AppShell>
  );
}
