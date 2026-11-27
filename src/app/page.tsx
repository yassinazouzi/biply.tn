"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Coffee, Car, Wrench, Store } from "lucide-react";
import { Brand, MarketingNav } from "@/components/brand";
import { LandingPreview } from "@/components/landing-preview";
import { useLocale } from "@/lib/i18n";
import "./landing.css";

const plans = [
  { name: "Starter", price: 29 },
  { name: "Pro", price: 49 },
  { name: "Business", price: 99 },
];
const planBenefits = {
  fr: [["Un établissement", "File d’attente digitale", "Un QR code par commande"], ["Plusieurs postes de travail", "Suivi des commandes en cuisine", "Écran TV des commandes prêtes"], ["Plusieurs établissements", "Gestion centralisée des établissements"]],
  en: [["One location", "Digital queue", "One QR code per order"], ["Multiple workstations", "Kitchen order tracking", "Ready orders on TV"], ["Multiple locations", "Centralized location management"]],
  ar: [["فرع واحد", "طابور رقمي", "رمز QR لكل طلب"], ["عدة نقاط عمل", "متابعة الطلبات في المطبخ", "عرض الطلبات الجاهزة على التلفاز"], ["عدة فروع", "إدارة موحّدة للفروع"]],
  aeb: [["محلّ واحد", "صفّ ديجيتال", "كود QR لكل كوموند"], ["أكثر من بوست خدمة", "تتبّع الكوموندات في الكوجينة", "الكوموندات الحاضرة تظهر على التلفزة"], ["أكثر من محلّ", "تسيير المحلّات الكلّ من نفس البلاصة"]],
};
const sectors = {
  fr: ["Fast-foods et restaurants", "Cafés", "Stations de lavage", "Garages"],
  en: ["Fast food and restaurants", "Cafés", "Car washes", "Garages"],
  ar: ["مطاعم الوجبات السريعة", "المقاهي", "محطات غسل السيارات", "المرائب"],
  aeb: ["فاست فود ومطاعم", "قهاوي", "محطات غسيل", "ڨاراجات"],
};
const sectorTitles = { fr: "Adapté à plusieurs secteurs", en: "Made for different businesses", ar: "مناسب لعدة قطاعات", aeb: "يخدم مع برشا قطاعات" };
const sectorImages = ["/biply-comptoir.webp", "/secteur-cafe.webp", "/secteur-lavage.webp", "/secteur-garage.webp"];
const footerCopy = {
  fr: { description: "Le buzzer digital pour une attente plus simple.", explore: "Découvrir", workspace: "Votre espace", sectors: "Secteurs" },
  en: { description: "The digital buzzer for a simpler wait.", explore: "Explore", workspace: "Your workspace", sectors: "Industries" },
  ar: { description: "منبّه رقمي لانتظار أكثر راحة.", explore: "اكتشف", workspace: "مساحة العمل", sectors: "القطاعات" },
  aeb: { description: "البيب الديجيتال باش الاستنّى تولّي أسهل.", explore: "اكتشف", workspace: "فضاء الخدمة", sectors: "القطاعات" },
};

export default function HomePage() {
  const { locale, t } = useLocale();

  return (
    <div className="biply-home">
      <div className="shell"><MarketingNav /></div>
      <main>
        <LandingPreview />
        <section className="pricing-section" id="tarifs" aria-labelledby="pricing-title">
          <div className="shell section pricing-layout">
            <header className="pricing-heading">
              <h2 className="display price-title" id="pricing-title">{t("Des tarifs en dinars tunisiens")}</h2>
            </header>
            <ul className="pricing-plans">
              {plans.map((plan, index) => <li key={plan.name} data-plan={plan.name === "Pro" ? "team" : undefined}>
                <h3>{t(plan.name)}</h3>
                <p className="plan-rate">{plan.price === undefined
                  ? <span>{t("Sur mesure")}</span>
                  : <><bdi>{plan.price}</bdi><small>{t("TND / mois")}</small></>}</p>
                <ul className="plan-benefits">
                  {planBenefits[locale][index].map((benefit) => (
                    <li key={benefit}><Check size={16} aria-hidden="true" />{benefit}</li>
                  ))}
                </ul>
                <Link className="plan-action" href="/signup">{t("Créer mon espace")} <ArrowUpRight size={15} aria-hidden="true" /></Link>
              </li>)}
            </ul>
            <p className="pricing-note">{t("Des exemples de formules pour le MVP. Les montants sont indicatifs, à confirmer avant toute souscription.")}</p>
          </div>
        </section>
        <section className="shell sectors-section" id="secteurs" aria-labelledby="sectors-title">
          <h2 id="sectors-title">{sectorTitles[locale]}</h2>
          <div className="sectors-list">
            {[Store, Coffee, Car, Wrench].map((Icon, index) => <div className="sector-item" key={index}>
              <div className="sector-photo"><Image src={sectorImages[index]} alt="" fill sizes="(max-width: 700px) 150px, 210px" /></div>
              <span><Icon size={19} aria-hidden="true" />{sectors[locale][index]}</span>
            </div>)}
          </div>
        </section>
        <div className="shell">
          <section className="cta-band">
            <div>
              <h2 className="display">{t("Votre prochaine file peut attendre moins.")}</h2>
              <p>{t("Essayez le parcours complet: du QR code au bip client.")}</p>
            </div>
            <a className="btn journey-primary" href="#demo-buzzer">{t("Explorer la démo")} <ArrowUpRight size={15} aria-hidden="true" /></a>
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <div className="shell footer-content">
          <div className="footer-about"><Brand /><p>{footerCopy[locale].description}</p></div>
          <nav aria-label={footerCopy[locale].explore}>
            <strong>{footerCopy[locale].explore}</strong>
            <a href="#fonctionnalites">{t("Fonctionnalités")}</a>
            <a href="#secteurs">{footerCopy[locale].sectors}</a>
            <a href="#tarifs">{t("Tarifs")}</a>
            <a href="#demo-buzzer">{t("Essayer la démo")}</a>
          </nav>
          <nav aria-label={footerCopy[locale].workspace}>
            <strong>{footerCopy[locale].workspace}</strong>
            <Link href="/login">{t("Connexion")}</Link>
            <Link href="/signup">{t("Créer mon espace")}</Link>
            <Link href="/cashier">{t("Caisse")}</Link>
            <Link href="/screen">{t("Écran TV")}</Link>
          </nav>
          <div className="footer-bottom">
            <span>{t("© 2026 Biply.tn · Pensé pour le service en Tunisie.")}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
