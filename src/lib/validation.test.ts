import { describe, expect, it } from "vitest";
import { catalogOrderSchema, createEntrySchema, statusUpdateSchema } from "@/lib/validation";

describe("API input validation", () => {
  it("accepts bounded order data and rejects invalid amounts", () => {
    const input = { customerName: " Yasmine ", item: "Ojja", amount: 14.5, establishmentId: "11111111-1111-4111-8111-111111111111" };
    expect(createEntrySchema.parse(input).customerName).toBe("Yasmine");
    expect(createEntrySchema.safeParse({ ...input, amount: -1 }).success).toBe(false);
    expect(createEntrySchema.safeParse({ ...input, customerName: "x".repeat(81) }).success).toBe(false);
  });

  it("accepts only known queue states", () => {
    expect(statusUpdateSchema.safeParse({ status: "ready" }).success).toBe(true);
    expect(statusUpdateSchema.safeParse({ status: "admin" }).success).toBe(false);
  });

  it("rejects duplicate products and fractional quantities in catalog baskets", () => {
    const item = { productId: "44444444-4444-4444-8444-444444444444", quantity: 2, expectedPriceMillimes: 12500 };
    const order = { establishmentId: "11111111-1111-4111-8111-111111111111", customerName: "", items: [item] };
    expect(catalogOrderSchema.safeParse(order).success).toBe(true);
    expect(catalogOrderSchema.safeParse({ ...order, items: [item, item] }).success).toBe(false);
    expect(catalogOrderSchema.safeParse({ ...order, items: [{ ...item, quantity: 1.5 }] }).success).toBe(false);
  });
});
