"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand, MarketingNav } from "@/components/brand";
import { LandingPreview } from "@/components/landing-preview";
import { useLocale } from "@/lib/i18n";
import "./landing.css";

const plans = [
  { name: "Essentiel", detail: "Un établissement · file et QR codes", price: 29 },
  { name: "Équipe", detail: "Plusieurs postes · écran cuisine et TV", price: 59 },
  { name: "Réseau", detail: "Plusieurs établissements · gestion centralisée" },
];

export default function HomePage() {
  const { t } = useLocale();

  return (
    <div className="biply-home">
      <div className="shell"><MarketingNav /></div>
      <main>
        <LandingPreview />
        <section className="pricing-section" id="tarifs" aria-labelledby="pricing-title">
          <div className="shell section pricing-row">
            <div>
              <h2 className="display price-title" id="pricing-title">{t("Des tarifs en dinars tunisiens")}</h2>
              <p className="section-intro">{t("Des exemples de formules pour le MVP. Les montants sont indicatifs, à confirmer avant toute souscription.")}</p>
            </div>
            <div>
              {plans.map((plan) => <div className="price-card" key={plan.name}>
                <div><strong>{t(plan.name)}</strong><p>{t(plan.detail)}</p></div>
                <div className="price-amount">{plan.price === undefined ? t("Sur mesure") : <>{plan.price} <small>{t("TND / mois")}</small></>}</div>
              </div>)}
            </div>
          </div>
        </section>
        <div className="shell">
          <section className="cta-band">
            <div>
              <h2 className="display">{t("Votre prochaine file peut attendre moins.")}</h2>
              <p>{t("Essayez le parcours complet: du QR code au bip client.")}</p>
            </div>
            <Link className="btn journey-primary" href="/cashier">{t("Explorer la démo")} <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <div className="shell footer-inner">
          <Brand />
          <span>{t("© 2026 Biply.tn · Pensé pour le service en Tunisie.")}</span>
          <div className="footer-links">
            <Link href="/login">{t("Connexion")}</Link>
            <Link href="/signup">{t("Créer mon espace")}</Link>
            <Link href="/screen">{t("Écran TV")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
