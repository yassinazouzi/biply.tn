"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowUpRight, BellDot, Building2, ChartNoAxesCombined, CookingPot, CreditCard,
  Ellipsis, ListOrdered, Menu, Monitor, ShoppingCart, UserRoundCog,
} from "lucide-react";
import { LocaleSwitcher, useLocale } from "@/lib/i18n";

export function Brand() {
  const { t } = useLocale();
  return <Link className="brand" href="/" aria-label={t("Biply, accueil")}>
    <span className="brand-mark"><BellDot size={18} strokeWidth={2.5} aria-hidden="true" /></span>
    <bdi dir="ltr">Biply<span className="brand-dot">.</span></bdi>
  </Link>;
}

function NavMenu({ label, className, Icon, children, current = false }: {
  label: string;
  className: string;
  Icon: typeof Menu;
  children: ReactNode;
  current?: boolean;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (details.current?.open && event.target instanceof Node && !details.current.contains(event.target)) {
        details.current.open = false;
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || !details.current?.open) return;
      event.preventDefault();
      details.current.open = false;
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return <details className={className} ref={details} data-current={current}>
    <summary ref={trigger}><Icon size={19} aria-hidden="true" /><span>{label}</span></summary>
    <div className="nav-menu-panel" onClick={(event) => {
      if (event.target instanceof Element && event.target.closest("a") && details.current) details.current.open = false;
    }}>{children}</div>
  </details>;
}

export function MarketingNav() {
  const { t, locale } = useLocale();
  const links = (
    <>
      <a href="#comment-ca-marche">{t("Comment ça marche")}</a>
      <a href="#fonctionnalites">{t("Fonctionnalités")}</a>
      <a href="#secteurs">{({fr:"Secteurs",en:"Industries",ar:"القطاعات",aeb:"القطاعات"})[locale]}</a>
      <a href="#tarifs">{t("Tarifs")}</a>
    </>
  );
  return <header className="site-nav">
    <Brand />
    <nav className="nav-links" aria-label={t("Navigation principale")}>{links}</nav>
    <div className="nav-actions">
      <LocaleSwitcher />
      <Link href="/login" className="btn btn-secondary site-desktop-action">{t("Connexion")}</Link>
      <a href="#demo-buzzer" className="btn site-desktop-action">{t("Essayer la démo")} <ArrowUpRight size={16} aria-hidden="true" /></a>
      <NavMenu Icon={Menu} className="site-more" label={t("Menu")}>
        <nav aria-label={t("Navigation principale")}>
          {links}
          <Link href="/login">{t("Connexion")}</Link>
          <a href="#demo-buzzer">{t("Essayer la démo")} <ArrowUpRight size={15} aria-hidden="true" /></a>
        </nav>
      </NavMenu>
    </div>
  </header>;
}

export function AppShell({ children, active = "dashboard", showAdmin = false, establishmentName, demo = false }: {
  children: ReactNode;
  active?: string;
  showAdmin?: boolean;
  establishmentName?: string;
  demo?: boolean;
}) {
  const { t } = useLocale();
  const links = [
    ["cashier", "/cashier", "Caisse", ShoppingCart],
    ["dashboard", "/dashboard", "Commandes", ListOrdered],
    ["kitchen", "/kitchen", "Cuisine", CookingPot],
    ["screen", "/screen", "Écran TV", Monitor],
  ] as const;
  const extra = [
    ["analytics", "/analytics", "Statistiques", ChartNoAxesCombined],
    ["team", "/settings/team", "Équipe", UserRoundCog],
    ["locations", "/settings/locations", "Établissements", Building2],
    ["billing", "/settings/billing", "Abonnement", CreditCard],
    ...(showAdmin ? [["admin", "/admin", "Administration SaaS", Building2] as const] : []),
  ] as const;

  return <div className="app-shell">
    <header className="app-topbar">
      <div className="app-brand">
        <Brand />
        {(establishmentName || demo) && <span className="workspace-name"><bdi>{establishmentName ?? t("Chez Yasmine")}</bdi></span>}
      </div>
      <nav className="app-links" aria-label={t("Espace de travail")}>
        {links.map(([id, href, label, Icon]) => <Link key={id} href={href} aria-current={active === id ? "page" : undefined}>
          <Icon size={19} aria-hidden="true" /><span>{t(label)}</span>
        </Link>)}
        <NavMenu Icon={Ellipsis} className="app-more" label={t("Plus")} current={extra.some(([id]) => id === active)}>
          {extra.map(([id, href, label, Icon]) => <Link key={id} href={href} aria-current={active === id ? "page" : undefined}>
            <Icon size={17} aria-hidden="true" /> {t(label)}
          </Link>)}
        </NavMenu>
      </nav>
      <div className="app-account"><LocaleSwitcher />{demo && <span>{t("Mode démonstration")}</span>}</div>
    </header>
    <main className="app-main">{children}</main>
  </div>;
}
