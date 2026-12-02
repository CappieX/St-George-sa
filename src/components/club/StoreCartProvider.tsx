"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { StoreProduct } from "@/types/commerce";
import type { Locale } from "@/i18n/config";
import {
  cartSnapshot,
  emptyCartSnapshot,
  parseCartSnapshot,
  subscribeStore,
  writeCart,
} from "@/lib/store-state";
import { CartStoreContext, type Personalization } from "./useCartStore";
import { CartDrawer } from "./CartDrawer";
import { useSyncExternalStore } from "react";

export function StoreCartProvider({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const snapshot = useSyncExternalStore(
    subscribeStore,
    cartSnapshot,
    () => emptyCartSnapshot,
  );
  const cart = parseCartSnapshot(snapshot);

  const addItem = useCallback(
    (
      product: StoreProduct,
      size: string | null,
      quantity = 1,
      personalization: Personalization | null = null,
    ) => {
      const current = parseCartSnapshot(cartSnapshot());
      const existingIndex = current.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          item.personalization?.name === personalization?.name &&
          item.personalization?.number === personalization?.number,
      );
      if (existingIndex < 0) {
        writeCart([
          ...current,
          {
            productId: product.id,
            quantity: Math.min(20, quantity),
            size,
            color: null,
            personalization,
          },
        ]);
        return;
      }
      writeCart(
        current.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
            : item,
        ),
      );
    },
    [],
  );

  const setQuantity = useCallback((index: number, quantity: number) => {
    const current = parseCartSnapshot(cartSnapshot());
    writeCart(
      quantity < 1
        ? current.filter((_, itemIndex) => itemIndex !== index)
        : current.map((item, itemIndex) =>
            itemIndex === index
              ? { ...item, quantity: Math.min(20, quantity) }
              : item,
          ),
    );
  }, []);

  const removeItem = useCallback((index: number) => {
    const current = parseCartSnapshot(cartSnapshot());
    writeCart(current.filter((_, itemIndex) => itemIndex !== index));
  }, []);

  const clearCart = useCallback(() => writeCart([]), []);
  const openCart = useCallback(() => setDrawerOpen(true), []);
  const closeCart = useCallback(() => setDrawerOpen(false), []);
  const count = cart.reduce((total, item) => total + item.quantity, 0);

  const value = useMemo(
    () => ({
      cart,
      count,
      drawerOpen,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
    }),
    [cart, count, drawerOpen, addItem, setQuantity, removeItem, clearCart, openCart, closeCart],
  );

  return (
    <CartStoreContext.Provider value={value}>
      {children}
      <CartDrawer locale={locale} />
    </CartStoreContext.Provider>
  );
}
