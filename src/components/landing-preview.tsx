"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Bell, BellRing, Check, ChefHat, Clock3,
  ListChecks, Monitor, QrCode, ReceiptText, RotateCcw, ShoppingBasket, Store, Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { customerTicketCopy } from "@/lib/customer-ticket-copy";
import { useLocale } from "@/lib/i18n";
import { playTicketPing } from "@/lib/ticket-sound";

const stages = ["waiting", "preparing", "ready"] as const;
type Stage = (typeof stages)[number];
const stageIcons = { waiting: ListChecks, preparing: ChefHat, ready: BellRing };
const ticket = "C-024";
const copy = {
  fr: {
    title: "Le buzzer digital pour les fast-foods tunisiens.",
    intro: "Au comptoir, remettez un ticket QR. Sur son téléphone, le client suit sa commande et revient quand elle est prête.",
    cashier: "Essayer la caisse",
    restaurantLink: "Voir le parcours restaurant",
    benefits: ["Sans application", "Sans compte client"],
    demo: "Simuler le suivi client",
    advance: "Lancer la préparation",
    ready: "Marquer prête",
    reset: "Recommencer",
    restaurantTitle: "Tout le service, du comptoir au retrait.",
    restaurantIntro: "La caisse, la cuisine et l’écran d’appel suivent le même numéro de commande.",
    stageDetails: ["Composez le panier et enregistrez la commande.", "Remettez un ticket imprimable avec son QR.", "Faites avancer la commande dès qu’elle change d’état.", "Affichez les numéros prêts au retrait."],
    stageLinks: ["Ouvrir la caisse", "Voir le suivi client", "Ouvrir la cuisine", "Ouvrir l’écran TV"],
    food: ["Menu chapati", "Frites maison"],
    waitingTv: "Le numéro s’affichera ici.",
    sound: "Tester le bip",
  },
  en: {
    title: "The digital buzzer for Tunisian fast-food restaurants.",
    intro: "Hand over a QR ticket at the counter. Customers follow their order on their phone and come back when it’s ready.",
    cashier: "Try the cashier",
    restaurantLink: "See the restaurant workflow",
    benefits: ["No app required", "No customer account"],
    demo: "Try customer tracking",
    advance: "Start preparing",
    ready: "Mark ready",
    reset: "Start over",
    restaurantTitle: "From the counter to pickup.",
    restaurantIntro: "The cashier, kitchen and pickup screen share the same order number.",
    stageDetails: ["Build the basket and save the order.", "Give the customer a printable QR ticket.", "Move the order along as the kitchen works.", "Display the numbers ready for pickup."],
    stageLinks: ["Open the cashier", "See customer tracking", "Open the kitchen", "Open the TV screen"],
    food: ["Chapati meal", "House fries"],
    waitingTv: "The number will appear here.",
    sound: "Test the buzzer",
  },
  ar: {
    title: "المنبّه الرقمي لمطاعم الوجبات السريعة في تونس.",
    intro: "سلّم الزبون تذكرة QR عند نقطة الخدمة. يتابع طلبه من هاتفه ويعود عند جاهزيته.",
    cashier: "جرّب الصندوق",
    restaurantLink: "شاهد مسار العمل في المطعم",
    benefits: ["دون تطبيق", "دون حساب للزبون"],
    demo: "جرّب متابعة الطلب",
    advance: "ابدأ التحضير",
    ready: "حدّد الطلب جاهزًا",
    reset: "ابدأ من جديد",
    restaurantTitle: "من نقطة الخدمة إلى الاستلام.",
    restaurantIntro: "الصندوق والمطبخ وشاشة الاستلام تتابع رقم الطلب نفسه.",
    stageDetails: ["كوّن السلة واحفظ الطلب.", "سلّم الزبون تذكرة QR قابلة للطباعة.", "حدّث حالة الطلب أثناء التحضير.", "اعرض أرقام الطلبات الجاهزة للاستلام."],
    stageLinks: ["افتح الصندوق", "شاهد متابعة الطلب", "افتح لوحة المطبخ", "افتح شاشة الاستلام"],
    food: ["وجبة شباتي", "بطاطا مقلية"],
    waitingTv: "سيظهر الرقم هنا عند الجاهزية.",
    sound: "اختبر التنبيه",
  },
};

export function LandingPreview() {
  const { locale, t } = useLocale();
  const words = copy[locale];
  const client = customerTicketCopy[locale];
  const [stage, setStage] = useState<Stage>("waiting");
  const [sound, setSound] = useState(false);
  const [soundError, setSoundError] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const stageIndex = stages.indexOf(stage);
  const currency = new Intl.NumberFormat(locale === "ar" ? "ar-TN" : locale === "en" ? "en-TN" : "fr-TN", {
    style: "decimal", minimumFractionDigits: 3, maximumFractionDigits: 3,
  });

  useEffect(() => () => {
    const context = audio.current;
    audio.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);

  function goTo(next: Stage) {
    if (next === "ready" && stage !== "ready" && sound && audio.current?.state === "running") {
      playTicketPing(audio.current);
    }
    setStage(next);
  }

  async function toggleSound() {
    if (sound) {
      setSound(false);
      return;
    }
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      if (context.state !== "running") await context.resume();
      if (audio.current !== context) return;
      playTicketPing(context);
      setSound(true);
      setSoundError(false);
    } catch {
      setSoundError(true);
    }
  }

  return (
    <>
      <section className="journey-hero" id="comment-ca-marche" aria-labelledby="journey-title">
        <div className="shell journey-layout">
          <div className="journey-intro">
            <h1 id="journey-title">{words.title}</h1>
            <p>{words.intro}</p>
            <div className="journey-actions">
              <Link className="btn journey-primary" href="/cashier">{words.cashier}<ArrowUpRight size={16} aria-hidden="true" /></Link>
              <a className="journey-secondary" href="#fonctionnalites">{words.restaurantLink}<ArrowDown size={15} aria-hidden="true" /></a>
            </div>
            <ul className="journey-benefits">
              {words.benefits.map((benefit) => <li key={benefit}><Check size={15} aria-hidden="true" /> {benefit}</li>)}
            </ul>
          </div>

          <div className="journey-demo" role="region" aria-label={words.demo}>
            <div className="journey-phones">
              {stages.map((value, index) => {
                const Icon = stageIcons[value];
                return <article className="journey-phone" key={value} data-stage={value} data-current={stage === value} aria-labelledby={`journey-${value}`}>
                  <div className="journey-phone-top">
                    <span dir="ltr">Biply<span>.</span></span>
                    <span><ReceiptText size={13} aria-hidden="true" /><bdi>{ticket}</bdi></span>
                  </div>
                  <div className="journey-phone-inset">
                    <span className="journey-state-icon"><Icon size={32} strokeWidth={1.9} aria-hidden="true" /></span>
                    <h2 id={`journey-${value}`}>{client[value].title}</h2>
                    {value === "ready" ? (
                      <p className="journey-pickup"><Store size={16} aria-hidden="true" />{client.pickup}</p>
                    ) : <p>{client[value].description}</p>}

                    {value === "preparing" && <ol className="journey-tracker" aria-label={client.progress}>
                      {client.steps.map((step, i) => <li key={step} data-step={i} aria-current={i === index ? "step" : undefined}>
                        {i === 0 ? <Check size={12} aria-hidden="true" /> : <span aria-hidden="true" />}
                        {step}
                      </li>)}
                    </ol>}
                  </div>
                </article>;
              })}
            </div>
            <div className="journey-selector" role="group" aria-label={client.progress}>
              {stages.map((value, index) => <button type="button" key={value} aria-pressed={stage === value}
                onClick={() => goTo(value)}><span>{index + 1}</span> {client.steps[index]}</button>)}
            </div>
            <div className="journey-controls">
              <button type="button" className="btn btn-secondary" onClick={() => goTo(stages[(stageIndex + 1) % stages.length])}>
                {stage === "ready" ? <RotateCcw size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
                {stage === "waiting" ? words.advance : stage === "preparing" ? words.ready : words.reset}
              </button>
              <button type="button" className="btn btn-quiet" aria-pressed={sound} onClick={() => void toggleSound()}>
                {sound ? <Volume2 size={17} aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
                {sound ? client.soundOn : words.sound}
              </button>
              <span className="journey-demo-label">{t("Démo")}</span>
            </div>
            <span className="sr-only" role="status">{client[stage].title}</span>
            {soundError && <p className="form-help" role="status">{client.soundError}</p>}
          </div>
        </div>
      </section>

      <section className="restaurant-section" id="fonctionnalites" aria-labelledby="restaurant-title">
        <div className="shell">
          <div className="restaurant-banner">
            <Image src="/biply-comptoir.webp" alt="" fill sizes="(min-width: 1230px) 1180px, 100vw" />
            <div className="restaurant-copy">
              <h2 id="restaurant-title">{words.restaurantTitle}</h2>
              <p>{words.restaurantIntro}</p>
            </div>
          </div>
          <div className="restaurant-stages">
            <article>
              <h3><ShoppingBasket size={20} aria-hidden="true" />{t("Caisse")}</h3>
              <div className="restaurant-preview counter-preview">
                <strong><bdi>{ticket}</bdi></strong>
                <dl>
                  <div><dt>{words.food[0]}</dt><dd><bdi>{currency.format(12.5)} TND</bdi></dd></div>
                  <div><dt>{words.food[1]}</dt><dd><bdi>{currency.format(3.5)} TND</bdi></dd></div>
                </dl>
                <div className="counter-total"><strong>{t("Total")}</strong><strong><bdi>{currency.format(16)} TND</bdi></strong></div>
              </div>
              <p>{words.stageDetails[0]}</p>
              <Link className="restaurant-link" href="/cashier">{words.stageLinks[0]}<ArrowUpRight size={15} aria-hidden="true" /></Link>
            </article>
            <article>
              <h3><QrCode size={20} aria-hidden="true" />{t("Ticket client")}</h3>
              <div className="restaurant-preview restaurant-receipt">
                <span dir="ltr">Biply.</span>
                <strong><bdi>{ticket}</bdi></strong>
                <QrCode size={38} aria-hidden="true" />
              </div>
              <p>{words.stageDetails[1]}</p>
              <a className="restaurant-link" href="#comment-ca-marche">{words.stageLinks[1]}<ArrowUpRight size={15} aria-hidden="true" /></a>
            </article>
            <article>
              <h3><ChefHat size={20} aria-hidden="true" />{t("Cuisine")}</h3>
              <div className="restaurant-preview restaurant-kitchen">
                {stages.map((value, index) => <div key={value} data-stage={value} data-current={value === stage}>
                  <span>{index === 0 ? t("En attente") : client.steps[index]}</span>
                  {value === stage && <bdi>{ticket}</bdi>}
                </div>)}
              </div>
              <p>{words.stageDetails[2]}</p>
              <Link className="restaurant-link" href="/kitchen">{words.stageLinks[2]}<ArrowUpRight size={15} aria-hidden="true" /></Link>
            </article>
            <article>
              <h3><Monitor size={20} aria-hidden="true" />{t("Écran TV")}</h3>
              <div className="restaurant-preview restaurant-tv">
                <span>{t("Commandes prêtes")}</span>
                {stage === "ready" ? <strong><bdi>{ticket}</bdi></strong> : <p><Clock3 size={15} aria-hidden="true" />{words.waitingTv}</p>}
              </div>
              <p>{words.stageDetails[3]}</p>
              <Link className="restaurant-link" href="/screen">{words.stageLinks[3]}<ArrowUpRight size={15} aria-hidden="true" /></Link>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
