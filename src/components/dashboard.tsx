"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, ExternalLink, Plus, QrCode, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/brand";
import { useLiveQueue } from "@/components/live-queue";
import { TicketQr } from "@/components/ticket-qr";
import { useDemoQueue, addDemoEntry, setDemoStatus, resetDemoQueue } from "@/lib/demo-store";
import { nextStatus, STATUS_LABEL, statusClass, type QueueEntry, type QueueStatus } from "@/lib/queue";
import { LocalAmount, useLocale } from "@/lib/i18n";
import { formatServiceTime } from "@/lib/locale";

const filters = { active: "En cours", ready: "Prêtes", all: "Toutes" } as const;
const workingStates = ["waiting", "preparing", "ready"] as const;

export function Dashboard({ mode = "demo", establishmentId, establishmentName, initialEntries = [] }: {
  mode?: "demo" | "live"; establishmentId?: string; establishmentName?: string; initialEntries?: QueueEntry[];
}) {
  const { t, locale } = useLocale();
  const demoEntries = useDemoQueue();
  const liveEntries = useLiveQueue(initialEntries, mode === "live" ? establishmentId : undefined);
  const entries = mode === "demo" ? demoEntries : liveEntries;
  const [filter, setFilter] = useState<keyof typeof filters>("active");
  const [showForm, setShowForm] = useState(false);
  const [ticket, setTicket] = useState<{ code: string; url: string } | null>(null);
  const [formError, setFormError] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState<string[]>([]);
  const visible = entries.filter(({ status }) => filter === "all" || (filter === "ready"
    ? status === "ready"
    : status !== "picked_up" && status !== "cancelled"));

  async function createEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const customerName = String(fields.get("name") ?? "").trim();
    const item = String(fields.get("item") ?? "").trim();
    const amount = Number(String(fields.get("amount") ?? "0").replace(",", "."));
    if (!customerName || !item || !Number.isFinite(amount) || amount < 0) {
      setFormError("Vérifiez le nom, la commande et le montant.");
      return;
    }
    setFormError("");
    setCreating(true);
    try {
      if (mode === "live") {
        const response = await fetch("/api/queue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customerName, item, amount, establishmentId }),
        });
        const data = await response.json() as { error?: string; ticketUrl?: string; ticketCode?: string };
        if (!response.ok || !data.ticketUrl || !data.ticketCode) {
          setFormError(data.error ?? "La commande n’a pas pu être créée.");
          return;
        }
        setTicket({ url: data.ticketUrl, code: data.ticketCode });
      } else {
        const code = `B-${205 + entries.filter((entry) => entry.code.startsWith("B-")).length}`;
        const secret = crypto.randomUUID();
        const createdAt = new Date().toISOString();
        addDemoEntry({ id: crypto.randomUUID(), code, secret, customerName, item, amount,
          status: "waiting", placedAt: formatServiceTime(createdAt), createdAt });
        setTicket({ code, url: `${location.origin}/ticket/${code}?key=${encodeURIComponent(secret)}` });
      }
      form.reset();
      setShowForm(false);
    } catch {
      setFormError("Vérifiez votre connexion et réessayez.");
    } finally {
      setCreating(false);
    }
  }

  async function updateStatus(entry: QueueEntry, status: QueueStatus) {
    if (mode === "demo") { setDemoStatus(entry.id, status); return; }
    setUpdateError("");
    setUpdating((current) => [...current, entry.id]);
    try {
      const response = await fetch(`/api/queue/${entry.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      });
      if (!response.ok) setUpdateError("Mise à jour non enregistrée. Vérifiez la connexion.");
    } catch {
      setUpdateError("Vérifiez votre connexion et réessayez.");
    } finally {
      setUpdating((current) => current.filter((id) => id !== entry.id));
    }
  }

  return (
    <AppShell active="dashboard" establishmentName={establishmentName} demo={mode === "demo"}>
      <div className="page-heading orders-heading">
        <div><h1>{t("Commandes")}</h1><p>{t("Votre file avance avec chaque commande.")}</p></div>
        <button className="btn btn-secondary" type="button" aria-expanded={showForm}
          aria-controls="manual-order" onClick={() => setShowForm((current) => !current)}>
          <Plus size={17} aria-hidden="true" />{t(showForm ? "Masquer le formulaire" : "Saisie manuelle")}
        </button>
      </div>
      <div className="metric-row orders-metrics">
        {workingStates.map((status) => <div className="metric" key={status} data-queue-status={status}>
          <span>{t(status === "ready" ? "Prêtes" : STATUS_LABEL[status])}</span>
          <strong>{entries.filter((entry) => entry.status === status).length}</strong>
        </div>)}
      </div>
      <div className="orders-layout" data-form={showForm}>
        <section className="surface surface-pad orders-list" aria-labelledby="orders-list-title">
          <div className="surface-title"><h2 id="orders-list-title">{t("File des commandes")}</h2></div>
          <div className="queue-toolbar">
            <div className="queue-filters" role="group" aria-label={t("Filtrer la file")}>
              {(Object.keys(filters) as Array<keyof typeof filters>).map((value) => (
                <button key={value} type="button" className="filter-btn" aria-pressed={filter === value}
                  onClick={() => setFilter(value)}>{t(filters[value])}</button>
              ))}
            </div>
            {mode === "demo" && <button className="btn btn-quiet" type="button" onClick={resetDemoQueue}>
              <RotateCcw size={14} aria-hidden="true" />{t("Réinitialiser")}
            </button>}
          </div>
          {updateError && <p className="auth-error" role="alert">{t(updateError)}</p>}
          {visible.length ? (
            <table className="queue-table" role="table">
              <thead role="rowgroup"><tr role="row">
                <th scope="col" role="columnheader">{t("TICKET")}</th><th scope="col" role="columnheader">{t("CLIENT & COMMANDE")}</th>
                <th scope="col" role="columnheader">{t("HEURE")}</th><th scope="col" role="columnheader">{t("STATUT")}</th>
                <th scope="col" role="columnheader" aria-label={t("Actions")} />
              </tr></thead>
              <tbody role="rowgroup">
                {visible.map((entry) => {
                  const next = nextStatus(entry.status);
                  return <tr key={entry.id} role="row">
                    <td role="cell" className="orders-number"><bdi className="queue-code">{entry.code}</bdi></td>
                    <td role="cell" className="orders-detail">
                      <bdi className="queue-name">{entry.customerName}</bdi>
                      <span className="queue-sub"><bdi>{entry.item}</bdi> · <LocalAmount amount={entry.amount} /></span>
                    </td>
                    <td role="cell" className="orders-time"><bdi>{entry.createdAt ? formatServiceTime(entry.createdAt, locale) : entry.placedAt}</bdi></td>
                    <td role="cell" className="orders-status"><span className={`pill ${statusClass(entry.status)}`}>{t(entry.status === "ready" ? "Prête" : STATUS_LABEL[entry.status])}</span></td>
                    <td role="cell" className="orders-actions">
                      <div className="row-actions">
                        {next && <button className="icon-btn" type="button" disabled={updating.includes(entry.id)}
                          aria-label={`${t("Avancer")} ${entry.code} ${t("vers")} ${t(next === "ready" ? "Prête" : STATUS_LABEL[next])}`}
                          title={t("Avancer le statut")} onClick={() => void updateStatus(entry, next)}>
                          <ArrowRight size={17} aria-hidden="true" />
                        </button>}
                        {mode === "demo" && entry.secret && <Link className="icon-btn"
                          href={`/ticket/${encodeURIComponent(entry.code)}?key=${encodeURIComponent(entry.secret)}`}
                          aria-label={`${t("Ouvrir le ticket")} ${entry.code}`} title={t("Voir le ticket")} prefetch={false}>
                          <ExternalLink size={17} aria-hidden="true" />
                        </Link>}
                      </div>
                    </td>
                  </tr>;
                })}
              </tbody>
            </table>
          ) : <p className="empty-state">{t("Rien dans cette vue. Les nouvelles commandes apparaîtront ici.")}</p>}
        </section>
        {showForm && <section className="surface surface-pad orders-form" id="manual-order">
          <div className="surface-title"><div><h2>{t("Ajouter à la file")}</h2><p>{t("Le QR code du ticket apparaît après création.")}</p></div></div>
          <form className="create-form" onSubmit={createEntry}>
            <label className="field">{t("Nom du client")}<input name="name" className="input" dir="auto" placeholder={t("Ex. Yasmine")} maxLength={80} required /></label>
            <label className="field">{t("Commande")}<input name="item" className="input" dir="auto" placeholder={t("Ex. 2 chapatis, citronnade")} maxLength={180} required /></label>
            <label className="field">{t("Montant (TND)")}<input name="amount" className="input" type="number" min="0" max="1000000" step="0.001" inputMode="decimal" defaultValue="0" /></label>
            {formError && <p role="alert" className="auth-error">{t(formError)}</p>}
            <button className="btn journey-action" type="submit" disabled={creating}>
              {t(creating ? "Création…" : "Créer le ticket")} <QrCode size={17} aria-hidden="true" />
            </button>
          </form>
        </section>}
      </div>
      {ticket && <TicketQr code={ticket.code} url={ticket.url} onClose={() => setTicket(null)} />}
    </AppShell>
  );
}
