import type { Metadata } from "next";
import { CustomerTicket } from "@/components/customer-ticket";
import { hasSupabaseConfig } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Votre ticket", robots: { index: false, follow: false } };

export default async function TicketPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ key?: string }> }) {
  const [{ code }, { key = "" }] = await Promise.all([params, searchParams]);
  return <CustomerTicket key={JSON.stringify([code, key])} code={code} ticketKey={key} mode={hasSupabaseConfig() ? "live" : "demo"}/>;
}
