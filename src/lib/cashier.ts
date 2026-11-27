export const catalogCategories = ["menus", "sandwiches", "sides", "drinks"] as const;
export type CatalogCategory = (typeof catalogCategories)[number];

export type CatalogProduct = {
  id: string;
  name: string;
  category: CatalogCategory;
  priceMillimes: number;
};

export type OrderLine = {
  productId: string;
  name: string;
  quantity: number;
  priceMillimes: number;
};

export const demoCatalog: CatalogProduct[] = [
  { id: "menu-chapati", name: "Menu chapati", category: "menus", priceMillimes: 12500 },
  { id: "menu-makloub", name: "Menu makloub", category: "menus", priceMillimes: 15500 },
  { id: "menu-burger", name: "Menu burger", category: "menus", priceMillimes: 14500 },
  { id: "chapati", name: "Chapati tunisien", category: "sandwiches", priceMillimes: 8000 },
  { id: "makloub", name: "Makloub poulet", category: "sandwiches", priceMillimes: 11500 },
  { id: "cheese", name: "Cheeseburger", category: "sandwiches", priceMillimes: 10500 },
  { id: "fries", name: "Frites maison", category: "sides", priceMillimes: 3500 },
  { id: "salad", name: "Salade méchouia", category: "sides", priceMillimes: 4500 },
  { id: "lemonade", name: "Citronnade", category: "drinks", priceMillimes: 4000 },
  { id: "water", name: "Eau minérale", category: "drinks", priceMillimes: 1500 },
];

export const maxProductQuantity = 99;
export const maxBasketLines = 30;

export function totalMillimes(lines: OrderLine[]) {
  return lines.reduce((total, line) => total + line.quantity * line.priceMillimes, 0);
}

export function orderSummary(lines: OrderLine[]) {
  return lines.map((line) => `${line.quantity} × ${line.name}`).join(", ").slice(0, 180);
}

export function formatMillimes(amount: number, locale: string) {
  const number = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return `${number.format(amount / 1000)} TND`;
}
