"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight, CupSoda, Hamburger, ListOrdered, Minus, Plus, ReceiptText,
  Sandwich, ShoppingBasket, UtensilsCrossed,
} from "lucide-react";
import { AppShell } from "@/components/brand";
import { TicketQr } from "@/components/ticket-qr";
import { catalogCategories, formatMillimes, maxBasketLines, maxProductQuantity, orderSummary, totalMillimes,
  type CatalogCategory, type CatalogProduct, type OrderLine } from "@/lib/cashier";
import { addDemoEntry, nextDemoCashierCode } from "@/lib/demo-store";
import { useLocale } from "@/lib/i18n";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { catalogProductSchema } from "@/lib/validation";
import { formatServiceTime, markets } from "@/lib/locale";

const categoryLabels = { menus: "Menus", sandwiches: "Sandwichs", sides: "Accompagnements", drinks: "Boissons" };
const categoryIcons = { menus: UtensilsCrossed, sandwiches: Hamburger, sides: Sandwich, drinks: CupSoda };

export function Cashier({ products: initialProducts, establishmentId, establishmentName, canManage, catalogUnavailable }: {
  products: CatalogProduct[];
  establishmentId?: string;
  establishmentName?: string;
  canManage?: boolean;
  catalogUnavailable?: boolean;
}) {
  const { locale, t } = useLocale();
  const [products, setProducts] = useState(initialProducts);
  const [category, setCategory] = useState<CatalogCategory>(initialProducts[0]?.category ?? "menus");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ticket, setTicket] = useState<{ code: string; url: string } | null>(null);
  const [basketVisible, setBasketVisible] = useState(true);
  const basket = useRef<HTMLFormElement>(null);
  const saving = useRef(false);
  const lines: OrderLine[] = products.flatMap((product) => quantities[product.id]
    ? [{ productId: product.id, name: product.name, quantity: quantities[product.id], priceMillimes: product.priceMillimes }]
    : []);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = totalMillimes(lines);
  const format = (amount: number) => formatMillimes(amount, markets[locale]);
  const productLabel = (name: string) => establishmentId ? name : t(name);

  useEffect(() => {
    if (!basket.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setBasketVisible(entry.isIntersecting), {
      rootMargin: "-60px 0px -170px 0px",
    });
    observer.observe(basket.current);
    return () => observer.disconnect();
  }, []);

  function changeQuantity(id: string, delta: number) {
    setQuantities((current) => {
      const next = (current[id] ?? 0) + delta;
      if (next > maxProductQuantity || (next === 1 && !current[id] && Object.keys(current).length >= maxBasketLines)) return current;
      const updated = { ...current };
      if (next <= 0) delete updated[id];
      else updated[id] = next;
      return updated;
    });
  }

  async function saveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || !lines.length) return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      if (establishmentId) {
        const response = await fetch("/api/queue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            establishmentId,
            customerName,
            items: lines.map((line) => ({
              productId: line.productId,
              quantity: line.quantity,
              expectedPriceMillimes: line.priceMillimes,
            })),
          }),
        });
        const result = await response.json() as { ticketCode?: string; ticketUrl?: string; error?: string };
        if (!response.ok || !result.ticketCode || !result.ticketUrl) {
          throw new Error(result.error ?? "La commande n’a pas pu être créée.");
        }
        setTicket({ code: result.ticketCode, url: result.ticketUrl });
      } else {
        const code = nextDemoCashierCode();
        const secret = crypto.randomUUID();
        addDemoEntry({
          id: crypto.randomUUID(), code, secret, status: "waiting", lines,
          customerName: customerName.trim() || t("Comptoir"),
          item: orderSummary(lines), amount: total / 1000,
          placedAt: formatServiceTime(new Date()),
          createdAt: new Date().toISOString(),
        });
        setTicket({ code, url: `${location.origin}/ticket/${code}?key=${encodeURIComponent(secret)}` });
      }
      setQuantities({});
      setCustomerName("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "La commande n’a pas pu être créée.");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  function updateCatalog(product: CatalogProduct) {
    setProducts((current) => current.some((item) => item.id === product.id)
      ? current.map((item) => item.id === product.id ? product : item)
      : [...current, product]);
    setCategory(product.category);
  }

  return (
    <AppShell active="cashier" establishmentName={establishmentName} demo={!establishmentId}>
      <div className="page-heading cashier-heading">
        <div><h1>{t("Nouvelle commande")}</h1><p>{t("Ajoutez les articles, puis remettez le ticket QR au client.")}</p></div>
        <Link className="btn btn-secondary" href="/dashboard"><ListOrdered size={17} /> {t("Commandes")} <ArrowUpRight size={14} /></Link>
      </div>
      {!establishmentId && <div className="demo-banner">{t("Vous êtes dans la démo. Les changements restent sur cet appareil.")}</div>}
      <div className="cashier-grid">
        <section className="surface cashier-catalog" aria-labelledby="catalog-heading">
          <h2 id="catalog-heading">{t("Catalogue")}</h2>
          <div className="cashier-categories" role="group" aria-label={t("Catégories du catalogue")}>
            {catalogCategories.map((value) => {
              const Icon = categoryIcons[value];
              return <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>
                <Icon size={20} aria-hidden="true" /> {t(categoryLabels[value])}
              </button>;
            })}
          </div>
          {catalogUnavailable && <p className="auth-error" role="alert">{t("Impossible de charger le catalogue.")}</p>}
          {!catalogUnavailable && !products.some((product) => product.category === category) &&
            <p className="empty-state">{t("Aucun article dans cette catégorie.")}</p>}
          <ul className="cashier-products">
            {products.filter((product) => product.category === category).map((product) => {
              const Icon = categoryIcons[product.category];
              const quantity = quantities[product.id] ?? 0;
              return <li key={product.id}>
                <span className="cashier-product-icon"><Icon size={23} aria-hidden="true" /></span>
                <strong><bdi>{productLabel(product.name)}</bdi></strong>
                <bdi className="cashier-price">{format(product.priceMillimes)}</bdi>
                <button type="button" aria-label={`${t("Ajouter")} : ${productLabel(product.name)}`} className="cashier-add"
                  disabled={busy || quantity >= maxProductQuantity || (!quantity && lines.length >= maxBasketLines)}
                  onClick={() => changeQuantity(product.id, 1)}>
                  <Plus size={20} aria-hidden="true" />
                </button>
              </li>;
            })}
          </ul>
        </section>
        <form className="surface cashier-basket" id="cashier-basket" ref={basket} onSubmit={saveOrder} aria-labelledby="basket-heading">
          <div className="cashier-basket-head">
            <h2 id="basket-heading"><ShoppingBasket size={18} aria-hidden="true" /> {t("Panier")}</h2>
            <span className="tag" aria-live="polite">{count} {t(count === 1 ? "article" : "articles")}</span>
          </div>
          {lines.length === 0 && <p className="cashier-empty">{t("Sélectionnez un article pour commencer.")}</p>}
          <ul className="cashier-lines">
            {lines.map((line) => (
              <li key={line.productId}>
                <span><bdi>{productLabel(line.name)}</bdi></span>
                <bdi className="cashier-price">{format(line.priceMillimes * line.quantity)}</bdi>
                <div className="cashier-quantity">
                  <button type="button" disabled={busy} aria-label={`${t("Retirer")} : ${productLabel(line.name)}`} onClick={() => changeQuantity(line.productId, -1)}>
                    <Minus size={15} aria-hidden="true" />
                  </button>
                  <span>{line.quantity}</span>
                  <button type="button" disabled={busy || line.quantity >= maxProductQuantity} aria-label={`${t("Ajouter")} : ${productLabel(line.name)}`}
                    onClick={() => changeQuantity(line.productId, 1)}>
                    <Plus size={15} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <label className="field">{t("Nom du client (facultatif)")}
            <input className="input" value={customerName} maxLength={80} disabled={busy}
              onChange={(event) => setCustomerName(event.target.value)} placeholder={t("Ex. Yasmine")} />
          </label>
          <div className="cashier-total"><strong>{t("Total")}</strong><bdi>{format(total)}</bdi></div>
          {error && <p className="auth-error" role="alert">{t(error)}</p>}
          <button className="btn cashier-submit" type="submit" disabled={busy || !lines.length}>
            <ReceiptText size={17} aria-hidden="true" /> {t(busy ? "Création…" : "Enregistrer la commande")}
          </button>
        </form>
      </div>
      {count > 0 && !basketVisible && <a className="cashier-jump" href="#cashier-basket">
        <span><ShoppingBasket size={17} aria-hidden="true" /> {t("Voir le panier")} <strong>{count}</strong></span>
        <bdi>{format(total)}</bdi>
      </a>}
      {canManage && establishmentId && <CatalogEditor products={products} establishmentId={establishmentId} onSave={updateCatalog} />}
      {ticket && <TicketQr code={ticket.code} url={ticket.url} onClose={() => setTicket(null)} />}
    </AppShell>
  );
}

function CatalogEditor({ products, establishmentId, onSave }: {
  products: CatalogProduct[];
  establishmentId: string;
  onSave: (product: CatalogProduct) => void;
}) {
  const { t } = useLocale();
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CatalogCategory>("menus");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function selectProduct(nextId: string) {
    const product = products.find((item) => item.id === nextId);
    setId(nextId);
    setName(product?.name ?? "");
    setCategory(product?.category ?? "menus");
    setPrice(product ? (product.priceMillimes / 1000).toFixed(3) : "");
    setMessage("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = getSupabaseBrowserClient();
    const parsed = catalogProductSchema.safeParse({ name, category, priceMillimes: Math.round(Number(price.replace(",", ".")) * 1000) });
    if (!client || !parsed.success || !price.trim()) {
      setMessage("Vérifiez le nom, la catégorie et le prix.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const values = { name: parsed.data.name, category: parsed.data.category, price_millimes: parsed.data.priceMillimes };
      const action = id
        ? client.from("catalog_products").update(values).eq("id", id).eq("establishment_id", establishmentId)
        : client.from("catalog_products").insert({ ...values, establishment_id: establishmentId });
      const { data, error } = await action.select("id").single();
      if (error || !data) throw new Error("Catalog save failed");
      onSave({ id: data.id, ...parsed.data });
      selectProduct("");
      setMessage("Article enregistré.");
    } catch {
      setMessage("Impossible d’enregistrer. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return <details className="surface cashier-editor">
    <summary>{t("Gérer le catalogue")}</summary>
    <form onSubmit={save}>
      <fieldset disabled={busy}>
        <label className="field">{t("Article")}<select className="input" value={id} onChange={(event) => selectProduct(event.target.value)}>
          <option value="">{t("Nouvel article")}</option>
          {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select></label>
        <label className="field">{t("Nom")}<input className="input" value={name} required maxLength={80} onChange={(event) => setName(event.target.value)} /></label>
        <label className="field">{t("Catégorie")}<select className="input" value={category} onChange={(event) => setCategory(event.target.value as CatalogCategory)}>
          {catalogCategories.map((value) => <option key={value} value={value}>{t(categoryLabels[value])}</option>)}
        </select></label>
        <label className="field">{t("Prix (TND)")}<input className="input" type="number" min="0" max="1000" step="0.001" value={price} required onChange={(event) => setPrice(event.target.value)} /></label>
        <button className="btn" type="submit">{t("Enregistrer")}</button>
      </fieldset>
      {message && <p role="status">{t(message)}</p>}
    </form>
  </details>;
}
