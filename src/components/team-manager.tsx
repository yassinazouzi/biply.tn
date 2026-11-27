"use client";

import { useState, type FormEvent } from "react";
import { Clipboard, MailPlus, ShieldCheck, UserRound } from "lucide-react";
import { AppShell } from "@/components/brand";
import { LocalDate, useLocale } from "@/lib/i18n";

type Teammate = { id: string; name: string; role: string; joined: string };

export function TeamManager({ organizationId, members, demo = false }: { organizationId?: string; members: Teammate[]; demo?: boolean }) {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"staff" | "manager">("staff");
  const [inviteUrl, setInviteUrl] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage(""); setBusy(true);
    try {
      const response = await fetch("/api/invites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ organizationId, email, role }) });
      const data = await response.json() as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? t("Impossible de créer l’invitation."));
      setInviteUrl(data.url); setEmail("");
    } catch (error) { setMessage(error instanceof Error ? error.message : t("Réessayez.")); }
    finally { setBusy(false); }
  }
  return <AppShell active="team" demo={demo}><div className="page-heading"><div><h1>{t("Les bonnes personnes, au bon endroit.")}</h1><p>{t("Invitez l’équipe qui fait tourner le service.")}</p></div><span className="tag"><UserRound size={13}/>{members.length} {t(members.length === 1 ? "membre" : "membres")}</span></div>
    {demo && <div className="demo-banner">{t("Gestion des invitations disponible une fois Supabase configuré.")}</div>}
    <div className="dashboard-grid"><section className="surface surface-pad"><div className="surface-title"><div><h2>{t("Membres de l’espace")}</h2><p>{t("Les rôles suivent les règles d’accès de votre établissement.")}</p></div></div>{members.map((member) => <div className="member-row" key={member.id}><span className="avatar">{member.name.split(" ").map((part) => part[0]).slice(0,2).join("").toUpperCase()}</span><div className="member-info"><strong><bdi>{member.name === "Membre Biply" ? t(member.name) : member.name}</bdi></strong><span>{demo ? t(member.joined) : <LocalDate value={member.joined} />}</span></div><span className="pill">{t(member.role === "owner" ? "Propriétaire" : member.role === "manager" ? "Gestionnaire" : "Équipe")}</span></div>)}{members.length === 0 && <p className="empty-state">{t("Votre équipe apparaîtra ici après son inscription.")}</p>}</section>
      <section className="surface surface-pad"><div className="surface-title"><div><h2>{t("Inviter un membre")}</h2><p>{t("Un lien à partager avec la personne invitée.")}</p></div><span className="status-ping orange"><MailPlus size={15}/></span></div><form className="create-form" onSubmit={invite}><label className="field">{t("Adresse e-mail")}<input className="input" type="email" autoComplete="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="collegue@exemple.tn" disabled={demo}/></label><label className="field">{t("Rôle")}<select className="input" value={role} onChange={(event) => setRole(event.target.value as "staff" | "manager")} disabled={demo}><option value="staff">{t("Équipe · service quotidien")}</option><option value="manager">{t("Gestionnaire · établissement et équipe")}</option></select></label>{message && <p role="alert" className="auth-error">{t(message)}</p>}<button className="btn" type="submit" disabled={busy || demo}>{busy ? t("Création…") : t("Créer un lien")}<MailPlus size={15}/></button></form>{inviteUrl && <div className="invite-result"><p><ShieldCheck size={15}/> {t("Lien actif pendant 7 jours")}</p><a href={inviteUrl}>{inviteUrl}</a><button className="btn btn-secondary" onClick={() => void navigator.clipboard.writeText(inviteUrl)}><Clipboard size={14}/> {t("Copier l’invitation")}</button></div>}<p className="form-help" style={{marginTop:13}}>{t("Biply ne transmet pas encore les e-mails d’invitation: copiez ce lien et envoyez-le à la personne, qui devra s’inscrire avec cette adresse.")}</p></section></div>
  </AppShell>;
}
