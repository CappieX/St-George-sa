"use client";

import { createContext, useContext } from "react";
import type { CartItem, StoreProduct } from "@/types/commerce";

export type Personalization = {
  name: string;
  number: string;
};

export type CartStore = {
  cart: CartItem[];
  count: number;
  drawerOpen: boolean;
  addItem: (
    product: StoreProduct,
    size: string | null,
    quantity?: number,
    personalization?: Personalization | null,
  ) => void;
  setQuantity: (index: number, quantity: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
};

export const CartStoreContext = createContext<CartStore | null>(null);

export function useCartStore(): CartStore {
  const store = useContext(CartStoreContext);
  if (!store) {
    throw new Error("useCartStore must be used inside StoreCartProvider.");
  }
  return store;
}
