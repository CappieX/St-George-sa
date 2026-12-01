"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/commerce";
import { buttonClass, Card } from "@/components/ui";
import { localePath, routePaths } from "@/lib/routes";
import {
  cartSnapshot,
  emptyCartSnapshot,
  parseCartSnapshot,
  subscribeStore,
  writeCart,
} from "@/lib/store-state";
import type { Locale } from "@/i18n/config";

const categories = ["All", "Shirts", "Training", "Supporters", "Accessories"];

export function addProduct(product: Product, size: string | null, quantity = 1) {
  const cart = parseCartSnapshot(cartSnapshot());
  const existing = cart.find(
    (item) =>
      item.productId === product.id &&
      item.size === size &&
      item.color === (product.colors[0] ?? null),
  );
  if (existing) {
    writeCart(
      cart.map((item) =>
        item === existing ? { ...item, quantity: item.quantity + quantity } : item,
      ),
    );
    return;
  }
  writeCart([
    ...cart,
    {
      productId: product.id,
      quantity,
      size,
      color: product.colors[0] ?? null,
    },
  ]);
}

function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const [added, setAdded] = useState(false);
  const href = localePath(locale, `${routePaths.store}/${product.slug}`);

  function quickAdd() {
    addProduct(product, product.sizes.includes("M") ? "M" : (product.sizes[0] ?? null));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article className="group flex flex-col overflow-hidden border border-border bg-surface transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-club-400/60">
      <Link href={href} className="relative block aspect-[4/5] overflow-hidden bg-surface-muted">
        <Image
          src={product.images[0] ?? "/brand/st-george-badge.png"}
          alt={`${product.name} concept product artwork`}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover transition-transform duration-700 ease-sg-out group-hover:scale-[1.035]"
        />
        <span className="absolute left-3 top-3 bg-charcoal-900/90 px-3 py-1 text-micro font-semibold uppercase tracking-[0.12em] text-club-400">
          {product.badge === "bestseller"
            ? "Supporter favourite"
            : product.badge === "new"
              ? "New design"
              : product.badge === "limited"
                ? "Heritage"
                : product.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-1 flex-col gap-1">
          <Link href={href} className="font-display text-title-sm text-foreground hover:text-club-400">
            {product.name}
          </Link>
          <p className="text-caption text-muted">{product.category}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold tabular-nums text-foreground">
              {product.priceEtb.toLocaleString()} ETB
            </p>
            <p className="text-micro text-muted">Indicative concept price</p>
          </div>
          <button
            type="button"
            onClick={quickAdd}
            className={buttonClass(
              added ? "secondary" : "outline",
              "sm",
              "min-h-11 shrink-0",
            )}
            aria-label={`${added ? "Added" : "Add"} ${product.name} to cart`}
          >
            {added ? <Check aria-hidden className="h-4 w-4" /> : <ShoppingBag aria-hidden className="h-4 w-4" />}
            <span className="hidden sm:inline">{added ? "Added" : "Add"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function Storefront({
  products,
  locale,
}: {
  products: readonly Product[];
  locale: Locale;
}) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const cart = useSyncExternalStore(
    subscribeStore,
    () => cartSnapshot(),
    () => emptyCartSnapshot,
  );
  const count = parseCartSnapshot(cart).reduce((sum, item) => sum + item.quantity, 0);
  const filtered = useMemo(
    () =>
      products.filter((product) => {
        const categoryMatch = category === "All" || product.category === category;
        const queryMatch = `${product.name} ${product.description ?? ""} ${product.category}`
          .toLowerCase()
          .includes(query.toLowerCase().trim());
        return categoryMatch && queryMatch;
      }),
    [category, products, query],
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-micro font-semibold uppercase tracking-[0.18em] text-club-400">
            {locale === "am" ? "የደጋፊ ስብስብ" : "THE SUPPORTER COLLECTION"}
          </p>
          <h2 className="mt-2 font-display text-heading text-foreground">
            {locale === "am" ? "የመጀመሪያ ስብስብ" : "Made for matchday"}
          </h2>
        </div>
        <Link href={localePath(locale, routePaths.cart)} className={buttonClass("outline", "sm")}>
          <ShoppingBag aria-hidden className="h-4 w-4" />
          {locale === "am" ? "ጋሪ" : "Cart"} <span className="tabular-nums">({count})</span>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_auto] sm:items-center">
        <label className="flex h-11 items-center border border-border bg-surface px-3">
          <span className="sr-only">Search merchandise</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={locale === "am" ? "ምርት ይፈልጉ…" : "Search merchandise"}
            className="min-w-0 flex-1 bg-transparent text-body-sm text-foreground outline-none placeholder:text-muted"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Product categories">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`min-h-11 shrink-0 border px-3 text-caption font-medium transition-colors ${
                category === item
                  ? "border-club-400 bg-club-400 text-charcoal-900"
                  : "border-border bg-surface text-muted hover:border-club-400 hover:text-foreground"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} locale={locale} />
            </li>
          ))}
        </ul>
      ) : (
        <Card className="items-center gap-3 border-dashed p-10 text-center">
          <p className="font-display text-title text-foreground">
            {locale === "am" ? "ምርት አልተገኘም" : "No products match your search"}
          </p>
          <p className="text-body-sm text-muted">
            {locale === "am" ? "ሌላ ምድብ ወይም ቃል ይሞክሩ።" : "Try another category or search term."}
          </p>
        </Card>
      )}
    </div>
  );
}

export function CartCountLink({ locale }: { locale: Locale }) {
  const cart = useSyncExternalStore(
    subscribeStore,
    () => cartSnapshot(),
    () => emptyCartSnapshot,
  );
  const count = parseCartSnapshot(cart).reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link
      href={localePath(locale, routePaths.cart)}
      aria-label={`${count} items in shopping cart`}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-pill border border-charcoal-700 text-ivory-100/85 transition-colors hover:border-club-400 hover:text-club-400"
    >
      <ShoppingBag aria-hidden className="h-4 w-4" />
      {count > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-pill bg-heritage-500 px-1 text-micro font-bold text-ivory-50">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
