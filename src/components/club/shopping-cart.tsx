"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import type { Product } from "@/types/commerce";
import { Badge, Card, Container, buttonClass } from "@/components/ui";
import { localePath, routePaths } from "@/lib/routes";
import type { Locale } from "@/i18n/config";
import {
  cartSnapshot,
  emptyCartSnapshot,
  parseCartSnapshot,
  subscribeStore,
  writeCart,
} from "@/lib/store-state";
import { PERSONALIZATION_FEE_ETB } from "@/data/storeProducts";

export function ShoppingCart({
  products,
  locale,
}: {
  products: readonly Product[];
  locale: Locale;
}) {
  const snapshot = useSyncExternalStore(
    subscribeStore,
    cartSnapshot,
    () => emptyCartSnapshot,
  );
  const cart = parseCartSnapshot(snapshot);
  const lines = useMemo(
    () =>
      cart.flatMap((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return product ? [{ item, product }] : [];
      }),
    [cart, products],
  );
  const subtotal = lines.reduce(
    (sum, { item, product }) =>
      sum +
      item.quantity *
        (product.priceEtb +
          (item.personalization ? PERSONALIZATION_FEE_ETB : 0)),
    0,
  );
  const delivery = lines.length > 0 ? 120 : 0;
  const total = subtotal + delivery;
  const currency = new Intl.NumberFormat(locale === "am" ? "am-ET" : "en-ET");

  function setQuantity(index: number, quantity: number) {
    if (quantity < 1) {
      writeCart(cart.filter((_, itemIndex) => itemIndex !== index));
      return;
    }
    writeCart(cart.map((item, itemIndex) => itemIndex === index ? { ...item, quantity } : item));
  }

  function removeItem(index: number) {
    writeCart(cart.filter((_, itemIndex) => itemIndex !== index));
  }

  if (lines.length === 0) {
    return (
      <Container size="narrow">
        <Card className="items-center gap-5 border-dashed p-10 text-center">
          <ShoppingBag aria-hidden className="h-8 w-8 text-heritage-300" />
          <Badge tone="outline">{locale === "am" ? "ጋሪዎ ባዶ ነው" : "Your bag is empty"}</Badge>
          <p className="text-body text-muted">
            {locale === "am" ? "የደጋፊ ስብስቡን ያስሱና የሚወዱትን ይምረጡ።" : "Explore the supporter collection and choose something for matchday."}
          </p>
          <Link href={localePath(locale, routePaths.store)} className={buttonClass("primary", "md")}>
            {locale === "am" ? "መደብሩን ያስሱ" : "Explore the store"}
          </Link>
        </Card>
      </Container>
    );
  }

  return (
    <Container size="wide" className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {lines.map(({ item, product }, index) => (
          <article key={`${item.productId}-${item.size}-${item.color}`} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-6">
            <Link href={localePath(locale, `${routePaths.store}/${product.slug}`)} className="relative aspect-[4/5] overflow-hidden bg-surface-muted">
              <Image src={product.frontImage} alt={product.name} fill sizes="8rem" className="object-contain bg-[#f2f0ec]" />
            </Link>
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={localePath(locale, `${routePaths.store}/${product.slug}`)} className="font-display text-title-sm text-foreground hover:text-club-400">
                    {product.name}
                  </Link>
                  <p className="mt-1 text-caption text-muted">
                    {[
                      item.size,
                      item.color,
                      item.personalization &&
                        `${item.personalization.name} · #${item.personalization.number}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <button type="button" onClick={() => removeItem(index)} aria-label={`Remove ${product.name}`} className="grid h-10 w-10 shrink-0 place-items-center text-muted hover:text-heritage-300 sm:hidden">
                  <Trash2 aria-hidden className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex h-10 items-center border border-border">
                  <button type="button" onClick={() => setQuantity(index, item.quantity - 1)} aria-label={`Decrease ${product.name} quantity`} className="grid h-9 w-9 place-items-center hover:text-club-400">
                    <Minus aria-hidden className="h-4 w-4" />
                  </button>
                  <output className="min-w-8 text-center tabular-nums">{item.quantity}</output>
                  <button type="button" onClick={() => setQuantity(index, Math.min(20, item.quantity + 1))} aria-label={`Increase ${product.name} quantity`} className="grid h-9 w-9 place-items-center hover:text-club-400">
                    <Plus aria-hidden className="h-4 w-4" />
                  </button>
                </div>
                <span className="font-semibold tabular-nums text-foreground">
                  {currency.format(
                    (product.priceEtb +
                      (item.personalization ? PERSONALIZATION_FEE_ETB : 0)) *
                      item.quantity,
                  )} ETB
                </span>
              </div>
            </div>
            <div className="hidden flex-col items-end justify-between sm:flex">
              <button type="button" onClick={() => removeItem(index)} aria-label={`Remove ${product.name}`} className="grid h-10 w-10 place-items-center text-muted hover:text-heritage-300">
                <Trash2 aria-hidden className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <aside className="flex flex-col gap-5 border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-title-sm text-foreground">
          {locale === "am" ? "የትዕዛዝ ማጠቃለያ" : "Order summary"}
        </h2>
        <dl className="flex flex-col gap-3 border-y border-border py-4 text-body-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{locale === "am" ? "ንዑስ ድምር" : "Subtotal"}</dt>
            <dd className="tabular-nums text-foreground">{currency.format(subtotal)} ETB</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{locale === "am" ? "ማድረሻ" : "Delivery"}</dt>
            <dd className="tabular-nums text-foreground">{currency.format(delivery)} ETB</dd>
          </div>
          <div className="flex justify-between gap-4 font-semibold">
            <dt className="text-foreground">{locale === "am" ? "ጠቅላላ" : "Total"}</dt>
            <dd className="tabular-nums text-club-400">{currency.format(total)} ETB</dd>
          </div>
        </dl>
        <p className="text-caption leading-relaxed text-muted">
          {locale === "am"
            ? "ማድረሻ ወጪ ለኢትዮጵያ የሙከራ ግምት ነው። ክፍያ ሲያደርሱ በገንዘብ ይከፍላሉ።"
            : "Delivery is a flat illustrative domestic estimate. Pay in cash when the order is delivered."}
        </p>
        <Link href={localePath(locale, routePaths.checkout)} className={buttonClass("primary", "md", "w-full")}>
          {locale === "am" ? "ወደ ክፍያ ይቀጥሉ" : "Continue to checkout"}
          <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
        <Link href={localePath(locale, routePaths.store)} className="text-center text-caption text-muted underline underline-offset-4 hover:text-club-400">
          {locale === "am" ? "ግዢ ይቀጥሉ" : "Continue shopping"}
        </Link>
      </aside>
    </Container>
  );
}
