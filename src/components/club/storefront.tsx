"use client";

import { ShoppingBag } from "lucide-react";
import { StorefrontClient } from "./StorefrontClient";
import { useCartStore } from "./useCartStore";
import type { StoreProduct } from "@/types/commerce";
import type { Locale } from "@/i18n/config";

export function Storefront({
  products,
  locale,
}: {
  products: readonly StoreProduct[];
  locale: Locale;
}) {
  return <StorefrontClient products={products} locale={locale} />;
}

export function CartCountLink({ locale }: { locale: Locale }) {
  const { count, openCart } = useCartStore();
  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={locale === "am" ? `በቦርሳ ውስጥ ${count} ዕቃዎች` : `${count} items in shopping bag`}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-charcoal-700 text-ivory-100/85 transition-colors hover:border-club-400 hover:text-club-400"
    >
      <ShoppingBag aria-hidden className="h-4 w-4" />
      {count > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-heritage-500 px-1 text-micro font-bold text-ivory-50">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </button>
  );
}
