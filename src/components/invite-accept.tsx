"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MailCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { LocaleSwitcher, useLocale } from "@/lib/i18n";

async function hashToken(token: string) {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function InviteAccept({ token }: { token: string }) {
  const { t } = useLocale();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const supabase = getSupabaseBrowserClient();
  async function accept() {
    if (!supabase) { setMessage("La connexion à Biply est indisponible."); return; }
    setBusy(true); setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push(`/signup?invite_hash=${await hashToken(token)}`); return; }
    const { data, error } = await supabase.rpc("accept_team_invite", { p_invite_token: token });
    if (error || !data) setMessage("Invitation invalide, expirée ou adressée à une autre adresse e-mail.");
    else { setMessage("Bienvenue dans l’équipe. Votre accès est activé."); window.setTimeout(() => router.push("/dashboard"), 900); }
    setBusy(false);
  }
  return <main className="customer-page">
    <section className="surface invite-card">
      <div className="customer-header"><Brand /><LocaleSwitcher /></div>
      <span className="status-ping orange"><MailCheck size={19} aria-hidden="true" /></span>
      <h1 className="display">{t("On garde une place pour vous.")}</h1>
      <p>{t("Cette invitation ouvre l’accès à l’espace d’un établissement sur Biply.")}</p>
      {message && <p role="status" className={message.startsWith("Bienvenue") ? "auth-notice" : "auth-error"}>{t(message)}</p>}
      <button className="btn journey-action" onClick={() => void accept()} disabled={busy}>
        {t(busy ? "Vérification…" : "Accepter l’invitation")} <ArrowRight size={15} aria-hidden="true" />
      </button>
      <Link href="/login?next=%2Fdashboard">{t("Déjà un compte ? Connectez-vous")}</Link>
    </section>
  </main>;
}
