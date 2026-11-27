import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import "./globals.css";
import { WorkerRegister } from "@/components/worker-register";
import { LocaleProvider } from "@/lib/i18n";
import { chooseLocale, localeCookie, localeDirection } from "@/lib/locale";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://biply.tn"),
  title: { default: "Biply — Buzzer digital pour fast-foods en Tunisie", template: "%s · Biply" },
  description: "Remettez un ticket QR, suivez la préparation en cuisine et affichez les numéros prêts au retrait. Le client suit sa commande sur son téléphone.",
  applicationName: "Biply",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Biply — Du QR au retrait",
    description: "Caisse, cuisine et écran d’appel pour les fast-foods tunisiens.",
    locale: "fr_TN",
    type: "website",
    images: [{ url: "/biply-comptoir.webp", width: 1550, height: 661, alt: "Un chapati tunisien et des frites sur un comptoir." }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f7f8fa",
  colorScheme: "light",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [requestCookies, requestHeaders] = await Promise.all([cookies(), headers()]);
  const locale = chooseLocale(requestCookies.get(localeCookie)?.value, requestHeaders.get("accept-language"));
  return <html lang={locale} dir={localeDirection(locale)}><body><LocaleProvider initialLocale={locale}>{children}</LocaleProvider><WorkerRegister /></body></html>;
}
