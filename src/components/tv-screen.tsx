"use client";

import { Megaphone, Store } from "lucide-react";
import { useDemoQueue } from "@/lib/demo-store";
import { useLiveQueue } from "@/components/live-queue";
import { Brand } from "@/components/brand";
import { LocaleSwitcher, useLocale } from "@/lib/i18n";
import type { QueueEntry } from "@/lib/queue";

export function TvScreen({ mode = "demo", establishmentId, establishmentName, initialEntries = [] }: {
  mode?: "demo" | "live";
  establishmentId?: string;
  establishmentName?: string;
  initialEntries?: QueueEntry[];
}) {
  const { t } = useLocale();
  const demoEntries = useDemoQueue();
  const liveEntries = useLiveQueue(initialEntries, mode === "live" ? establishmentId : undefined, "ready");
  const entries = mode === "demo" ? demoEntries : liveEntries;
  const ready = entries.filter((entry) => entry.status === "ready")
    .sort((a, b) => (b.readyAt ?? "").localeCompare(a.readyAt ?? ""));

  return (
    <main className="tv-screen">
      <header className="tv-head">
        <Brand />
        <div className="tv-context">
          <span><Store size={19} aria-hidden="true" /> <bdi>{establishmentName ?? t("Chez Yasmine")}</bdi></span>
          <LocaleSwitcher />
        </div>
      </header>
      <div className="tv-body">
        <div className="tv-call"><Megaphone size={48} strokeWidth={1.9} aria-hidden="true" /></div>
        <h1 className="tv-title">{t("Commandes prêtes")}</h1>
        <p>{t("Rendez-vous au comptoir quand votre numéro s’affiche.")}</p>
        {ready.length ? <ul className="tv-grid" aria-label={t("Numéros à retirer")} aria-live="polite">
          {ready.map((entry) => <li className="tv-order" key={entry.id}><bdi>{entry.code}</bdi></li>)}
        </ul> : <p className="tv-empty" role="status">{t("Les commandes prêtes s’afficheront ici.")}</p>}
        {mode === "demo" && <p className="tv-demo">{t("Démo synchronisée sur cet appareil")}</p>}
      </div>
    </main>
  );
}
