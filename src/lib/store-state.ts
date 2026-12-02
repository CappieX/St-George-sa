"use client";

import { cartItemSchema, orderSchema, type CartItem, type Order } from "@/types/commerce";
import type { z } from "zod";

const CART_KEY = "sgfc-store-cart-v1";
const ORDERS_KEY = "sgfc-store-orders-v1";
const STORE_EVENT = "sgfc-store-state";

function readList<T>(
  key: string,
  schema: z.ZodType<T[]>,
): T[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key);
  return raw === null ? [] : parseListSnapshot(raw, schema, key);
}

export function readCart(): CartItem[] {
  return readList(CART_KEY, cartItemSchema.array());
}

export function readOrders(): Order[] {
  return readList(ORDERS_KEY, orderSchema.array());
}

function emitChange() {
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function writeCart(items: CartItem[]) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  emitChange();
}

export function saveOrder(order: Order) {
  const parsed = orderSchema.parse(order);
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify([parsed, ...readOrders()]));
  writeCart([]);
}

export function subscribeStore(callback: () => void) {
  window.addEventListener(STORE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(STORE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export const emptyCartSnapshot = "[]";
export function cartSnapshot() {
  return typeof window === "undefined" ? emptyCartSnapshot : window.localStorage.getItem(CART_KEY) ?? emptyCartSnapshot;
}

export const emptyOrdersSnapshot = "[]";
export function ordersSnapshot() {
  return typeof window === "undefined" ? emptyOrdersSnapshot : window.localStorage.getItem(ORDERS_KEY) ?? emptyOrdersSnapshot;
}

export function parseCartSnapshot(snapshot: string): CartItem[] {
  return parseListSnapshot(snapshot, cartItemSchema.array(), CART_KEY);
}

export function parseOrdersSnapshot(snapshot: string): Order[] {
  return parseListSnapshot(snapshot, orderSchema.array(), ORDERS_KEY);
}

function parseListSnapshot<T>(
  snapshot: string,
  schema: z.ZodType<T[]>,
  key: string,
): T[] {
  let value: unknown;
  try {
    value = JSON.parse(snapshot);
  } catch (error) {
    console.error(`Could not read saved store data (${key}).`, error);
    return [];
  }
  const result = schema.safeParse(value);
  if (!result.success) {
    console.error(`Saved store data has an invalid shape (${key}).`, result.error);
    return [];
  }
  return result.data;
}
