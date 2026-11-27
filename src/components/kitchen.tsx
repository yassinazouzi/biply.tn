"use client";

import { useState } from "react";
import { ArrowRight, Check, ChefHat, Clock3, PackageCheck } from "lucide-react";
import { AppShell } from "@/components/brand";
import { useLiveQueue } from "@/components/live-queue";
import { useDemoQueue, setDemoStatus } from "@/lib/demo-store";
import { nextStatus, type QueueEntry } from "@/lib/queue";
import { useLocale } from "@/lib/i18n";
import { formatServiceTime } from "@/lib/locale";

const lanes = [
  { status: "waiting", title: "En attente", action: "Commencer", Icon: Clock3 },
  { status: "preparing", title: "En préparation", action: "Marquer prête", Icon: ChefHat },
  { status: "ready", title: "Prêtes", action: "Remettre la commande", Icon: Check },
] as const;

export function KitchenBoard({ mode = "demo", establishmentId, establishmentName, initialEntries = [] }: {
  mode?: "demo" | "live";
  establishmentId?: string;
  establishmentName?: string;
  initialEntries?: QueueEntry[];
}) {
  const { t, locale } = useLocale();
  const demoEntries = useDemoQueue();
  const liveEntries = useLiveQueue(initialEntries, mode === "live" ? establishmentId : undefined, "open");
  const entries = mode === "demo" ? demoEntries : liveEntries;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<string[]>([]);
  const [activeLane, setActiveLane] = useState<(typeof lanes)[number]["status"]>("waiting");

  async function advance(entry: QueueEntry) {
    const status = nextStatus(entry.status);
    if (!status) return;
    if (mode === "demo") {
      setDemoStatus(entry.id, status);
      return;
    }
    setPending((current) => [...current, entry.id]);
    setErrors((current) => ({ ...current, [entry.id]: "" }));
    try {
      const response = await fetch(`/api/queue/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error();
    } catch {
      setErrors((current) => ({ ...current, [entry.id]: "Impossible d’enregistrer. Réessayez." }));
    } finally {
      setPending((current) => current.filter((id) => id !== entry.id));
    }
  }

  return (
    <AppShell active="kitchen" establishmentName={establishmentName} demo={mode === "demo"}>
      <div className="page-heading kitchen-heading">
        <div><h1>{t("Cuisine")}</h1><p>{t("Préparez les commandes et appelez les clients au retrait.")}</p></div>
        {mode === "demo" && <span className="tag">{t("Démo synchronisée sur cet appareil")}</span>}
      </div>
      <div className="kitchen-tabs" role="group" aria-label={t("Choisir un statut")}>
        {lanes.map(({ status, title, Icon }) => <button key={status} type="button" aria-pressed={activeLane === status} onClick={() => setActiveLane(status)}>
          <Icon size={16} aria-hidden="true" />
          <span>{t(title)}</span>
          <strong>{entries.filter((entry) => entry.status === status).length}</strong>
        </button>)}
      </div>
      <div className="kitchen-lanes">
        {lanes.map(({ status, title, action, Icon }) => {
          const orders = entries.filter((entry) => entry.status === status)
            .sort((a, b) => (a.createdAt ?? a.placedAt).localeCompare(b.createdAt ?? b.placedAt));
          return (
            <section key={status} className="lane" data-lane={status} data-visible={activeLane === status} aria-labelledby={`lane-${status}`}>
              <div className="lane-head">
                <h2 id={`lane-${status}`}><Icon size={17} aria-hidden="true" /> {t(title)}</h2>
                <span className="tag">{orders.length}</span>
              </div>
              <div className="lane-list">
                {orders.map((entry) => <article key={entry.id} className="order-card">
                  <div className="order-card-top">
                    <h3><bdi>{entry.code}</bdi></h3>
                    <bdi className="muted">{entry.createdAt ? formatServiceTime(entry.createdAt, locale) : entry.placedAt}</bdi>
                  </div>
                  <p><bdi>{entry.customerName}</bdi></p>
                  {entry.lines?.length ? <ul className="kitchen-items">
                    {entry.lines.map((line) => <li key={line.productId}><strong>{line.quantity} ×</strong> <bdi>{mode === "demo" ? t(line.name) : line.name}</bdi></li>)}
                  </ul> : <p className="kitchen-summary">{entry.item}</p>}
                  {errors[entry.id] && <p role="alert" className="auth-error">{t(errors[entry.id])}</p>}
                  <button className={`btn ${status === "preparing" ? "kitchen-ready-btn" : "btn-secondary"}`}
                    type="button" disabled={pending.includes(entry.id)} onClick={() => void advance(entry)}
                    aria-label={`${t(action)} · ${entry.code}`}>
                    {t(action)} {status === "ready" ? <PackageCheck size={15} /> : <ArrowRight size={15} />}
                  </button>
                </article>)}
                {!orders.length && <p className="lane-empty">{t("Aucune commande ici.")}</p>}
              </div>
            </section>
          );
        })}
      </div>
    </AppShell>
  );
}
