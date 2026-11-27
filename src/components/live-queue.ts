"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { queueEntryFields, toQueueEntry, type QueueEntry } from "@/lib/queue";

export function useLiveQueue(initial: QueueEntry[], establishmentId?: string, scope: "all" | "open" | "ready" = "all") {
  const [entries, setEntries] = useState(initial);
  useEffect(() => {
    if (!establishmentId) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let stopped = false;
    let changed = 0;
    const includesStatus = (status: QueueEntry["status"]) => {
      if (scope === "ready") return status === "ready";
      if (scope === "open") return status !== "picked_up" && status !== "cancelled";
      return true;
    };
    const channel = supabase.channel(`queue:${establishmentId}`).on("postgres_changes", {
      event: "*", schema: "public", table: "queue_entries", filter: `establishment_id=eq.${establishmentId}`,
    }, (payload) => {
      changed++;
      if (payload.eventType === "DELETE") {
        setEntries((current) => current.filter((entry) => entry.id !== String(payload.old.id)));
        return;
      }
      const row = payload.new as Parameters<typeof toQueueEntry>[0];
      setEntries((current) => {
        if (!includesStatus(row.status)) return current.filter((entry) => entry.id !== row.id);
        const next = toQueueEntry(row);
        const exists = current.some((entry) => entry.id === next.id);
        return exists ? current.map((entry) => entry.id === next.id ? next : entry) : [next, ...current];
      });
    }).subscribe((state) => {
      if (state !== "SUBSCRIBED") return;
      const version = changed;
      let query = supabase.from("queue_entries").select(queueEntryFields).eq("establishment_id", establishmentId);
      if (scope === "open") query = query.in("status", ["waiting", "preparing", "ready"]);
      if (scope === "ready") query = query.eq("status", "ready");
      void query.order(scope === "ready" ? "ready_at" : "created_at", { ascending: scope === "open" })
        .limit(250).then(({ data }) => {
          if (!stopped && data && version === changed) setEntries(data.map(toQueueEntry));
        });
    });
    return () => { stopped = true; void supabase.removeChannel(channel); };
  }, [establishmentId, scope]);
  return entries;
}
