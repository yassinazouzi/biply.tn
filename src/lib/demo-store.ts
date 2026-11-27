"use client";

import { useSyncExternalStore } from "react";
import { DEMO_QUEUE, type QueueEntry, type QueueStatus } from "@/lib/queue";

const STORAGE_KEY = "biply-demo-queue-v1";
const EVENT_NAME = "biply-demo-queue-change";
let snapshot: QueueEntry[] = DEMO_QUEUE;
let loaded = false;

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) snapshot = JSON.parse(saved) as QueueEntry[];
  } catch {
    snapshot = DEMO_QUEUE;
  }
}

function notify() {
  window.dispatchEvent(new Event(EVENT_NAME));
}

function subscribe(callback: () => void) {
  load();
  const onStorage = (event: StorageEvent) => {
    if (event.key && event.key !== STORAGE_KEY) return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      snapshot = saved ? JSON.parse(saved) as QueueEntry[] : DEMO_QUEUE;
    } catch {
      snapshot = DEMO_QUEUE;
    }
    callback();
  };
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return snapshot;
}

export function useDemoQueue() {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEMO_QUEUE);
}

export function addDemoEntry(entry: QueueEntry) {
  load();
  snapshot = [entry, ...snapshot];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  notify();
}

export function nextDemoCashierCode() {
  const lastNumber = getSnapshot().reduce((highest, entry) => {
    const match = /^C-(\d+)$/.exec(entry.code);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
  return `C-${String(lastNumber + 1).padStart(3, "0")}`;
}

export function setDemoStatus(id: string, status: QueueStatus) {
  load();
  snapshot = snapshot.map((entry) => entry.id === id
    ? { ...entry, status, readyAt: status === "ready" ? new Date().toISOString() : entry.readyAt }
    : entry);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  notify();
}

export function resetDemoQueue() {
  snapshot = DEMO_QUEUE;
  loaded = true;
  window.localStorage.removeItem(STORAGE_KEY);
  notify();
}
