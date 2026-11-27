"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Bell, BellRing, Check, ChefHat, CircleX, LoaderCircle, ReceiptText, Store,
  Volume2, VolumeX, WifiOff,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { useDemoQueue } from "@/lib/demo-store";
import { LocaleSwitcher, useLocale } from "@/lib/i18n";
import type { QueueStatus } from "@/lib/queue";
import { customerTicketCopy } from "@/lib/customer-ticket-copy";
import { playTicketPing } from "@/lib/ticket-sound";
import { formatServiceTime } from "@/lib/locale";

type PublicTicket = { status: QueueStatus; created_at?: string };
type TicketIssue = "missing" | "connection";
type TicketLookup = { ticket?: PublicTicket; issue?: TicketIssue };

const noSubscription = () => () => {};
const noNotificationsOnServer = () => "unsupported" as const;
const getNotificationPermission = () => "Notification" in window ? Notification.permission : "unsupported";
const demoStoreReady = () => true;
const notHydrated = () => false;
const progressSteps = ["waiting", "preparing", "ready"] as const;
const icons = {
  waiting: Check,
  preparing: ChefHat,
  ready: BellRing,
  picked_up: Check,
  cancelled: CircleX,
  loading: LoaderCircle,
  missing: CircleX,
  connection: WifiOff,
};

async function showReadyNotification(code: string, title: string, body: string) {
  const options = { body, icon: "/biply-icon.svg", tag: `biply-${code}` };
  const registration = "serviceWorker" in navigator
    ? await navigator.serviceWorker.getRegistration()
    : undefined;
  if (registration?.active) {
    await registration.showNotification(title, options);
  } else {
    new Notification(title, options);
  }
}

export function CustomerTicket({ code, ticketKey, mode }: {
  code: string;
  ticketKey: string;
  mode: "demo" | "live";
}) {
  const { locale } = useLocale();
  const copy = customerTicketCopy[locale];
  const entries = useDemoQueue();
  const hydrated = useSyncExternalStore(noSubscription, demoStoreReady, notHydrated);
  const initialPermission = useSyncExternalStore(
    noSubscription,
    getNotificationPermission,
    noNotificationsOnServer,
  );
  const demo = mode === "demo" && hydrated
    ? entries.find((entry) => entry.code.toLowerCase() === code.toLowerCase() && entry.secret === ticketKey)
    : undefined;
  const [lookup, setLookup] = useState<TicketLookup>({});
  const [retry, setRetry] = useState(0);
  const [sound, setSound] = useState(false);
  const [soundError, setSoundError] = useState(false);
  const [permissionOverride, setPermissionOverride] = useState<NotificationPermission>();
  const [notificationError, setNotificationError] = useState(false);
  const permission = permissionOverride ?? initialPermission;
  const previousStatus = useRef<QueueStatus | undefined>(undefined);
  const audio = useRef<AudioContext | null>(null);
  const modeIssue = mode === "demo" ? (hydrated && !demo ? "missing" : undefined) : lookup.issue;
  const issue = !ticketKey ? "missing" : modeIssue;
  const status = issue === "missing" ? undefined : mode === "demo" ? demo?.status : lookup.ticket?.status;
  const state = status ?? issue ?? "loading";
  const StateIcon = icons[state];
  const pending = status === "waiting" || status === "preparing";
  const createdAt = demo?.createdAt ?? lookup.ticket?.created_at;
  const receivedTime = createdAt ? formatServiceTime(createdAt, locale) : demo?.placedAt;

  useEffect(() => {
    if (mode !== "live" || !ticketKey) return;
    const controller = new AbortController();
    let timer: number | undefined;

    async function update() {
      try {
        const response = await fetch(
          `/api/tickets/${encodeURIComponent(code)}?key=${encodeURIComponent(ticketKey)}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (controller.signal.aborted) return;
        if (response.status === 404) {
          setLookup({ issue: "missing" });
          return;
        }
        if (!response.ok) throw new Error("Ticket lookup unavailable");
        const ticket = await response.json() as PublicTicket;
        if (!controller.signal.aborted) setLookup({ ticket });
      } catch {
        if (!controller.signal.aborted) {
          setLookup((current) => ({ ...current, issue: "connection" }));
        }
      }
      if (!controller.signal.aborted) timer = window.setTimeout(() => void update(), 5000);
    }

    void update();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [mode, code, ticketKey, retry]);

  useEffect(() => {
    if (!status) return;
    const previous = previousStatus.current;
    previousStatus.current = status;
    if (!previous || previous === "ready" || status !== "ready") return;

    if (sound && audio.current?.state === "running") playTicketPing(audio.current);
    if (permission === "granted") {
      void showReadyNotification(code, `Biply · ${copy.ready.title}`, copy.pickup).catch(
        () => setNotificationError(true),
      );
    }
    if ((sound || permission === "granted") && "vibrate" in navigator) {
      navigator.vibrate([100, 60, 140]);
    }
  }, [code, copy, permission, sound, status]);

  useEffect(() => () => {
    const context = audio.current;
    audio.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);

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

  async function enableNotifications() {
    if (!("Notification" in window)) return;
    try {
      const nextPermission = await Notification.requestPermission();
      setPermissionOverride(nextPermission);
      setNotificationError(false);
    } catch {
      setNotificationError(true);
    }
  }

  return (
    <main className="customer-page" data-state={state}>
      <section className="customer-card" aria-labelledby="customer-status">
        <header className="customer-header">
          <Brand />
          <LocaleSwitcher />
        </header>

        <div className="customer-ticket-number">
          <span className="customer-receipt"><ReceiptText size={26} aria-hidden="true" /></span>
          <div>
            <span>{copy.orderNumber}</span>
            <strong><bdi>{code}</bdi></strong>
          </div>
        </div>

        <div className="customer-status" role="status">
          <span className="customer-status-icon">
            <StateIcon size={state === "ready" ? 42 : 32} strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 id="customer-status">{copy[state].title}</h1>
          {copy[state].description && <p>{copy[state].description}</p>}
        </div>

        {status === "ready" && (
          <div className="customer-pickup"><Store size={23} aria-hidden="true" /> <span>{copy.pickup}</span></div>
        )}

        {pending && (
          <ol className="customer-progress" aria-label={copy.progress}>
            {progressSteps.map((step, index) => {
              const current = status === step;
              const complete = step === "waiting";
              const ProgressIcon = complete ? Check : step === "preparing" ? ChefHat : Bell;
              return (
                <li key={step} aria-current={current ? "step" : undefined} data-step={step}
                  data-progress={complete ? "complete" : current ? "current" : "upcoming"}>
                  <span className="customer-step-icon"><ProgressIcon size={15} aria-hidden="true" /></span>
                  <span className="customer-step-label">
                    {copy.steps[index]}
                    {complete && receivedTime && <bdi className="customer-step-time">{receivedTime}</bdi>}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        {issue === "connection" && status && (
          <p className="customer-offline" role="status"><WifiOff size={16} aria-hidden="true" /> {copy.stale}</p>
        )}

        {pending && (
          <div className="customer-actions">
            <button className="btn customer-sound" type="button" aria-pressed={sound} onClick={() => void toggleSound()}>
              {sound ? <Volume2 size={19} aria-hidden="true" /> : <Bell size={19} aria-hidden="true" />}
              {sound ? copy.soundOn : copy.enableSound}
            </button>
            <p className="customer-keep-open">{copy.keepOpen}</p>
            {soundError && <p role="status" className="customer-offline"><VolumeX size={16} aria-hidden="true" /> {copy.soundError}</p>}
            {permission === "default" && (
              <button className="customer-notifications" type="button" onClick={() => void enableNotifications()}>
                {copy.enableNotifications}
              </button>
            )}
            {permission === "granted" && <p className="customer-notifications-status">{copy.notificationsOn}</p>}
            {permission === "denied" && <p className="customer-notifications-status">{copy.notificationsDenied}</p>}
          </div>
        )}

        {issue === "connection" && !status && (
          <button className="btn btn-secondary customer-retry" type="button" onClick={() => {
            setLookup({});
            setRetry((count) => count + 1);
          }}>
            {copy.retry}
          </button>
        )}
        {notificationError && <p className="customer-offline" role="status">{copy.notificationError}</p>}
        {issue === "missing" && <p className="customer-keep-open">{copy.rescan}</p>}
      </section>
    </main>
  );
}
