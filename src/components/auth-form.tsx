"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Brand } from "@/components/brand";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { LocaleSwitcher, useLocale } from "@/lib/i18n";

const authErrors: Record<string, string> = {
  invalid_credentials: "Identifiants incorrects.",
  email_not_confirmed: "Confirmez votre adresse e-mail pour vous connecter.",
  user_already_exists: "Cet e-mail est déjà utilisé.",
};

export function AuthForm({ variant, nextPath = "/dashboard", inviteHash = "" }: { variant: "login" | "signup"; nextPath?: string; inviteHash?: string }) {
  const { t } = useLocale();
  const router = useRouter();
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setBusy(true);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setError("La connexion est indisponible en mode démo."); setBusy(false); return; }
    try {
      const result = variant === "signup"
        ? await supabase.auth.signUp({ email, password, options: { data: { full_name: name, ...(inviteHash ? { invite_hash: inviteHash } : { business_name: business }) }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}` } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) {
        setError(authErrors[result.error.code ?? ""] ?? "Connexion impossible. Réessayez.");
        return;
      }
      if (variant === "signup" && !result.data.session) {
        setNotice("Vérifiez votre e-mail pour confirmer l’accès. Votre espace sera créé à la première connexion.");
      } else {
        const destination = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
        router.push(destination as Route);
      }
    } catch {
      setError("Vérifiez votre connexion et réessayez.");
    } finally { setBusy(false); }
  }
  const signup = variant === "signup";
  return <main className="auth-page">
    <aside className="auth-aside">
      <Brand />
      <div className="auth-quote">
        <p className="display">{t("Le service garde son rythme.")}</p>
        <p>{t("Une file claire pour l’équipe. Une attente plus simple pour le client.")}</p>
      </div>
    </aside>
    <section className="auth-form-wrap">
      <div className="auth-form-box">
        <div className="auth-toolbar">
          <Link href="/"><ArrowLeft size={16} aria-hidden="true" /> {t("Retour au site")}</Link>
          <LocaleSwitcher />
        </div>
        <h1>{t(signup ? (inviteHash ? "Rejoindre l’équipe" : "Ouvrir mon espace") : "Content de vous revoir.")}</h1>
        <p>{t(signup ? (inviteHash ? "Créez votre compte avec l’adresse qui a reçu l’invitation." : "Votre établissement, sa première file et ses QR codes.") : "Connectez-vous à l’espace de votre établissement.")}</p>
        <form className="auth-form" onSubmit={submit}>
          {signup && <label className="field">{t("Votre nom")}<input className="input" dir="auto" autoComplete="name" value={name}
            onChange={(event) => setName(event.target.value)} maxLength={80} required placeholder={t("Ex. Yasmine Ben Ali")} /></label>}
          {signup && !inviteHash && <label className="field">{t("Nom de l’établissement")}<input className="input" dir="auto" autoComplete="organization"
            value={business} onChange={(event) => setBusiness(event.target.value)} maxLength={120} required placeholder={t("Ex. Chez Yasmine")} /></label>}
          <label className="field">{t("E-mail")}
            <input className="input" dir="ltr" type="email" autoComplete="email" autoCapitalize="none"
              value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <div className="field">
            <label htmlFor="auth-password">{t("Mot de passe")}</label>
            <div className="password-field">
              <input id="auth-password" className="input" dir="ltr" type={showPassword ? "text" : "password"}
                autoComplete={signup ? "new-password" : "current-password"} value={password}
                onChange={(event) => setPassword(event.target.value)} minLength={signup ? 8 : undefined}
                required placeholder={signup ? t("8 caractères minimum") : undefined} />
              <button type="button" className="icon-btn" aria-label={t(showPassword ? "Masquer le mot de passe" : "Voir le mot de passe")}
                onClick={() => setShowPassword((current) => !current)}>
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>
          {error && <div role="alert" className="auth-error">{t(error)}</div>}
          {notice && <div role="status" className="auth-notice">{t(notice)}</div>}
          <button className="btn journey-action" type="submit" disabled={busy}>
            {busy ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
            {t(busy ? "Un instant…" : signup ? "Créer mon espace" : "Me connecter")}
          </button>
        </form>
        <p className="auth-switch">{t(signup ? "Vous avez déjà un espace ?" : "Pas encore d’espace ?")}{" "}
          <Link href={signup ? "/login" : "/signup"}>{t(signup ? "Connexion" : "Créer un compte")}</Link>
        </p>
      </div>
    </section>
  </main>;
}
