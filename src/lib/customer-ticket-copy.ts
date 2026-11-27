import type { Locale } from "@/lib/locale";
import type { QueueStatus } from "@/lib/queue";

type StatusCopy = { title: string; description?: string };
type TicketCopy = Record<QueueStatus | "loading" | "missing" | "connection", StatusCopy> & {
  orderNumber: string;
  progress: string;
  steps: [string, string, string];
  pickup: string;
  keepOpen: string;
  enableSound: string;
  soundOn: string;
  soundError: string;
  enableNotifications: string;
  notificationsOn: string;
  notificationsDenied: string;
  notificationError: string;
  stale: string;
  retry: string;
  rescan: string;
};

export const customerTicketCopy: Record<Locale, TicketCopy> = {
  fr: {
    orderNumber: "Commande n°",
    waiting: { title: "Commande reçue", description: "Votre commande a bien été enregistrée." },
    preparing: { title: "En préparation", description: "L’équipe prépare votre commande." },
    ready: { title: "Votre commande est prête !" },
    picked_up: { title: "Commande récupérée", description: "Merci et à bientôt !" },
    cancelled: { title: "Commande annulée", description: "Adressez-vous à l’équipe au comptoir si vous avez une question." },
    loading: { title: "Vérification du ticket…" },
    missing: { title: "Ticket introuvable" },
    connection: { title: "Connexion interrompue", description: "Vérifiez votre connexion pour retrouver votre commande." },
    progress: "Avancement de la commande",
    steps: ["Commande reçue", "En préparation", "Prête"],
    pickup: "Rendez-vous au comptoir pour récupérer votre commande.",
    keepOpen: "Gardez cette page ouverte pour recevoir le bip.",
    enableSound: "Activer le son",
    soundOn: "Son activé",
    soundError: "Le son n’a pas pu être activé sur ce navigateur.",
    enableNotifications: "Autoriser les notifications",
    notificationsOn: "Notifications autorisées",
    notificationsDenied: "Les notifications sont bloquées dans votre navigateur.",
    notificationError: "Votre navigateur n’a pas pu afficher la notification.",
    stale: "Connexion interrompue. Dernier statut connu.",
    retry: "Réessayer",
    rescan: "Scannez à nouveau le QR code sur votre ticket ou demandez de l’aide au comptoir.",
  },
  en: {
    orderNumber: "Order number",
    waiting: { title: "Order received", description: "Your order has been received." },
    preparing: { title: "Being prepared", description: "The team is preparing your order." },
    ready: { title: "Your order is ready!" },
    picked_up: { title: "Order picked up", description: "Thanks, and see you soon!" },
    cancelled: { title: "Order cancelled", description: "Ask the team at the counter if you have a question." },
    loading: { title: "Checking your ticket…" },
    missing: { title: "Ticket not found" },
    connection: { title: "Connection interrupted", description: "Check your connection to see your order." },
    progress: "Order progress",
    steps: ["Order received", "Being prepared", "Ready"],
    pickup: "Head to the counter to pick up your order.",
    keepOpen: "Keep this page open to hear the buzzer.",
    enableSound: "Enable sound",
    soundOn: "Sound on",
    soundError: "Sound could not be enabled in this browser.",
    enableNotifications: "Allow notifications",
    notificationsOn: "Notifications allowed",
    notificationsDenied: "Notifications are blocked in your browser.",
    notificationError: "Your browser could not show the notification.",
    stale: "Connection interrupted. Showing the last known status.",
    retry: "Try again",
    rescan: "Scan the QR code on your ticket again, or ask for help at the counter.",
  },
  ar: {
    orderNumber: "رقم الطلب",
    waiting: { title: "تم استلام طلبك", description: "تم تسجيل طلبك بنجاح." },
    preparing: { title: "قيد التحضير", description: "يحضّر الفريق طلبك الآن." },
    ready: { title: "طلبك جاهز!" },
    picked_up: { title: "تم تسليم الطلب", description: "شكرًا وإلى اللقاء!" },
    cancelled: { title: "أُلغي الطلب", description: "اسأل الفريق عند نقطة الاستلام إذا كان لديك سؤال." },
    loading: { title: "جارٍ التحقق من التذكرة…" },
    missing: { title: "لم نعثر على التذكرة" },
    connection: { title: "انقطع الاتصال", description: "تحقّق من اتصالك للاطلاع على طلبك." },
    progress: "مراحل الطلب",
    steps: ["تم استلام الطلب", "قيد التحضير", "جاهز"],
    pickup: "توجّه إلى نقطة الاستلام لتسلّم طلبك.",
    keepOpen: "أبقِ هذه الصفحة مفتوحة لسماع التنبيه.",
    enableSound: "فعّل الصوت",
    soundOn: "الصوت مفعّل",
    soundError: "تعذّر تفعيل الصوت في هذا المتصفح.",
    enableNotifications: "اسمح بالإشعارات",
    notificationsOn: "الإشعارات مسموح بها",
    notificationsDenied: "الإشعارات محظورة في متصفحك.",
    notificationError: "تعذّر عرض الإشعار في متصفحك.",
    stale: "انقطع الاتصال. نعرض آخر حالة معروفة.",
    retry: "حاول مجددًا",
    rescan: "امسح رمز QR على تذكرتك مجددًا أو اطلب المساعدة عند نقطة الاستلام.",
  },
  aeb: {
    orderNumber: "نمرة الكوموند",
    waiting: { title: "كوموندتك وصلتنا", description: "سجّلنا كوموندتك. توّا نحضّروها." },
    preparing: { title: "نحضّروا في كوموندتك", description: "الفريق قاعد يحضّر في كوموندتك." },
    ready: { title: "كوموندتك حاضرة!" },
    picked_up: { title: "خذيت كوموندتك", description: "بالشفاء! نستنّاو فيك مرّة أخرى." },
    cancelled: { title: "الكوموند تلغات", description: "كان عندك سؤال، اسأل الفريق في الكونتوار." },
    loading: { title: "قاعدين نثبّتوا في التيكي…" },
    missing: { title: "ما لقيناش التيكي" },
    connection: { title: "الكونكسيون تقصّت", description: "ثبّت في الكونكسيون باش تتابع كوموندتك." },
    progress: "وين وصلت الكوموند",
    steps: ["وصلتنا", "قاعدين نحضّروا", "حاضرة"],
    pickup: "امشي للكونتوار باش تاخو كوموندتك.",
    keepOpen: "خلّي الصفحة محلولة باش تسمع البيب.",
    enableSound: "شعّل الصوت",
    soundOn: "الصوت شاعل",
    soundError: "ما نجّمناش نشعّلوا الصوت في المتصفّح هذا.",
    enableNotifications: "خلّي الإشعارات تخدم",
    notificationsOn: "الإشعارات تخدم",
    notificationsDenied: "المتصفّح مسكّر الإشعارات.",
    notificationError: "المتصفّح ما نجّمش يوري الإشعار.",
    stale: "الكونكسيون تقصّت. هاذي آخر حالة نعرفوها.",
    retry: "عاود جرّب",
    rescan: "عاود سكان الـQR اللي في التيكي، وإلا اسأل الفريق في الكونتوار.",
  },
};
