"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Bell, BellRing, Check, ChefHat, Clock3,
  ListChecks, Monitor, QrCode, ReceiptText, RotateCcw, ShoppingBasket, Store, Volume2, ChartNoAxesCombined, UsersRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { customerTicketCopy } from "@/lib/customer-ticket-copy";
import { useLocale } from "@/lib/i18n";
import { playTicketPing } from "@/lib/ticket-sound";
import { markets } from "@/lib/locale";
import { TicketPreview } from "@/components/ticket-preview";

const stages = ["waiting", "preparing", "ready"] as const;
type Stage = (typeof stages)[number];
const stageIcons = { waiting: ListChecks, preparing: ChefHat, ready: BellRing };
const ticket = "C-024";
const copy = {
  fr: {
    title: ["Moins d’attente.", "Plus de satisfaction."],
    intro: "Au comptoir, remettez un ticket QR. Sur son téléphone, le client suit sa commande et revient quand elle est prête.",
    tryDemo: "Essayer le buzzer",
    restaurantLink: "Voir le parcours restaurant",
    benefits: ["Sans application", "Sans compte client"],
    demo: "Simuler le suivi client",
    tableIdea: "QR fixe sur la table",
    tableDescription: "Parcours envisagé : le client scanne, reçoit son numéro de file et active son buzzer.",
    advance: "Lancer la préparation",
    ready: "Marquer prête",
    reset: "Recommencer",
    restaurantTitle: "Tout le service, du comptoir au retrait.",
    restaurantIntro: "La caisse, la cuisine et l’écran d’appel suivent le même numéro de commande.",
    sceneDescriptions: ["Une employée montre un téléphone au comptoir d’un restaurant.", "Un employé tend une commande à emporter dans un sac en papier kraft."],
    stageDetails: ["Composez le panier et enregistrez la commande.", "Remettez un ticket imprimable avec son QR.", "Faites avancer la commande dès qu’elle change d’état.", "Affichez les numéros prêts au retrait."],
    stageLinks: ["Ouvrir la caisse", "Voir le suivi client", "Ouvrir la cuisine", "Ouvrir l’écran TV"],
    food: ["Menu chapati", "Frites maison"],
    waitingTv: "Le numéro s’affichera ici.",
    sound: "Tester le bip",
    preview: { view3D: "Voir le ticket en 3D", viewFlat: "Revenir au ticket fixe", loading: "Chargement du ticket 3D…", unavailable: "La 3D est indisponible sur ce navigateur." },
  },
  en: {
    title: ["Less waiting.", "Happier customers."],
    intro: "Hand over a QR ticket at the counter. Customers follow their order on their phone and come back when it’s ready.",
    tryDemo: "Try the buzzer",
    restaurantLink: "See the restaurant workflow",
    benefits: ["No app required", "No customer account"],
    demo: "Try customer tracking",
    tableIdea: "A fixed QR on the table",
    tableDescription: "Planned flow: customers scan, receive a queue number and activate their buzzer.",
    advance: "Start preparing",
    ready: "Mark ready",
    reset: "Start over",
    restaurantTitle: "From the counter to pickup.",
    restaurantIntro: "The cashier, kitchen and pickup screen share the same order number.",
    sceneDescriptions: ["A restaurant employee holds up a phone at the counter.", "A staff member hands over a takeaway order in a kraft paper bag."],
    stageDetails: ["Build the basket and save the order.", "Give the customer a printable QR ticket.", "Move the order along as the kitchen works.", "Display the numbers ready for pickup."],
    stageLinks: ["Open the cashier", "See customer tracking", "Open the kitchen", "Open the TV screen"],
    food: ["Chapati meal", "House fries"],
    waitingTv: "The number will appear here.",
    sound: "Test the buzzer",
    preview: { view3D: "View the ticket in 3D", viewFlat: "Return to the static ticket", loading: "Loading the 3D ticket…", unavailable: "3D is unavailable in this browser." },
  },
  ar: {
    title: ["انتظار أقل.", "رضا أكثر."],
    intro: "سلّم الزبون تذكرة QR عند نقطة الخدمة. يتابع طلبه من هاتفه ويعود عند جاهزيته.",
    tryDemo: "جرّب المنبّه",
    restaurantLink: "شاهد مسار العمل في المطعم",
    benefits: ["دون تطبيق", "دون حساب للزبون"],
    demo: "جرّب متابعة الطلب",
    tableIdea: "رمز QR ثابت على الطاولة",
    tableDescription: "المسار المقترح: يمسح الزبون الرمز، يحصل على رقم انتظار ويفعّل المنبّه.",
    advance: "ابدأ التحضير",
    ready: "حدّد الطلب جاهزًا",
    reset: "ابدأ من جديد",
    restaurantTitle: "من نقطة الخدمة إلى الاستلام.",
    restaurantIntro: "الصندوق والمطبخ وشاشة الاستلام تتابع رقم الطلب نفسه.",
    sceneDescriptions: ["موظفة تعرض هاتفًا عند منضدة المطعم.", "يسلّم موظف طلبًا خارجيًا في كيس ورقي."],
    stageDetails: ["كوّن السلة واحفظ الطلب.", "سلّم الزبون تذكرة QR قابلة للطباعة.", "حدّث حالة الطلب أثناء التحضير.", "اعرض أرقام الطلبات الجاهزة للاستلام."],
    stageLinks: ["افتح الصندوق", "شاهد متابعة الطلب", "افتح لوحة المطبخ", "افتح شاشة الاستلام"],
    food: ["وجبة شباتي", "بطاطا مقلية"],
    waitingTv: "سيظهر الرقم هنا عند الجاهزية.",
    sound: "اختبر التنبيه",
    preview: { view3D: "اعرض التذكرة بالأبعاد الثلاثة", viewFlat: "ارجع إلى التذكرة الثابتة", loading: "يُحمّل العرض الثلاثي الأبعاد…", unavailable: "العرض الثلاثي الأبعاد غير متاح في هذا المتصفح." },
  },
  aeb: {
    title: ["استنّى أقلّ.", "وفرحة أكثر."],
    intro: "في الكونتوار، أعطي للحريف تيكي فيه QR. يتبّع كوموندتو من تليفونو ويرجع ياخوها كي تحضر.",
    tryDemo: "جرّب البيب",
    restaurantLink: "شوف كيفاش تخدم في المطعم",
    benefits: ["بلا أبليكاسيون", "بلا حساب للحريف"],
    demo: "جرّب تتبّع الكوموند",
    tableIdea: "QR ثابت فوق الطاولة",
    tableDescription: "الفكرة: الحريف يسكانِي، ياخو نمرة في الصفّ ويفعّل البيب.",
    advance: "ابدأ التحضير",
    ready: "خلّيها حاضرة",
    reset: "عاود من الأوّل",
    restaurantTitle: "من الكونتوار لين الحريف ياخو كوموندتو.",
    restaurantIntro: "نفس النمرة تظهر في الكاسة، في الكوجينة وعلى شاشة النداء.",
    sceneDescriptions: ["خدّامة تورّي تليفون في كونتوار المطعم.", "الخدّام يناول الحريف كوموندتو في ساشي ورق."],
    stageDetails: ["عمّر السلة وسجّل الكوموند.", "أعطي للحريف تيكي ينجم يتطبع وفيه QR.", "بدّل الحالة مع تقدّم التحضير في الكوجينة.", "ورّي نمر الكوموندات الحاضرين."],
    stageLinks: ["حلّ الكاسة", "شوف كيفاش الحريف يتبّع الكوموند", "حلّ الكوجينة", "حلّ شاشة النداء"],
    food: ["مينو شباتي", "فريت الدار"],
    waitingTv: "النمرة تظهر لهنا كي تحضر الكوموند.",
    sound: "جرّب البيب",
    preview: { view3D: "شوف التيكي بالـ3D", viewFlat: "ارجع للتيكي الثابت", loading: "قاعدين نحمّلوا التيكي 3D…", unavailable: "الـ3D موش متوفّرة في المتصفّح هذا." },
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
  const currency = new Intl.NumberFormat(markets[locale], {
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
          <h1 id="journey-title">{words.title[0]} <span>{words.title[1]}</span></h1>
          <div className="journey-intro">
            <p>{words.intro}</p>
            <div className="journey-actions">
              <a className="btn journey-primary" href="#demo-buzzer">{words.tryDemo}<ArrowDown size={16} aria-hidden="true" /></a>
              <a className="journey-secondary" href="#fonctionnalites">{words.restaurantLink}<ArrowDown size={15} aria-hidden="true" /></a>
            </div>
            <ul className="journey-benefits">
              {words.benefits.map((benefit) => <li key={benefit}><Check size={15} aria-hidden="true" /> {benefit}</li>)}
            </ul>
          </div>

          <div className="journey-photo">
            <Image src="/biply-accueil.webp" alt={words.sceneDescriptions[0]} fill loading="eager" fetchPriority="high"
              sizes="(max-width: 620px) calc(100vw - 32px), (max-width: 800px) 620px, (min-width: 1228px) 1180px, calc(100vw - 48px)" />
          </div>
        </div>
      </section>
      <div className="shell landing-features" aria-label={words.restaurantTitle}>
        {[[QrCode, t("Ticket client")], [BellRing, client.ready.title], [Monitor, t("Écran TV")], [ChartNoAxesCombined, t("Statistiques")], [UsersRound, t("Équipe")]].map(([Icon, label]) => {
          const FeatureIcon = Icon as typeof QrCode;
          return <span key={label as string}><FeatureIcon size={25} aria-hidden="true" /><strong>{label as string}</strong></span>;
        })}
      </div>
      <section className="journey-workbench" aria-labelledby="demo-title">
        <div className="shell journey-demo-layout">
          <h2 id="demo-title">{words.demo}</h2>
          <div className="journey-demo" id="demo-buzzer" role="region" tabIndex={-1} aria-label={words.demo}>
            <div className="journey-selector" role="group" aria-label={client.progress}>
              {stages.map((value, index) => <button type="button" key={value} aria-pressed={stage === value}
                onClick={() => goTo(value)}><span>{index + 1}</span> {client.steps[index]}</button>)}
            </div>
            <div className="journey-phones">
              {stages.map((value, index) => {
                const Icon = stageIcons[value];
                return <article className="journey-phone" key={value} data-stage={value} data-current={stage === value} aria-labelledby={`journey-${value}`}>
                  <div className="journey-phone-top">
                    <span dir="ltr">Biply<span>.</span></span>
                    <span><ReceiptText size={13} aria-hidden="true" /><bdi>{ticket}</bdi></span>
                  </div>
                  <div className="journey-phone-inset">
                    <div className="journey-stage-photo">
                      <Image src={value === "waiting" ? "/biply-scan-ticket.webp" : value === "preparing" ? "/biply-comptoir.webp" : "/biply-retrait.webp"} alt="" fill sizes="(max-width: 620px) 90vw, 30vw" />
                    </div>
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
            <div className="journey-controls">
              <button type="button" className="btn btn-secondary" onClick={() => goTo(stages[(stageIndex + 1) % stages.length])}>
                {stage === "ready" ? <RotateCcw size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
                {stage === "waiting" ? words.advance : stage === "preparing" ? words.ready : words.reset}
              </button>
              <button type="button" className="btn btn-quiet" aria-pressed={sound} onClick={() => void toggleSound()}>
                {sound ? <Volume2 size={17} aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
                {sound ? client.soundOn : words.sound}
              </button>
            </div>
            <span className="sr-only" role="status">{client[stage].title}</span>
            {soundError && <p className="form-help" role="status">{client.soundError}</p>}
          </div>
        </div>
      </section>

      <section className="restaurant-section" id="fonctionnalites" aria-labelledby="restaurant-title">
        <div className="shell">
          <div className="restaurant-banner">
            <Image src="/biply-retrait.webp" alt={words.sceneDescriptions[1]} fill sizes="(min-width: 1230px) 1180px, 100vw" />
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
              <TicketPreview code={ticket} stage={stage} labels={words.preview} />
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
