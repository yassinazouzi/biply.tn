import { expect, it } from "vitest";
import { formatMillimes, orderSummary, totalMillimes } from "@/lib/cashier";

it("totals a mixed basket in integer millimes", () => {
  const lines = [
    { productId: "menu", name: "Menu chapati", priceMillimes: 12500, quantity: 2 },
    { productId: "sides", name: "Frites maison", priceMillimes: 3755, quantity: 1 },
  ];
  expect(totalMillimes(lines)).toBe(28755);
  expect(formatMillimes(totalMillimes(lines), "fr-TN")).toBe("28,755 TND");
  expect(orderSummary(lines)).toBe("2 × Menu chapati, 1 × Frites maison");
});
