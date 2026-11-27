import { redirect } from "next/navigation";
import { Cashier } from "@/components/cashier";
import { demoCatalog, type CatalogCategory } from "@/lib/cashier";
import { hasSupabaseConfig } from "@/lib/supabase/server";
import { getWorkspaceContext } from "@/lib/workspace";

export const metadata = { title: "Caisse" };

export default async function CashierPage() {
  if (!hasSupabaseConfig()) return <Cashier products={demoCatalog} />;
  const workspace = await getWorkspaceContext();
  if (!workspace.user) redirect("/login?next=%2Fcashier");
  if (!workspace.establishmentId) redirect("/signup?workspace=missing");

  const { data, error } = await workspace.supabase!
    .from("catalog_products")
    .select("id,name,category,price_millimes")
    .eq("establishment_id", workspace.establishmentId)
    .eq("is_active", true)
    .order("name");

  return <Cashier
    establishmentId={workspace.establishmentId}
    establishmentName={workspace.establishmentName ?? undefined}
    canManage={workspace.memberRole === "owner" || workspace.memberRole === "manager"}
    catalogUnavailable={Boolean(error)}
    products={(data ?? []).map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category as CatalogCategory,
      priceMillimes: Number(product.price_millimes),
    }))}
  />;
}
