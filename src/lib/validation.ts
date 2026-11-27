import { z } from "zod";
import { catalogCategories, maxBasketLines, maxProductQuantity } from "@/lib/cashier";

export const createEntrySchema = z.object({
  customerName: z.string().trim().min(1).max(80),
  item: z.string().trim().min(1).max(180),
  amount: z.number().finite().min(0).max(1_000_000),
  establishmentId: z.string().uuid(),
});

export const statusUpdateSchema = z.object({
  status: z.enum(["waiting", "preparing", "ready", "picked_up", "cancelled"]),
});

export const catalogOrderSchema = z.object({
  establishmentId: z.uuid(),
  customerName: z.string().trim().max(80),
  items: z.array(z.object({
    productId: z.uuid(),
    quantity: z.number().int().min(1).max(maxProductQuantity),
    expectedPriceMillimes: z.number().int().min(0).max(1_000_000),
  })).min(1).max(maxBasketLines).refine(
    (items) => new Set(items.map((item) => item.productId)).size === items.length,
  ),
});

export const catalogProductSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum(catalogCategories),
  priceMillimes: z.number().int().min(0).max(1_000_000),
});
