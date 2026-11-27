"use client";

import { useState } from "react";
import { Building2, MapPin, Plus, Save } from "lucide-react";
import { AppShell } from "@/components/brand";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { useLocale } from "@/lib/i18n";

type Establishment = { id: string; name: string; industry: string; timezone: string; is_active: boolean };
const industries = ["restaurant", "fast_food", "cafe", "car_wash", "garage", "other"] as const;
const industryNames: Record<string,string> = { restaurant:"Restaurant",fast_food:"Fast-food",cafe:"Café",car_wash:"Station de lavage",garage:"Garage",other:"Autre commerce" };

export function LocationManager({ organizationId, initial, demo = false }: { organizationId?: string; initial: Establishment[]; demo?: boolean }) {
  const { t } = useLocale();
  const [locations, setLocations] = useState(initial);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState<(typeof industries)[number]>("restaurant");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");
  async function save(entry: Establishment) {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    setBusyId(entry.id); setMessage("");
    const { error } = await client.from("establishments").update({ name: entry.name.trim(), industry: entry.industry, is_active: entry.is_active }).eq("id", entry.id);
    setBusyId(""); setMessage(error ? t("Modifications refusées. Vérifiez vos droits.") : t("Établissement mis à jour."));
  }
  async function addLocation() {
    const client = getSupabaseBrowserClient();
    if (!client || !organizationId || !name.trim()) return;
    setBusyId("new"); setMessage("");
    const { data, error } = await client.from("establishments").insert({ organization_id: organizationId, name: name.trim(), industry }).select("id,name,industry,timezone,is_active").single();
    setBusyId("");
    if (error) setMessage(t("Établissement non ajouté. Seuls les propriétaires et gestionnaires peuvent en créer un."));
    else { setLocations((current) => [...current, data]); setName(""); setMessage(t("Nouvel établissement ajouté.")); }
  }
  return <AppShell active="locations" demo={demo}><div className="page-heading"><div><h1>{t("Chaque adresse, son propre rythme.")}</h1><p>{t("Organisez plusieurs établissements depuis le même espace.")}</p></div><span className="tag"><Building2 size={13}/>{locations.length} {t(locations.length === 1 ? "établissement" : "établissements")}</span></div>{demo && <div className="demo-banner">{t("La démonstration montre une adresse. La création d’établissements demande un compte configuré.")}</div>}
    <div className="location-list">{locations.map((entry) => <section className="surface location-card" key={entry.id}><div className="location-heading"><span className="status-ping orange"><MapPin size={16}/></span><div><span className="eyebrow">{t(industryNames[entry.industry] ?? "Commerce")}</span><strong><bdi>{entry.name}</bdi></strong></div><span className={`pill ${entry.is_active ? "status-ready" : "status-cancelled"}`}>{t(entry.is_active ? "Actif" : "En pause")}</span></div><div className="location-fields"><label className="field">{t("Nom")}<input className="input" dir="auto" value={entry.name} disabled={demo} onChange={(event) => setLocations((current) => current.map((item) => item.id === entry.id ? { ...item, name:event.target.value } : item))}/></label><label className="field">{t("Type de commerce")}<select className="input" value={entry.industry} disabled={demo} onChange={(event) => setLocations((current) => current.map((item) => item.id === entry.id ? { ...item, industry:event.target.value } : item))}>{industries.map((value) => <option key={value} value={value}>{t(industryNames[value])}</option>)}</select></label><label className="location-active"><input type="checkbox" checked={entry.is_active} disabled={demo} onChange={(event) => setLocations((current) => current.map((item) => item.id === entry.id ? { ...item, is_active:event.target.checked } : item))}/> {t("Accepter les commandes")}</label><button className="btn btn-secondary" onClick={() => void save(entry)} disabled={demo || busyId === entry.id}><Save size={14}/>{busyId === entry.id ? t("Enregistrement…") : t("Enregistrer")}</button></div><p className="form-help">{t("Fuseau horaire")}: {entry.timezone} · {t("Chaque établissement garde sa propre file.")}</p></section>)}</div>
    <section className="surface surface-pad new-location"><div className="surface-title"><div><h2>{t("Ajouter une adresse")}</h2><p>{t("Elle apparaîtra dans votre espace partagé.")}</p></div><span className="status-ping orange"><Plus size={16}/></span></div><div className="location-add"><label className="field">{t("Nom")}<input className="input" dir="auto" value={name} disabled={demo} onChange={(event) => setName(event.target.value)} placeholder={t("Ex. Chez Yasmine · Lac")} maxLength={120}/></label><label className="field">{t("Type")}<select className="input" value={industry} disabled={demo} onChange={(event) => setIndustry(event.target.value as typeof industry)}>{industries.map((value) => <option key={value} value={value}>{t(industryNames[value])}</option>)}</select></label><button className="btn" disabled={demo || busyId === "new" || !name.trim()} onClick={() => void addLocation()}><Plus size={15}/> {t("Ajouter")}</button></div>{message && <p role="status" className={message.includes("refus") || message.includes("non") ? "auth-error" : "auth-notice"}>{message}</p>}</section>
  </AppShell>;
}
