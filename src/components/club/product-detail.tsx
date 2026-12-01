"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/commerce";
import { Button, buttonClass, Container } from "@/components/ui";
import { addProduct } from "./storefront";
import type { Locale } from "@/i18n/config";
import { localePath, routePaths } from "@/lib/routes";

export function ProductDetail({
  product,
  locale,
}: {
  product: Product;
  locale: Locale;
}) {
  const router = useRouter();
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : (product.sizes[0] ?? ""));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function addToBag() {
    addProduct(product, size || null, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  function buyNow() {
    addProduct(product, size || null, quantity);
    router.push(localePath(locale, routePaths.cart));
  }

  return (
    <section className="py-section">
      <Container size="wide" className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden border border-border bg-surface-muted">
          <Image
            src={product.images[0] ?? "/brand/st-george-badge.png"}
            alt={`${product.name} concept artwork`}
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
          <span className="absolute bottom-4 left-4 bg-charcoal-900/90 px-3 py-2 text-micro font-semibold uppercase tracking-[0.12em] text-club-400">
            Original supporter concept
          </span>
        </div>
        <div className="flex flex-col gap-6 lg:py-8">
          <div className="border-b border-border pb-6">
            <p className="text-micro font-semibold uppercase tracking-[0.18em] text-club-400">
              {product.category} · SUPPORTER COLLECTION
            </p>
            <h1 className="mt-3 font-display text-display-sm text-foreground sm:text-display">
              {product.name}
            </h1>
            <p className="mt-4 font-semibold tabular-nums text-title-sm text-club-400">
              {product.priceEtb.toLocaleString()} ETB
            </p>
            <p className="mt-1 text-caption text-muted">
              Indicative concept price · Delivery shown at checkout
            </p>
          </div>

          <p className="max-w-prose text-body-lg text-muted">{product.description}</p>

          {product.sizes.length > 0 ? (
            <fieldset className="flex flex-col gap-3">
              <legend className="text-caption font-semibold uppercase tracking-[0.12em] text-foreground">
                {locale === "am" ? "መጠን ይምረጡ" : "Choose size"}
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={size === option}
                    onClick={() => setSize(option)}
                    className={`min-h-11 min-w-12 border px-4 text-body-sm font-semibold transition-colors ${
                      size === option
                        ? "border-club-400 bg-club-400 text-charcoal-900"
                        : "border-border bg-surface text-foreground hover:border-club-400"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-2 text-caption font-semibold text-foreground">
              {locale === "am" ? "ብዛት" : "Quantity"}
              <span className="flex h-11 items-center border border-border">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="grid h-10 w-10 place-items-center text-foreground hover:text-club-400"
                >
                  <Minus aria-hidden className="h-4 w-4" />
                </button>
                <output className="min-w-8 text-center tabular-nums">{quantity}</output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                  className="grid h-10 w-10 place-items-center text-foreground hover:text-club-400"
                >
                  <Plus aria-hidden className="h-4 w-4" />
                </button>
              </span>
            </label>
            <span className="pb-3 text-caption text-emerald-300">
              {product.inStock
                ? (locale === "am" ? "ለማዘዝ ዝግጁ" : "Available to order")
                : (locale === "am" ? "ከክምችት ውጭ" : "Out of stock")}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={addToBag} disabled={!product.inStock || !size && product.sizes.length > 0}>
              {added ? <Check aria-hidden className="h-4 w-4" /> : <ShoppingBag aria-hidden className="h-4 w-4" />}
              {added ? (locale === "am" ? "ወደ ጋሪ ተጨምሯል" : "Added to bag") : (locale === "am" ? "ወደ ጋሪ ጨምር" : "Add to bag")}
            </Button>
            <button
              type="button"
              onClick={buyNow}
              disabled={!product.inStock || !size && product.sizes.length > 0}
              className={buttonClass("outline", "md")}
            >
              {locale === "am" ? "አሁን ይግዙ" : "Buy now"}
            </button>
          </div>

          <div className="border-t border-border pt-5">
            <p className="text-body-sm font-semibold text-foreground">
              {locale === "am" ? "ከትዕዛዝ በኋላ ይክፈሉ" : "Pay when your order arrives"}
            </p>
            <p className="mt-1 text-caption text-muted">
              {locale === "am"
                ? "የመክፈያ ዘዴ: በማድረሻ ጊዜ ገንዘብ። ይህ ገጽ የባንክ ወይም የካርድ ክፍያ አይወስድም።"
                : "Payment method: cash on delivery. This storefront does not collect card or wallet details."}
            </p>
          </div>
          <p className="border-l-2 border-club-400 pl-4 text-caption leading-relaxed text-muted">
            Concept product art and ETB prices are locally authored to demonstrate the store; they are not confirmation of official club merchandise or live inventory.
          </p>
        </div>
      </Container>
    </section>
  );
}
