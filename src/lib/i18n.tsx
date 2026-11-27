"use client";

import { Globe2 } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaultLocale, isLocale, localeCookie, localeDirection, locales, markets, type Locale } from "@/lib/locale";
import { formatMillimes } from "@/lib/cashier";
import { tunisianCopy } from "@/lib/tunisian-copy";
export type { Locale } from "@/lib/locale";
const LOCALE_KEY = "biply-locale-v1";

const translations: Record<"en" | "ar", Record<string, string>> = {
  en: {
    "Votre formule, sans surprise.":"Your plan, clearly explained.","Vos abonnements et tarifs Biply en dinars tunisiens.":"Biply subscriptions and pricing in Tunisian dinars.","Aucun abonnement réel n’est actif. Les montants ci-dessous sont des exemples, non contractuels.":"No real subscription is active. Prices below are illustrative and non-binding.","par mois · montant enregistré":"per month · recorded amount","Grandissez quand le service le demande.":"Grow when your service calls for it.","Choisissez une formule quand la facturation sera activée.":"Choose a plan once billing is enabled.","Aucun paiement n’est collecté dans le MVP. Aucune offre commerciale n’est encore disponible à la souscription.":"The MVP does not collect payments. No commercial plan is available for purchase yet.","Voir les formules de démonstration":"See example plans",
    "Les bonnes personnes, au bon endroit.":"The right people, in the right place.","Invitez l’équipe qui fait tourner le service.":"Invite the team that keeps service moving.","membre":"member","membres":"members","Les rôles suivent les règles d’accès de votre établissement.":"Roles follow your location’s access rules.","Un lien à partager avec la personne invitée.":"A link to share with the invited teammate.","Équipe · service quotidien":"Staff · day-to-day service","Gestionnaire · établissement et équipe":"Manager · locations and team","Biply ne transmet pas encore les e-mails d’invitation: copiez ce lien et envoyez-le à la personne, qui devra s’inscrire avec cette adresse.":"Biply does not send invitation emails yet. Copy this link and send it to the teammate; they must sign up using this email address.","Chaque adresse, son propre rythme.":"Each location, its own rhythm.","La démonstration montre une adresse. La création d’établissements demande un compte configuré.":"The demo shows one location. Adding locations requires a configured account.","établissement":"location","établissements":"locations","Commerce":"Business","En pause":"Paused","Type de commerce":"Business type","Chaque établissement garde sa propre file.":"Each location keeps its own queue.","Ex. Chez Yasmine · Lac":"e.g. Chez Yasmine · Lac","Ajouter":"Add","Type":"Type","Nom":"Name","Modifications refusées. Vérifiez vos droits.":"Changes were rejected. Check your access.","Établissement non ajouté. Seuls les propriétaires et gestionnaires peuvent en créer un.":"Location not added. Only owners and managers can create one.","BIPLY NE TRANSMET PAS":"BIPLY DOES NOT SEND",
    "BIPLY · CHEZ YASMINE":"BIPLY · AT YASMINE’S","TUNIS":"TUNIS","On prépare votre commande.":"Your order is being prepared.","Commande prête":"Order ready","Le bip part tout seul.":"The buzzer goes out automatically.","4 minutes estimées":"4 minutes estimated","La file reste à jour.":"The queue stays up to date.","Français · العربية · English":"French · Arabic · English","LA DÉMO, POUR DE VRAI":"A LIVE PRODUCT DEMO","Chez Yasmine":"At Yasmine’s","Dashboard":"Dashboard","En direct":"Live","En file":"In queue","Temps moyen":"Average wait","Son prêt":"Ready sound","Explorer la démo":"Explore the demo","Commencez léger. Grandissez à votre rythme.":"Start small. Grow at your own pace.",
    "Comment ça marche":"How it works","Fonctionnalités":"Features","Tarifs":"Pricing","Connexion":"Sign in","Essayer la démo":"Try the demo","Cuisine":"Kitchen","Vue d’ensemble":"Overview","Espace de travail":"Workspace","Plus de pages":"More pages","Mode démonstration":"Demo mode","Administration SaaS":"SaaS administration",
    "LE BUZZER DIGITAL TUNISIEN":"THE DIGITAL BUZZER FOR TUNISIA","La file avance.":"The line keeps moving.","Vous aussi.":"So do you.",
    "Moins de « c’est prêt ? ». Plus de temps pour le service. Un QR code, un ticket, et vos clients savent exactement quand revenir.":"Fewer ‘is it ready yet?’ interruptions. More time for service. One QR code, one ticket, and customers know when to come back.",
    "Voir la démo en direct":"See the live demo","Découvrir Biply":"Meet Biply","Sans installation. Sans compte client. Prêt pour votre prochain service.":"No install. No customer account. Ready for your next service.",
    "Un scan, et c’est parti":"One scan gets it started","Aucun téléchargement":"Nothing to download","Statut en temps réel":"Live status",
    "Simple pour le client.":"Easy for customers.","Clair pour l’équipe.":"Clear for your team.",
    "Le QR code devient un petit comptoir digital: chacun suit sa commande, et votre équipe garde les mains dans le service.":"A QR code becomes a small digital counter: customers follow their order while your team stays focused on service.",
    "Un ticket, sans friction.":"A ticket without friction.","La cuisine met à jour.":"The kitchen keeps it moving.","Le client revient à temps.":"Customers come back at the right time.",
    "Il ouvre l’appareil photo, scanne et garde son numéro. Pas d’appli, pas de mot de passe.":"They scan with their camera and keep their number. No app, no password.","Une commande passe de la file à la préparation en un clic. Le tableau reste lisible d’un regard.":"One tap moves an order into preparation. The board stays clear at a glance.","Au statut « prête », son téléphone sonne et l’écran TV affiche le ticket. Plus besoin de crier les numéros.":"When an order is ready, the phone buzzes and the TV shows its number. No need to call it out.",
    "Chaque écran sert un geste simple. Rien à installer au comptoir, rien à expliquer deux fois.":"Each screen serves one simple task. Nothing to install at the counter, nothing to explain twice.",
    "Un ticket unique mène à une page privée, directement dans le navigateur du client.":"A unique ticket opens a private page in the customer’s browser.","File, préparation, prêt. L’équipe fait avancer le service sur un écran pensé pour le rush.":"Waiting, preparing, ready. Your team moves the queue on a screen made for busy service.","Alerte sonore sur la page ouverte, notification si le navigateur l’autorise. Le statut reste visible quoi qu’il arrive.":"Sound on the open page, a notification when the browser allows it. The status stays visible either way.",
    "Des exemples de formules pour le MVP. Les montants sont indicatifs, à confirmer avant toute souscription.":"Example plans for the MVP. Prices are indicative and must be confirmed before subscribing.","Essentiel":"Essential","Équipe":"Team","Réseau":"Multi-location","Un établissement · file et QR codes":"One location · queue and QR tickets","Plusieurs postes · écran cuisine et TV":"Multiple stations · kitchen and TV screens","Plusieurs établissements · gestion centralisée":"Multiple locations · shared management","Tarifs de démonstration, non contractuels · TVA et modalités à confirmer.":"Demo prices, non-binding · tax and terms to be confirmed.","Le buzzer digital pour les commerces tunisiens.":"The digital buzzer for Tunisian businesses.","Essayez le parcours complet: du QR code au bip client.":"Try the full journey, from QR scan to customer buzzer.","La démo, pour de vrai":"A working demo","Prêt pour votre prochain service.":"Ready for your next service.",
    "La file en mouvement. Pas une capture.":"The queue in motion. Not a screenshot.","Le service, sans le bruit.":"Service without the noise.","Changez de vue. Faites avancer une commande et voyez le parcours côté cuisine, puis côté client.":"Switch views. Move an order forward and see the journey from the kitchen to the customer.","Tableau":"Board","Client":"Customer","Prendre la main":"Take control","Un QR code par commande":"One QR code per order","Une cuisine qui sait où elle en est":"A kitchen that knows where it stands","Un vrai signal au bon moment":"A clear signal at the right moment","Des tarifs en dinars tunisiens":"Pricing in Tunisian dinars","TND / mois":"TND / month","Sur mesure":"Custom",
    "Votre prochaine file peut attendre moins.":"Your next queue can wait less.",
    "Le service, en un regard.":"Your service, at a glance.","Votre file avance avec chaque commande.":"Your queue moves with every order.","Nouvelle commande":"New order","Masquer le formulaire":"Hide form","Dans la file":"In queue","Prêtes à servir":"Ready to serve","Délai moyen":"Average wait","Démo":"Demo","© 2026 Biply.tn · Pensé pour le service en Tunisie.":"© 2026 Biply.tn · Made for service in Tunisia.",
    "File des commandes":"Order queue","En cours":"Active","Prêtes":"Ready","Toutes":"All","Ajouter à la file":"Add to queue","Nom du client":"Customer name","Commande":"Order","Montant (TND)":"Amount (TND)","Créer le ticket":"Create ticket","En attente":"Waiting","En préparation":"Preparing","Prête · bip envoyé":"Ready · buzzer sent","Prête":"Ready","Récupérée":"Picked up","Annulée":"Cancelled","TICKET":"TICKET","CLIENT & COMMANDE":"CUSTOMER & ORDER","HEURE":"TIME","STATUT":"STATUS","Actions":"Actions","active(s)":"active","Avancer":"Move","vers":"to","Avancer le statut":"Advance status","Ouvrir le ticket":"Open ticket","Voir le ticket":"View ticket","Filtrer la file":"Filter queue","Réinitialiser":"Reset","Rien dans cette vue. Les nouvelles commandes apparaîtront ici.":"Nothing in this view. New orders will show up here.","Ex. Yasmine":"e.g. Yasmine","Ex. 2 chapatis, citronnade":"e.g. 2 chapatis, lemonade","Étape initiale":"Initial status","Chaque QR code ouvre uniquement la page de son ticket. La clé client ne s’affiche qu’à la création.":"Each QR code opens only its own ticket page. The customer key is shown only when the ticket is created.","Valeur illustrative de la démo":"Illustrative demo value","sur cet appareil":"on this device","en direct":"live","Statut mis à jour":"Status updated","Le QR code du ticket apparaît après création.":"The ticket QR appears after creation.","Création…":"Creating…",
    "Le passe.":"Kitchen board","Tout est là. Faites avancer la prochaine commande.":"It’s all here. Move the next order along.","Commencer":"Start preparing","Marquer prête":"Mark ready","Écran TV":"TV screen","Statistiques":"Analytics","Établissements":"Locations","Abonnement":"Subscription","Plus":"More","Aucune commande ici.":"No orders here.","Alerte prête":"Ready alert","Le client reçoit son signal quand vous marquez la commande comme prête.":"The customer gets a signal when you mark the order ready.","en attente":"waiting","Démo synchronisée sur cet appareil":"Demo synced on this device","Synchro Realtime activée":"Realtime sync is on","Impossible d’enregistrer. Réessayez.":"Could not save. Try again.","Encore un instant, Yasmine.":"Just a little longer, Yasmine.","Gardez cette page ouverte. Nous vous signalerons quand revenir au comptoir.":"Keep this page open. We’ll let you know when to return to the counter.","Vérification du ticket…":"Checking ticket…","Ce ticket est introuvable ou son lien n’est plus valide.":"This ticket could not be found or the link has expired.","Alerte sonore activée":"Sound alert enabled","Notifications activées":"Notifications enabled","Ticket créé":"Ticket created","Le client garde ce lien ouvert jusqu’au bip.":"The customer keeps this link open until the buzzer.","Copier le lien":"Copy link","Réessayez.":"Try again.","À récupérer":"Ready for pickup","C’est prêt.":"Ready for pickup.","Ouvrir le passe":"Open kitchen board",
    "Votre ticket":"Your ticket","Votre commande est prête.":"Your order is ready.","Votre commande est en préparation.":"Your order is being prepared.","Votre place est gardée. Vous pouvez patienter tranquillement.":"Your place is saved. You can wait comfortably.","Tester et activer le son":"Test and enable sound","Autoriser les notifications":"Allow notifications","sans compte client":"no customer account",
  },
  ar: {
    "Votre formule, sans surprise.":"باقتك، بكل وضوح.","Vos abonnements et tarifs Biply en dinars tunisiens.":"اشتراكات Biply وأسعارها بالدينار التونسي.","Aucun abonnement réel n’est actif. Les montants ci-dessous sont des exemples, non contractuels.":"لا يوجد اشتراك فعلي. الأسعار أدناه أمثلة غير ملزمة.","par mois · montant enregistré":"شهريًا · المبلغ المسجل","Grandissez quand le service le demande.":"توسّع عندما تتطلب الخدمة ذلك.","Choisissez une formule quand la facturation sera activée.":"اختر باقة عند تفعيل الفوترة.","Aucun paiement n’est collecté dans le MVP. Aucune offre commerciale n’est encore disponible à la souscription.":"لا تُحصّل النسخة الأولية أي مدفوعات. لا تتوفر باقات تجارية للاشتراك حاليًا.","Voir les formules de démonstration":"شاهد الباقات التوضيحية",
    "Les bonnes personnes, au bon endroit.":"الأشخاص المناسبون في المكان المناسب.","Invitez l’équipe qui fait tourner le service.":"ادعُ الفريق الذي يضمن سير الخدمة.","membre":"عضو","membres":"أعضاء","Les rôles suivent les règles d’accès de votre établissement.":"تتبع الأدوار قواعد الوصول الخاصة بفرعك.","Un lien à partager avec la personne invitée.":"رابط لمشاركته مع الزميل المدعو.","Équipe · service quotidien":"فريق · الخدمة اليومية","Gestionnaire · établissement et équipe":"مدير · الفروع والفريق","Biply ne transmet pas encore les e-mails d’invitation: copiez ce lien et envoyez-le à la personne, qui devra s’inscrire avec cette adresse.":"لا يرسل Biply دعوات البريد بعد. انسخ الرابط وأرسله للزميل، وعليه التسجيل بهذا البريد الإلكتروني.","Chaque adresse, son propre rythme.":"لكل فرع إيقاعه الخاص.","La démonstration montre une adresse. La création d’établissements demande un compte configuré.":"يعرض النموذج فرعًا واحدًا. تتطلب إضافة الفروع إعداد الحساب.","établissement":"فرع","établissements":"فروع","Commerce":"نشاط تجاري","En pause":"متوقف مؤقتًا","Type de commerce":"نوع النشاط","Chaque établissement garde sa propre file.":"لكل فرع طابوره الخاص.","Ex. Chez Yasmine · Lac":"مثال: عند ياسمين · البحيرة","Ajouter":"أضف","Type":"النوع","Nom":"الاسم","Modifications refusées. Vérifiez vos droits.":"رُفضت التغييرات. تحقّق من صلاحياتك.","Établissement non ajouté. Seuls les propriétaires et gestionnaires peuvent en créer un.":"لم تتم إضافة الفرع. يمكن للمالكين والمديرين فقط إنشاء الفروع.",
    "BIPLY · CHEZ YASMINE":"BIPLY · عند ياسمين","TUNIS":"تونس","On prépare votre commande.":"يجري تحضير طلبك.","Commande prête":"الطلب جاهز","Le bip part tout seul.":"يصدر التنبيه تلقائيًا.","4 minutes estimées":"4 دقائق تقريبًا","La file reste à jour.":"يظل الطابور محدّثًا.","Français · العربية · English":"الفرنسية · العربية · الإنجليزية","LA DÉMO, POUR DE VRAI":"عرض تفاعلي مباشر","Chez Yasmine":"عند ياسمين","Dashboard":"لوحة التحكم","En direct":"مباشر","En file":"في الطابور","Temps moyen":"متوسط الانتظار","Son prêt":"تنبيه الجاهزية","Explorer la démo":"استكشف العرض","Commencez léger. Grandissez à votre rythme.":"ابدأ بخطة بسيطة وتوسّع حسب الحاجة.",
    "Comment ça marche":"كيف يعمل","Fonctionnalités":"المزايا","Tarifs":"الأسعار","Connexion":"تسجيل الدخول","Essayer la démo":"جرّب العرض","Cuisine":"المطبخ","Vue d’ensemble":"نظرة عامة","Espace de travail":"مساحة العمل","Plus de pages":"صفحات إضافية","Mode démonstration":"وضع العرض","Administration SaaS":"إدارة المنصة",
    "LE BUZZER DIGITAL TUNISIEN":"المنبّه الرقمي التونسي","La file avance.":"الطابور يتقدّم.","Vous aussi.":"وأنت كذلك.",
    "Moins de « c’est prêt ? ». Plus de temps pour le service. Un QR code, un ticket, et vos clients savent exactement quand revenir.":"أسئلة أقلّ مثل «هل أصبح جاهزًا؟». وقت أكثر للخدمة. رمز QR واحد وتذكرة واحدة تخبران الزبون بموعد العودة.",
    "Voir la démo en direct":"شاهد العرض المباشر","Découvrir Biply":"اكتشف Biply","Sans installation. Sans compte client. Prêt pour votre prochain service.":"دون تثبيت أو حساب للزبون. جاهز لخدمتك القادمة.",
    "Un scan, et c’est parti":"امسح وابدأ","Aucun téléchargement":"دون تحميل","Statut en temps réel":"تحديث فوري",
    "Simple pour le client.":"سهل للزبون.","Clair pour l’équipe.":"واضح للفريق.",
    "Le QR code devient un petit comptoir digital: chacun suit sa commande, et votre équipe garde les mains dans le service.":"يصبح رمز QR نقطة خدمة رقمية صغيرة: يتابع كل زبون طلبه فيما يواصل فريقك العمل.",
    "Un ticket, sans friction.":"تذكرة بلا تعقيد.","La cuisine met à jour.":"المطبخ يحدّث الحالة.","Le client revient à temps.":"يعود الزبون في الوقت المناسب.",
    "Il ouvre l’appareil photo, scanne et garde son numéro. Pas d’appli, pas de mot de passe.":"يمسح الرمز بكاميرا هاتفه ويحتفظ برقم التذكرة. دون تطبيق أو كلمة مرور.","Une commande passe de la file à la préparation en un clic. Le tableau reste lisible d’un regard.":"ينتقل الطلب إلى التحضير بلمسة واحدة. تبقى القائمة واضحة بنظرة سريعة.","Au statut « prête », son téléphone sonne et l’écran TV affiche le ticket. Plus besoin de crier les numéros.":"عندما يصبح الطلب جاهزًا، يصدر هاتف الزبون تنبيهًا ويعرض التلفاز رقم التذكرة. دون نداء الأرقام.",
    "Chaque écran sert un geste simple. Rien à installer au comptoir, rien à expliquer deux fois.":"لكل شاشة وظيفة بسيطة. لا شيء لتثبيته عند نقطة الخدمة أو شرحه مرّتين.","Un ticket unique mène à une page privée, directement dans le navigateur du client.":"تفتح كل تذكرة صفحة خاصة في متصفح الزبون.","File, préparation, prêt. L’équipe fait avancer le service sur un écran pensé pour le rush.":"انتظار، تحضير، جاهز. يحرّك الفريق الطلبات على شاشة تناسب أوقات الذروة.","Alerte sonore sur la page ouverte, notification si le navigateur l’autorise. Le statut reste visible quoi qu’il arrive.":"تنبيه صوتي في الصفحة المفتوحة، وإشعار إذا سمح المتصفح. وتبقى الحالة ظاهرة دائمًا.",
    "Des exemples de formules pour le MVP. Les montants sont indicatifs, à confirmer avant toute souscription.":"نماذج باقات أولية. الأسعار تقديرية وتحتاج إلى تأكيد قبل الاشتراك.","Essentiel":"أساسي","Équipe":"الفريق","Réseau":"شبكة فروع","Un établissement · file et QR codes":"فرع واحد · طابور ورموز QR","Plusieurs postes · écran cuisine et TV":"محطات متعددة · شاشة للمطبخ والتلفاز","Plusieurs établissements · gestion centralisée":"عدة فروع · إدارة موحّدة","Tarifs de démonstration, non contractuels · TVA et modalités à confirmer.":"أسعار توضيحية غير ملزمة · الضرائب والشروط قيد التأكيد.","La démo, pour de vrai":"عرض تفاعلي","Prêt pour votre prochain service.":"جاهز لخدمتك القادمة.","Essayez le parcours complet: du QR code au bip client.":"جرّب المسار كاملًا: من مسح QR إلى تنبيه الزبون.",
    "La file en mouvement. Pas une capture.":"طابور يتحرّك، لا صورة ثابتة.","Le service, sans le bruit.":"خدمة بلا ضجيج.","Changez de vue. Faites avancer une commande et voyez le parcours côté cuisine, puis côté client.":"بدّل العرض وحرّك الطلب لترى رحلته بين المطبخ والزبون.","Tableau":"اللوحة","Client":"الزبون","Prendre la main":"جرّب بنفسك","Un QR code par commande":"رمز QR لكل طلب","Une cuisine qui sait où elle en est":"مطبخ يعرف حالة الطلبات","Un vrai signal au bon moment":"تنبيه واضح في الوقت المناسب","Des tarifs en dinars tunisiens":"الأسعار بالدينار التونسي","TND / mois":"د.ت / شهر","Sur mesure":"حسب الحاجة",
    "Votre prochaine file peut attendre moins.":"اجعل الانتظار أقصر في خدمتك القادمة.",
    "Le service, en un regard.":"خدمتك، بنظرة واحدة.","Votre file avance avec chaque commande.":"يتقدّم الطابور مع كل طلب.","Nouvelle commande":"طلب جديد","Masquer le formulaire":"إخفاء النموذج","Dans la file":"في الطابور","Prêtes à servir":"جاهزة للتسليم","Délai moyen":"متوسط الانتظار","Démo":"عرض","© 2026 Biply.tn · Pensé pour le service en Tunisie.":"© 2026 Biply.tn · صُمّم للخدمة في تونس.",
    "File des commandes":"قائمة الطلبات","En cours":"قيد التنفيذ","Prêtes":"جاهزة","Toutes":"الكل","Ajouter à la file":"أضف إلى الطابور","Nom du client":"اسم الزبون","Commande":"الطلب","Montant (TND)":"المبلغ (د.ت)","Créer le ticket":"أنشئ التذكرة","En attente":"في الانتظار","En préparation":"قيد التحضير","Prête · bip envoyé":"جاهزة · تم التنبيه","Prête":"جاهز","Récupérée":"تم الاستلام","Annulée":"ملغاة","TICKET":"التذكرة","CLIENT & COMMANDE":"الزبون والطلب","HEURE":"الوقت","STATUT":"الحالة","Actions":"الإجراءات","active(s)":"نشطة","Avancer":"تقدّم","vers":"إلى","Avancer le statut":"حدّث الحالة","Ouvrir le ticket":"افتح التذكرة","Voir le ticket":"عرض التذكرة","Filtrer la file":"تصفية الطابور","Réinitialiser":"إعادة الضبط","Rien dans cette vue. Les nouvelles commandes apparaîtront ici.":"لا شيء هنا الآن. ستظهر الطلبات الجديدة هنا.","Ex. Yasmine":"مثال: ياسمين","Ex. 2 chapatis, citronnade":"مثال: 2 شباتي وعصير ليمون","Étape initiale":"الحالة الأولى","Chaque QR code ouvre uniquement la page de son ticket. La clé client ne s’affiche qu’à la création.":"يفتح كل رمز QR صفحة تذكرته فقط. لا يظهر مفتاح الزبون إلا عند إنشاء التذكرة.","Valeur illustrative de la démo":"قيمة توضيحية للعرض","sur cet appareil":"على هذا الجهاز","en direct":"مباشر","Statut mis à jour":"تحديث الحالة","Le QR code du ticket apparaît après création.":"سيظهر رمز التذكرة بعد إنشائها.","Création…":"جارٍ الإنشاء…",
    "Le passe.":"لوحة المطبخ","Tout est là. Faites avancer la prochaine commande.":"كل الطلبات هنا. حرّك الطلب التالي.","Commencer":"ابدأ التحضير","Marquer prête":"جاهز للتسليم","Écran TV":"شاشة التلفاز","Statistiques":"الإحصائيات","Établissements":"الفروع","Abonnement":"الاشتراك","Plus":"المزيد","Aucune commande ici.":"لا توجد طلبات هنا.","Alerte prête":"تنبيه الجاهزية","Le client reçoit son signal quand vous marquez la commande comme prête.":"يتلقى الزبون تنبيهًا عندما تحدد الطلب جاهزًا.","en attente":"في الانتظار","Démo synchronisée sur cet appareil":"العرض متزامن على هذا الجهاز","Synchro Realtime activée":"المزامنة الفورية مفعّلة","Impossible d’enregistrer. Réessayez.":"تعذّر الحفظ. حاول مجددًا.","Encore un instant, Yasmine.":"لحظات يا ياسمين.","Gardez cette page ouverte. Nous vous signalerons quand revenir au comptoir.":"أبقِ الصفحة مفتوحة. سنخبرك بموعد العودة إلى نقطة الاستلام.","Vérification du ticket…":"يجري التحقق من التذكرة…","Ce ticket est introuvable ou son lien n’est plus valide.":"التذكرة غير موجودة أو انتهت صلاحية الرابط.","Alerte sonore activée":"تم تفعيل التنبيه الصوتي","Notifications activées":"تم تفعيل الإشعارات","Ticket créé":"تم إنشاء التذكرة","Le client garde ce lien ouvert jusqu’au bip.":"أبقِ الرابط مفتوحًا حتى يصدر التنبيه.","Copier le lien":"انسخ الرابط","Réessayez.":"حاول مجددًا.","À récupérer":"جاهز للاستلام","C’est prêt.":"طلبك جاهز.","Ouvrir le passe":"افتح لوحة المطبخ",
    "Votre ticket":"تذكرتك","Votre commande est prête.":"طلبك جاهز.","Votre commande est en préparation.":"يجري تحضير طلبك.","Votre place est gardée. Vous pouvez patienter tranquillement.":"مكانك محفوظ. انتظر براحة.","Tester et activer le son":"اختبر الصوت وفعّله","Autoriser les notifications":"السماح بالإشعارات","sans compte client":"دون حساب للزبون",
  },
};

const extraTranslations: Record<"en" | "ar", Record<string, string>> = {
  en: {
    "Caisse":"Cashier","Commandes":"Orders","Catalogue":"Catalog","Catégories du catalogue":"Catalog categories","Menus":"Meal deals","Sandwichs":"Sandwiches","Accompagnements":"Sides","Boissons":"Drinks","Panier":"Basket","article":"item","articles":"items","Retirer":"Remove","Comptoir":"Counter","Total":"Total",
    "Ajoutez les articles, puis remettez le ticket QR au client.":"Add items, then hand the QR ticket to the customer.","Aucun article dans cette catégorie.":"There are no items in this category.","Sélectionnez un article pour commencer.":"Select an item to start.","Nom du client (facultatif)":"Customer name (optional)","Enregistrer la commande":"Save order","Impossible de charger le catalogue.":"Could not load the catalog.","Gérer le catalogue":"Manage catalog","Article":"Item","Nouvel article":"New item","Catégorie":"Category","Prix (TND)":"Price (TND)","Article enregistré.":"Item saved.","Vérifiez le nom, la catégorie et le prix.":"Check the name, category and price.","Vérifiez les articles, les quantités et les prix du catalogue.":"Check the catalog items, quantities and prices.","La commande n’a pas pu être créée.":"Could not create the order.",
    "Ticket client":"Customer ticket","Votre commande":"Your order","Imprimer":"Print","Lien copié":"Link copied","QR indisponible. Ouvrez le ticket avec le lien.":"QR unavailable. Use the link to open the ticket.","Copie indisponible. Ouvrez le ticket avec le lien.":"Copy unavailable. Use the link to open the ticket.","Préparez les commandes et appelez les clients au retrait.":"Prepare orders and call customers for pickup.","Remettre la commande":"Hand over order","Commandes prêtes":"Orders ready","Rendez-vous au comptoir quand votre numéro s’affiche.":"Head to the counter when your number appears.","Numéros à retirer":"Numbers ready for pickup","Les commandes prêtes s’afficheront ici.":"Ready orders will appear here.",
    "Scannez avec l’appareil photo pour suivre la commande.":"Scan with your camera to follow the order.","QR code du ticket client":"Customer ticket QR code","Démonstration interactive de Biply":"Biply interactive demo","Choisir la démonstration":"Choose a demo view",
    "Le rythme de la semaine.":"This week’s rhythm.","7 jours glissants":"Last 7 days","Chiffres issus des trois tickets de démonstration. Ils ne représentent pas une activité réelle.":"These figures use three demo tickets and do not represent real activity.","Commandes par jour":"Orders per day","Nombre de tickets créés · heure de Tunis":"Tickets created · Tunis time","Temps de préparation":"Preparation time","De la création au statut « prête ».":"From creation to ready.","commande":"order","commandes":"orders","suivie":"tracked","suivies":"tracked","min":"min","Les délais apparaîtront quand des commandes passeront au statut « prête ».":"Preparation times will appear once orders reach ready status.",
    "Le service garde son rythme.":"Service keeps its rhythm.","Fait pour les commerces tunisiens.":"Made for Tunisian businesses.","Créez votre compte avec l’adresse qui a reçu l’invitation.":"Create your account using the invited email address.","Votre établissement, sa première file et ses QR codes.":"Your business, its first queue, and its QR tickets.","E-mail":"Email","Ex. Yasmine Ben Ali":"e.g. Yasmine Ben Ali","Ex. Chez Yasmine":"e.g. Chez Yasmine","vous@exemple.tn":"you@example.tn","8 caractères minimum":"At least 8 characters","L’authentification est prête, mais Supabase n’est pas configuré. Ajoutez les clés du projet dans .env.local.":"Authentication is ready, but Supabase is not configured. Add the project keys to .env.local.","Connexion impossible. Réessayez.":"Could not sign in. Try again.","L’inscription demande une confirmation par e-mail sur un projet Supabase configuré. Conditions d’utilisation à finaliser avant le lancement commercial.":"Sign-up needs email confirmation on a configured Supabase project. Terms of service must be finalized before commercial launch.","Vous avez déjà un espace ?":"Already have a workspace?","Pas encore d’espace ?":"New to Biply?","Un instant…":"One moment…",
    "LE CLIENT SCANNE":"CUSTOMER SCANS","L’ÉQUIPE AVANCE":"THE TEAM MOVES IT","BIPLY PRÉVIENT":"BIPLY LETS THEM KNOW",
    "Vous êtes dans la démo. Les changements restent sur cet appareil.":"You’re in the demo. Changes stay on this device.","Créer mon espace":"Create my workspace",
    "Ticket créé":"Ticket created","Le client garde ce lien ouvert jusqu’au bip.":"The customer keeps this link open until the buzzer.","Copier le lien":"Copy link","Voir le ticket":"View ticket","Fermer":"Close",
    "Le passe.":"Kitchen board","Tout est là. Faites avancer la prochaine commande.":"It’s all here. Move the next order along.","Démo synchronisée sur cet appareil":"Demo synced on this device","Synchro Realtime activée":"Realtime sync is on","Aucune commande ici.":"No orders here.","Alerte prête":"Ready alert","Le client reçoit son signal quand vous marquez la commande comme prête.":"The customer gets a signal when you mark the order ready.","en attente":"waiting","Impossible d’enregistrer. Réessayez.":"Could not save. Try again.",
    "Gardez cette page ouverte. Nous vous signalerons quand revenir au comptoir.":"Keep this page open. We’ll let you know when to return to the counter.","Vérification du ticket…":"Checking ticket…","Ce ticket est introuvable ou son lien n’est plus valide.":"This ticket could not be found or the link has expired.","Alerte sonore activée":"Sound alert enabled","Notifications activées":"Notifications enabled","À récupérer":"Ready for pickup","C’est prêt.":"Ready for pickup.",
    "Ouvrir le passe":"Open kitchen board","À confirmer avant toute souscription.":"Must be confirmed before subscribing.","Des exemples de formules":"Example plans","Rien à payer":"Nothing to pay",
    "Membres de l’espace":"Workspace members","Inviter un membre":"Invite a teammate","Adresse e-mail":"Email address","Rôle":"Role","Propriétaire":"Owner","Gestionnaire":"Manager","Équipe":"Staff","Créer un lien":"Create invite link","Copier l’invitation":"Copy invite","Lien actif pendant 7 jours":"Link active for 7 days","Votre équipe apparaîtra ici après son inscription.":"Your team will appear here after joining.","Gestion des invitations disponible une fois Supabase configuré.":"Invitations are available once Supabase is configured.",
    "Chaque adresse, son propre rythme.":"Each location, its own rhythm.","Organisez plusieurs établissements depuis le même espace.":"Manage multiple locations from one workspace.","Ajouter une adresse":"Add a location","Accepter les commandes":"Accept orders","Enregistrer":"Save","Nouvel établissement ajouté.":"Location added.","Établissement mis à jour.":"Location updated.","Station de lavage":"Car wash","Autre commerce":"Other business","Fuseau horaire":"Time zone",
    "Formule actuelle":"Current plan","Période de découverte":"Trial period","Actif":"Active","Aucun paiement n’est collecté dans le MVP.":"The MVP does not collect payments.","Bientôt disponible":"Coming soon","Tickets créés":"Tickets created","Prêtes ou récupérées":"Ready or picked up","Délai prêt moyen":"Average time to ready","Un aperçu des sept derniers jours dans cet établissement.":"A seven-day snapshot for this location.",
    "Ouvrir mon espace":"Create workspace","Rejoindre l’équipe":"Join the team","Content de vous revoir.":"Welcome back.","Votre nom":"Your name","Nom de l’établissement":"Business name","Mot de passe":"Password","Me connecter":"Sign in","Créer un compte":"Create account","Retour au site":"Back to the site","Vérifiez votre e-mail pour confirmer l’accès. Votre espace sera créé à la première connexion.":"Check your email to confirm access. Your workspace is ready after you sign in.","Connectez-vous à l’espace de votre établissement.":"Sign in to your business workspace.","Une file claire pour l’équipe. Une attente plus simple pour le client.":"A clear queue for your team. An easier wait for your customers.",
  },
  ar: {
    "Caisse":"الصندوق","Commandes":"الطلبات","Catalogue":"قائمة المنتجات","Catégories du catalogue":"فئات المنتجات","Menus":"وجبات","Sandwichs":"شطائر","Accompagnements":"أطباق جانبية","Boissons":"مشروبات","Panier":"السلة","article":"صنف","articles":"أصناف","Retirer":"إزالة","Comptoir":"نقطة الخدمة","Total":"المجموع",
    "Ajoutez les articles, puis remettez le ticket QR au client.":"أضف الأصناف ثم سلّم تذكرة QR للزبون.","Aucun article dans cette catégorie.":"لا توجد أصناف في هذه الفئة.","Sélectionnez un article pour commencer.":"اختر صنفًا للبدء.","Nom du client (facultatif)":"اسم الزبون (اختياري)","Enregistrer la commande":"احفظ الطلب","Impossible de charger le catalogue.":"تعذّر تحميل قائمة المنتجات.","Gérer le catalogue":"إدارة المنتجات","Article":"الصنف","Nouvel article":"صنف جديد","Catégorie":"الفئة","Prix (TND)":"السعر (د.ت)","Article enregistré.":"تم حفظ الصنف.","Vérifiez le nom, la catégorie et le prix.":"تحقّق من الاسم والفئة والسعر.","Vérifiez les articles, les quantités et les prix du catalogue.":"تحقّق من الأصناف والكميات والأسعار.","La commande n’a pas pu être créée.":"تعذّر إنشاء الطلب.",
    "Ticket client":"تذكرة الزبون","Votre commande":"طلبك","Imprimer":"طباعة","Lien copié":"تم نسخ الرابط","QR indisponible. Ouvrez le ticket avec le lien.":"رمز QR غير متاح. افتح التذكرة بالرابط.","Copie indisponible. Ouvrez le ticket avec le lien.":"تعذّر النسخ. افتح التذكرة بالرابط.","Préparez les commandes et appelez les clients au retrait.":"حضّر الطلبات ونادِ الزبائن عند الجاهزية.","Remettre la commande":"سلّم الطلب","Commandes prêtes":"الطلبات الجاهزة","Rendez-vous au comptoir quand votre numéro s’affiche.":"توجّه إلى نقطة الاستلام عند ظهور رقمك.","Numéros à retirer":"أرقام جاهزة للاستلام","Les commandes prêtes s’afficheront ici.":"ستظهر الطلبات الجاهزة هنا.",
    "Scannez avec l’appareil photo pour suivre la commande.":"امسح الرمز بكاميرا هاتفك لمتابعة الطلب.","QR code du ticket client":"رمز QR الخاص بتذكرة الزبون","Démonstration interactive de Biply":"عرض Biply التفاعلي","Choisir la démonstration":"اختر شاشة العرض",
    "Le rythme de la semaine.":"إيقاع هذا الأسبوع.","7 jours glissants":"آخر 7 أيام","Chiffres issus des trois tickets de démonstration. Ils ne représentent pas une activité réelle.":"تستند هذه الأرقام إلى ثلاث تذاكر تجريبية ولا تمثل نشاطًا حقيقيًا.","Commandes par jour":"الطلبات يوميًا","Nombre de tickets créés · heure de Tunis":"التذاكر المنشأة · توقيت تونس","Temps de préparation":"وقت التحضير","De la création au statut « prête ».":"من إنشاء الطلب حتى يصبح جاهزًا.","commande":"طلب","commandes":"طلبات","suivie":"تم تتبعه","suivies":"تم تتبعها","min":"دقيقة","Les délais apparaîtront quand des commandes passeront au statut « prête ».":"ستظهر أوقات التحضير عند وصول الطلبات إلى حالة الجاهزية.",
    "Le service garde son rythme.":"تحافظ الخدمة على إيقاعها.","Fait pour les commerces tunisiens.":"صُمّم للأنشطة التجارية التونسية.","Créez votre compte avec l’adresse qui a reçu l’invitation.":"أنشئ حسابك باستخدام البريد الإلكتروني الذي تلقّى الدعوة.","Votre établissement, sa première file et ses QR codes.":"نشاطك وطابوره الأول ورموز QR الخاصة به.","E-mail":"البريد الإلكتروني","Ex. Yasmine Ben Ali":"مثال: ياسمين بن علي","Ex. Chez Yasmine":"مثال: عند ياسمين","vous@exemple.tn":"you@example.tn","8 caractères minimum":"8 أحرف على الأقل","L’authentification est prête, mais Supabase n’est pas configuré. Ajoutez les clés du projet dans .env.local.":"تسجيل الدخول جاهز، لكن Supabase غير مُعدّ. أضف مفاتيح المشروع إلى .env.local.","Connexion impossible. Réessayez.":"تعذّر تسجيل الدخول. حاول مجددًا.","L’inscription demande une confirmation par e-mail sur un projet Supabase configuré. Conditions d’utilisation à finaliser avant le lancement commercial.":"يتطلب التسجيل تأكيد البريد الإلكتروني على مشروع Supabase مُعدّ. يجب إتمام شروط الاستخدام قبل الإطلاق التجاري.","Vous avez déjà un espace ?":"لديك مساحة بالفعل؟","Pas encore d’espace ?":"ليس لديك مساحة بعد؟","Un instant…":"لحظة…",
    "LE CLIENT SCANNE":"يمسح الزبون الرمز","L’ÉQUIPE AVANCE":"يحرّك الفريق الطلب","BIPLY PRÉVIENT":"ينبّه Biply الزبون",
    "Vous êtes dans la démo. Les changements restent sur cet appareil.":"أنت في وضع العرض. تبقى التغييرات على هذا الجهاز.","Créer mon espace":"أنشئ مساحتي",
    "Ticket créé":"تم إنشاء التذكرة","Le client garde ce lien ouvert jusqu’au bip.":"أبقِ الرابط مفتوحًا حتى يصدر التنبيه.","Copier le lien":"انسخ الرابط","Voir le ticket":"عرض التذكرة","Fermer":"إغلاق",
    "Le passe.":"لوحة المطبخ","Tout est là. Faites avancer la prochaine commande.":"كل الطلبات هنا. حرّك الطلب التالي.","Démo synchronisée sur cet appareil":"العرض متزامن على هذا الجهاز","Synchro Realtime activée":"المزامنة الفورية مفعّلة","Aucune commande ici.":"لا توجد طلبات هنا.","Alerte prête":"تنبيه الجاهزية","Le client reçoit son signal quand vous marquez la commande comme prête.":"يتلقى الزبون تنبيهًا عندما تحدد الطلب جاهزًا.","en attente":"في الانتظار","Impossible d’enregistrer. Réessayez.":"تعذّر الحفظ. حاول مجددًا.",
    "Gardez cette page ouverte. Nous vous signalerons quand revenir au comptoir.":"أبقِ الصفحة مفتوحة. سنخبرك بموعد العودة إلى نقطة الاستلام.","Vérification du ticket…":"يجري التحقق من التذكرة…","Ce ticket est introuvable ou son lien n’est plus valide.":"التذكرة غير موجودة أو انتهت صلاحية الرابط.","Alerte sonore activée":"تم تفعيل التنبيه الصوتي","Notifications activées":"تم تفعيل الإشعارات","À récupérer":"جاهز للاستلام","C’est prêt.":"طلبك جاهز.",
    "Ouvrir le passe":"افتح لوحة المطبخ","Des exemples de formules":"نماذج باقات","Rien à payer":"دون دفع",
    "Membres de l’espace":"أعضاء مساحة العمل","Inviter un membre":"ادعُ زميلًا","Adresse e-mail":"البريد الإلكتروني","Rôle":"الدور","Propriétaire":"المالك","Gestionnaire":"مدير","Équipe":"الفريق","Créer un lien":"أنشئ رابط دعوة","Copier l’invitation":"انسخ الدعوة","Lien actif pendant 7 jours":"الرابط صالح لمدة 7 أيام","Votre équipe apparaîtra ici après son inscription.":"سيظهر فريقك هنا بعد انضمامه.","Gestion des invitations disponible une fois Supabase configuré.":"تتوفر الدعوات بعد إعداد Supabase.",
    "Chaque adresse, son propre rythme.":"لكل فرع إيقاعه الخاص.","Organisez plusieurs établissements depuis le même espace.":"أدر عدة فروع من مساحة واحدة.","Ajouter une adresse":"أضف فرعًا","Accepter les commandes":"استقبال الطلبات","Enregistrer":"حفظ","Nouvel établissement ajouté.":"تمت إضافة الفرع.","Établissement mis à jour.":"تم تحديث الفرع.","Station de lavage":"مغسلة سيارات","Autre commerce":"نشاط آخر","Fuseau horaire":"المنطقة الزمنية",
    "Formule actuelle":"الباقة الحالية","Période de découverte":"فترة تجريبية","Actif":"نشط","Aucun paiement n’est collecté dans le MVP.":"لا تُحصّل أي مدفوعات في النسخة الأولية.","Bientôt disponible":"قريبًا","Tickets créés":"التذاكر المنشأة","Prêtes ou récupérées":"جاهزة أو مستلمة","Délai prêt moyen":"متوسط وقت الجاهزية","Un aperçu des sept derniers jours dans cet établissement.":"ملخص الأيام السبعة الماضية لهذا الفرع.",
    "Ouvrir mon espace":"أنشئ مساحة العمل","Rejoindre l’équipe":"انضم إلى الفريق","Content de vous revoir.":"سعداء بعودتك.","Votre nom":"اسمك","Nom de l’établissement":"اسم النشاط","Mot de passe":"كلمة المرور","Me connecter":"تسجيل الدخول","Créer un compte":"إنشاء حساب","Retour au site":"العودة إلى الموقع","Connectez-vous à l’espace de votre établissement.":"سجّل الدخول إلى مساحة نشاطك.","Une file claire pour l’équipe. Une attente plus simple pour le client.":"طابور واضح للفريق وانتظار أسهل للزبائن.",
  },
};

const siteTranslations: Record<"en" | "ar", Record<string, string>> = {
  en: {
    "Langue": "Language",
    "Biply, accueil": "Biply, home",
    "Navigation principale": "Main navigation",
    "Menu": "Menu",
    "Voir le panier": "View basket",
    "Choisir un statut": "Choose an order status",
    "Commande introuvable ou accès refusé.": "Order not found or access denied.",
    "Mise à jour non enregistrée. Vérifiez la connexion.": "Update could not be saved. Check your connection.",
    "Vérifiez le nom, la commande et le montant.": "Check the name, order and amount.",
    "Une erreur est survenue. Réessayez.": "Something went wrong. Try again.",
    "Vérifiez votre connexion et réessayez.": "Check your connection and try again.",
    "Saisie manuelle": "Manual entry",
    "Aucune commande terminée.": "No completed orders.",
    "Terminées": "Completed",
    "Articles à préparer": "Items to prepare",
    "Ouvrir la cuisine": "Open the kitchen",
    "Voir le mot de passe": "Show password",
    "Masquer le mot de passe": "Hide password",
    "La connexion est indisponible en mode démo.": "Sign-in is unavailable in demo mode.",
    "Identifiants incorrects.": "Incorrect email or password.",
    "Confirmez votre adresse e-mail pour vous connecter.": "Confirm your email address to sign in.",
    "Cet e-mail est déjà utilisé.": "This email address is already in use.",
    "On garde une place pour vous.": "You’re invited to join.",
    "Cette invitation ouvre l’accès à l’espace d’un établissement sur Biply.": "This invitation gives you access to a Biply workspace.",
    "Invitation invalide, expirée ou adressée à une autre adresse e-mail.": "This invitation is invalid, expired or addressed to a different email address.",
    "Bienvenue dans l’équipe. Votre accès est activé.": "Welcome to the team. Your access is active.",
    "Accepter l’invitation": "Accept invitation",
    "Déjà un compte ? Connectez-vous": "Already have an account? Sign in",
    "Vérification…": "Checking…",
    "La connexion à Biply est indisponible.": "Biply sign-in is unavailable.",
    "Les établissements sur Biply.": "Businesses on Biply.",
    "Vue d’ensemble SaaS réservée à l’administration de la plateforme.": "Platform overview for administrators.",
    "Administration": "Administration",
    "Espaces": "Workspaces",
    "Collaborateurs": "Team members",
    "Espaces récents": "Recent workspaces",
    "Seules les données de compte et d’abonnement sont listées ici.": "This list shows account and subscription data.",
    "Aucun espace créé pour le moment.": "No workspaces yet.",
    "Le rôle d’administration se confère côté base de données à un opérateur de confiance. Il ne peut pas être activé depuis le navigateur.": "Database operators grant platform access to trusted administrators.",
    "Sans formule": "No plan",
    "Paiement à vérifier": "Payment due",
    "Résilié": "Cancelled",
    "À finaliser": "Incomplete",
    "Plusieurs postes · cuisine et écran TV": "Multiple stations · kitchen and TV screen",
    "Plusieurs établissements · gestion partagée": "Multiple locations · shared management",
    "Elle apparaîtra dans votre espace partagé.": "It will appear in your shared workspace.",
    "Enregistrement…": "Saving…",
    "Restaurant": "Restaurant",
    "Fast-food": "Fast food",
    "Café": "Café",
    "Garage": "Garage",
    "Restaurant · démo": "Restaurant · demo",
    "Propriétaire · démo": "Owner · demo",
    "Équipe · exemple": "Staff · example",
    "Membre Biply": "Biply member",
    "Vérifiez les champs de la commande.": "Check the order fields.",
    "Impossible de créer l’invitation.": "Could not create the invitation.",
    "Vérifiez les champs de l’invitation.": "Check the invitation fields.",
    "Réessayez, ce numéro vient d’être pris.": "Try again. That number was just taken.",
    "Vérifiez votre connexion.": "Check your connection.",
    "Menu chapati": "Chapati meal",
    "Menu makloub": "Makloub meal",
    "Menu burger": "Burger meal",
    "Chapati tunisien": "Tunisian chapati",
    "Makloub poulet": "Chicken makloub",
    "Cheeseburger": "Cheeseburger",
    "Frites maison": "House fries",
    "Salade méchouia": "Mechouia salad",
    "Citronnade": "Lemonade",
    "Eau minérale": "Mineral water",
  },
  ar: {
    "Langue": "اللغة",
    "Biply, accueil": "Biply، الصفحة الرئيسية",
    "Navigation principale": "التنقل الرئيسي",
    "Menu": "القائمة",
    "Voir le panier": "اعرض السلة",
    "Choisir un statut": "اختر حالة الطلب",
    "Commande introuvable ou accès refusé.": "لم يُعثر على الطلب أو لا تملك صلاحية الوصول.",
    "Mise à jour non enregistrée. Vérifiez la connexion.": "لم يُحفظ التحديث. تحقّق من الاتصال.",
    "Vérifiez le nom, la commande et le montant.": "تحقّق من الاسم والطلب والمبلغ.",
    "Une erreur est survenue. Réessayez.": "حدث خطأ. حاول مجددًا.",
    "Vérifiez votre connexion et réessayez.": "تحقّق من اتصالك وحاول مجددًا.",
    "Saisie manuelle": "إدخال يدوي",
    "Aucune commande terminée.": "لا توجد طلبات مكتملة.",
    "Terminées": "مكتملة",
    "Articles à préparer": "الأصناف المطلوب تحضيرها",
    "Ouvrir la cuisine": "افتح لوحة المطبخ",
    "Voir le mot de passe": "أظهر كلمة المرور",
    "Masquer le mot de passe": "أخفِ كلمة المرور",
    "La connexion est indisponible en mode démo.": "تسجيل الدخول غير متاح في وضع العرض.",
    "Identifiants incorrects.": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    "Confirmez votre adresse e-mail pour vous connecter.": "أكّد بريدك الإلكتروني لتسجيل الدخول.",
    "Cet e-mail est déjà utilisé.": "هذا البريد الإلكتروني مستخدم بالفعل.",
    "On garde une place pour vous.": "أنت مدعو للانضمام.",
    "Cette invitation ouvre l’accès à l’espace d’un établissement sur Biply.": "تمنحك هذه الدعوة الوصول إلى مساحة عمل على Biply.",
    "Invitation invalide, expirée ou adressée à une autre adresse e-mail.": "الدعوة غير صالحة أو منتهية أو موجهة لبريد إلكتروني آخر.",
    "Bienvenue dans l’équipe. Votre accès est activé.": "أهلًا بك في الفريق. تم تفعيل وصولك.",
    "Accepter l’invitation": "اقبل الدعوة",
    "Déjà un compte ? Connectez-vous": "لديك حساب؟ سجّل الدخول",
    "Vérification…": "جارٍ التحقق…",
    "La connexion à Biply est indisponible.": "تسجيل الدخول إلى Biply غير متاح.",
    "Les établissements sur Biply.": "الأنشطة التجارية على Biply.",
    "Vue d’ensemble SaaS réservée à l’administration de la plateforme.": "نظرة عامة مخصصة لمسؤولي المنصة.",
    "Administration": "الإدارة",
    "Espaces": "مساحات العمل",
    "Collaborateurs": "أعضاء الفرق",
    "Espaces récents": "مساحات العمل الحديثة",
    "Seules les données de compte et d’abonnement sont listées ici.": "تعرض القائمة بيانات الحساب والاشتراك.",
    "Aucun espace créé pour le moment.": "لا توجد مساحات عمل حتى الآن.",
    "Le rôle d’administration se confère côté base de données à un opérateur de confiance. Il ne peut pas être activé depuis le navigateur.": "يمنح مشغّلو قاعدة البيانات صلاحية إدارة المنصة للمسؤولين الموثوق بهم.",
    "Sans formule": "دون باقة",
    "Paiement à vérifier": "دفعة مستحقة",
    "Résilié": "ملغى",
    "À finaliser": "غير مكتمل",
    "Plusieurs postes · cuisine et écran TV": "محطات متعددة · شاشة للمطبخ والتلفاز",
    "Plusieurs établissements · gestion partagée": "عدة فروع · إدارة مشتركة",
    "Elle apparaîtra dans votre espace partagé.": "سيظهر الفرع في مساحة العمل المشتركة.",
    "Enregistrement…": "جارٍ الحفظ…",
    "Restaurant": "مطعم",
    "Fast-food": "وجبات سريعة",
    "Café": "مقهى",
    "Garage": "ورشة سيارات",
    "Restaurant · démo": "مطعم · عرض",
    "Propriétaire · démo": "مالك · عرض",
    "Équipe · exemple": "فريق · مثال",
    "Membre Biply": "عضو Biply",
    "Vérifiez les champs de la commande.": "تحقّق من حقول الطلب.",
    "Impossible de créer l’invitation.": "تعذّر إنشاء الدعوة.",
    "Vérifiez les champs de l’invitation.": "تحقّق من حقول الدعوة.",
    "Réessayez, ce numéro vient d’être pris.": "حاول مجددًا. استُخدم هذا الرقم للتو.",
    "Vérifiez votre connexion.": "تحقّق من اتصالك.",
    "Menu chapati": "وجبة شباتي",
    "Menu makloub": "وجبة مقلوب",
    "Menu burger": "وجبة برغر",
    "Chapati tunisien": "شباتي تونسي",
    "Makloub poulet": "مقلوب بالدجاج",
    "Cheeseburger": "برغر بالجبن",
    "Frites maison": "بطاطا مقلية",
    "Salade méchouia": "سلطة مشوية",
    "Citronnade": "عصير ليمون",
    "Eau minérale": "مياه معدنية",
    "Vérifiez votre e-mail pour confirmer l’accès. Votre espace sera créé à la première connexion.": "تحقّق من بريدك لتأكيد الوصول. ستُنشأ مساحة عملك عند تسجيل الدخول لأول مرة.",
  },
};

const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void; t: (text: string) => string }>({
  locale: defaultLocale, setLocale: () => undefined, t: (value) => value,
});

function applyLocale(locale: Locale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = localeDirection(locale);
}

function saveLocaleCookie(locale: Locale) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${localeCookie}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function LocaleProvider({ children, initialLocale }: { children: ReactNode; initialLocale: Locale }) {
  const [locale, updateLocale] = useState(initialLocale);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== LOCALE_KEY || !isLocale(event.newValue)) return;
      applyLocale(event.newValue);
      updateLocale(event.newValue);
    }
    const legacy = window.setTimeout(() => {
      if (document.cookie.split(";").some((part) => part.trim().startsWith(`${localeCookie}=`))) return;
      try {
        const saved = localStorage.getItem(LOCALE_KEY);
        if (isLocale(saved)) {
          saveLocaleCookie(saved);
          applyLocale(saved);
          updateLocale(saved);
        }
      } catch { /* The server locale also works when storage is disabled. */ }
    }, 0);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(legacy);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function setLocale(next: Locale) {
    applyLocale(next);
    updateLocale(next);
    try { saveLocaleCookie(next); } catch { /* Session still switches language. */ }
    try { localStorage.setItem(LOCALE_KEY, next); } catch { /* Cross-tab sync is optional. */ }
  }
  function t(value: string) {
    if (locale === "fr") return value;
    const language = locale === "aeb" ? "ar" : locale;
    const fallback = siteTranslations[language][value] ?? translations[language][value] ?? extraTranslations[language][value] ?? value;
    return locale === "aeb" ? (tunisianCopy[value] ?? fallback) : fallback;
  }
  return <LocaleContext.Provider value={{ locale, setLocale, t }}>{children}</LocaleContext.Provider>;
}

export function useLocale() { return useContext(LocaleContext); }

export function Translated({ text }: { text: string }) { const { t } = useLocale(); return <>{t(text)}</>; }

export function LocalDate({ value, short = false }: { value: string; short?: boolean }) {
  const { locale } = useLocale();
  const options: Intl.DateTimeFormatOptions = short ? { weekday: "short", day: "numeric" } : { dateStyle: "medium" };
  return <time dateTime={value}>{new Intl.DateTimeFormat(markets[locale], { ...options, timeZone: "Africa/Tunis" }).format(new Date(value))}</time>;
}

export function LocalAmount({ amount }: { amount: number }) {
  const { locale } = useLocale();
  return <bdi>{formatMillimes(Math.round(amount * 1000), markets[locale])}</bdi>;
}

export function LocaleSwitcher() {
  const { locale, setLocale, t } = useLocale();
  const names: Record<Locale, string> = { fr: "Français", en: "English", ar: "العربية", aeb: "تونسي" };
  return (
    <label className="locale-switch">
      <Globe2 size={17} aria-hidden="true" />
      <select aria-label={t("Langue")} value={locale} onChange={(event) => {
        if (isLocale(event.target.value)) setLocale(event.target.value);
      }}>
        {locales.map((value) => <option lang={value} key={value} value={value}>{names[value]}</option>)}
      </select>
    </label>
  );
}
