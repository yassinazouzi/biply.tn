import type { OrderLine } from "@/lib/cashier";
import { formatServiceTime } from "@/lib/locale";

export type QueueStatus = "waiting" | "preparing" | "ready" | "picked_up" | "cancelled";

export type QueueEntry = {
  id: string;
  code: string;
  customerName: string;
  item: string;
  status: QueueStatus;
  placedAt: string;
  secret?: string;
  amount: number;
  lines?: OrderLine[];
  readyAt?: string | null;
  createdAt?: string;
};

export const queueEntryFields = "id,ticket_code,customer_name,order_summary,status,created_at,amount_tnd,line_items,ready_at";

type DbEntry = {
  id: string;
  ticket_code: string;
  customer_name: string;
  order_summary: string;
  status: QueueStatus;
  created_at: string;
  amount_tnd: number;
  line_items: OrderLine[];
  ready_at: string | null;
};

export function toQueueEntry(row: DbEntry): QueueEntry {
  return {
    id: row.id,
    code: row.ticket_code,
    customerName: row.customer_name,
    item: row.order_summary,
    status: row.status,
    placedAt: formatServiceTime(row.created_at),
    createdAt: row.created_at,
    amount: Number(row.amount_tnd),
    lines: row.line_items,
    readyAt: row.ready_at,
  };
}

export const STATUS_LABEL: Record<QueueStatus, string> = {
  waiting: "En attente",
  preparing: "En préparation",
  ready: "Prête · bip envoyé",
  picked_up: "Récupérée",
  cancelled: "Annulée",
};

export const DEMO_QUEUE: QueueEntry[] = [
  { id: "demo-1", code: "B-204", customerName: "Yasmine B.", item: "2 chapatis, citronnade", status: "waiting", placedAt: "10:41", amount: 16, secret: "demo_B204_biply_ticket_key_7Hf4Qp9L2Vr8Ka" },
  { id: "demo-2", code: "B-203", customerName: "Sami R.", item: "Ojja merguez", status: "preparing", placedAt: "10:38", amount: 14, secret: "demo_B203_biply_ticket_key_3Cm5Ls8N1Kw6Zd" },
  { id: "demo-3", code: "B-202", customerName: "Inès M.", item: "Café + bambalouni", status: "ready", placedAt: "10:34", amount: 7, secret: "demo_B202_biply_ticket_key_9Rt2Xa6P4Gj1Bn" },
];

export function nextStatus(status: QueueStatus): QueueStatus | null {
  if (status === "waiting") return "preparing";
  if (status === "preparing") return "ready";
  if (status === "ready") return "picked_up";
  return null;
}

export function statusClass(status: QueueStatus): string {
  return `status-${status}`;
}

export function formatTnd(amount: number): string {
  return `${amount.toFixed(3)} TND`;
}
