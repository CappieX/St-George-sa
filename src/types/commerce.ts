import { z } from "zod";

export const storeProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  sku: z.string(),
  name: z.string(),
  amharicName: z.string(),
  description: z.string().nullable(),
  priceEtb: z.number().int().nonnegative(),
  category: z.string(),
  badge: z.string(),
  sizes: z.array(z.string()),
  frontImage: z.string(),
  backImage: z.string().nullable(),
  customizable: z.boolean(),
});
export type StoreProduct = z.infer<typeof storeProductSchema>;
export type Product = StoreProduct;

export const cartItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  size: z.string().nullable(),
  color: z.string().nullable(),
  personalization: z
    .object({
      name: z.string().max(12),
      number: z.string().max(2),
    })
    .nullable()
    .default(null),
});
export type CartItem = z.infer<typeof cartItemSchema>;

export const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  image: z.string(),
  quantity: z.number().int().positive(),
  size: z.string().nullable(),
  color: z.string().nullable(),
  personalization: z
    .object({
      name: z.string().max(12),
      number: z.string().max(2),
    })
    .nullable()
    .default(null),
  unitPriceEtb: z.number().int().nonnegative(),
});

export const orderSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  status: z.literal("received"),
  paymentStatus: z.literal("payment-due"),
  paymentMethod: z.literal("cash-on-delivery"),
  customer: z.object({
    name: z.string(),
    email: z.string().email(),
    phone: z.string(),
    address: z.string(),
    city: z.string(),
  }),
  items: z.array(orderItemSchema).min(1),
  subtotalEtb: z.number().int().nonnegative(),
  deliveryEtb: z.number().int().nonnegative(),
  totalEtb: z.number().int().nonnegative(),
});
export type Order = z.infer<typeof orderSchema>;

export type PaymentStatus =
  | "pending"
  | "successful"
  | "failed"
  | "cancelled"
  | "refunded";
