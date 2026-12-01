import { z } from "zod";

export const productSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  priceEtb: z.number().int().nonnegative(),
  category: z.string(),
  sizes: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  badge: z.enum(["new", "bestseller", "limited"]).nullable(),
  inStock: z.boolean(),
  featured: z.boolean().default(false),
});
export type Product = z.infer<typeof productSchema>;

export const cartItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  size: z.string().nullable(),
  color: z.string().nullable(),
});
export type CartItem = z.infer<typeof cartItemSchema>;

export const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  image: z.string(),
  quantity: z.number().int().positive(),
  size: z.string().nullable(),
  color: z.string().nullable(),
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
