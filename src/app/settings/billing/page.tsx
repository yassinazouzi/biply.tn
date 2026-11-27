import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/brand";
import { BadgeCheck, CreditCard, ReceiptText } from "lucide-react";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { getWorkspaceContext } from "@/lib/workspace";
import { LocalAmount, Translated } from "@/lib/i18n";

const plans = [{name:"Essentiel",price:"29",features:"Un établissement · file et QR codes"},{name:"Équipe",price:"59",features:"Plusieurs postes · cuisine et écran TV"},{name:"Réseau",price:"Sur mesure",features:"Plusieurs établissements · gestion partagée"}];

export default async function BillingPage() {
  if (!hasSupabaseConfig()) return <BillingView plan="Démonstration" status="trialing" amount={0} demo/>;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fsettings%2Fbilling");
  if (!workspace.organizationId) redirect("/signup?workspace=missing");
  const { data } = await workspace.supabase!.from("subscriptions").select("plan_code,status,amount,currency,period_ends_at").eq("organization_id", workspace.organizationId).maybeSingle();
  return <BillingView plan={data?.plan_code ?? "demo"} status={data?.status ?? "trialing"} amount={Number(data?.amount ?? 0)} demo={!data}/>;
}

function BillingView({ plan, status, amount, demo=false }: { plan:string;status:string;amount:number;demo?:boolean }) {
  const planName:Record<string,string>={demo:"Démo",essential:"Essentiel",team:"Équipe",network:"Réseau"};
  const statusName:Record<string,string>={trialing:"Période de découverte",active:"Actif",past_due:"Paiement à vérifier",cancelled:"Résilié",incomplete:"À finaliser"};
  return <AppShell active="billing" demo={demo}><div className="page-heading"><div><h1><Translated text="Votre formule, sans surprise."/></h1><p><Translated text="Vos abonnements et tarifs Biply en dinars tunisiens."/></p></div><span className="tag"><ReceiptText size={13}/> <Translated text="Abonnement"/></span></div>{demo && <div className="demo-banner"><Translated text="Aucun abonnement réel n’est actif. Les montants ci-dessous sont des exemples, non contractuels."/></div>}<section className="surface current-plan"><div><p className="eyebrow"><Translated text="Formule actuelle"/></p><h2><Translated text={planName[plan] ?? "Démo"}/></h2><p><Translated text={statusName[status] ?? status}/></p></div><div className="current-amount"><strong><LocalAmount amount={amount} /></strong><span><Translated text="par mois · montant enregistré"/></span></div><span className="status-ping"><BadgeCheck size={18}/></span></section><div className="section-head billing-head"><div><h2 className="display"><Translated text="Grandissez quand le service le demande."/></h2><p className="muted"><Translated text="Choisissez une formule quand la facturation sera activée."/></p></div></div><section className="billing-plans">{plans.map((item)=><article className="billing-plan" key={item.name}><h3><Translated text={item.name}/></h3><p><Translated text={item.features}/></p><strong>{item.price === "Sur mesure" ? <Translated text="Sur mesure" /> : <>{item.price} <small><Translated text="TND / mois" /></small></>}</strong><button className="btn btn-secondary" disabled aria-disabled="true"><CreditCard size={14}/> <Translated text="Bientôt disponible"/></button></article>)}</section><p className="form-help" style={{marginTop:18}}><Translated text="Aucun paiement n’est collecté dans le MVP. Aucune offre commerciale n’est encore disponible à la souscription."/></p><Link className="text-link" href="/#tarifs"><Translated text="Voir les formules de démonstration"/></Link></AppShell>;
}
