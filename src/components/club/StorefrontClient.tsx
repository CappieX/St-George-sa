"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, Check, Search, ShoppingBag } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import type { StoreProduct } from "@/types/commerce";
import type { Locale } from "@/i18n/config";
import { useCartStore } from "./useCartStore";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

const categoryFilters = [
  "All",
  "Match Kits",
  "Training Wear",
  "Outerwear",
  "Supporter Accessories",
  "Headwear",
  "Bags & Gear",
  "Drinkware",
  "Sports & Collectibles",
] as const;

const featuredSlugs = [
  "heritage-home-shirt",
  "away-shirt",
  "anthem-track-jacket",
];

const badges: Record<string, string> = {
  "SUPPORTER FAVOURITE": "SUPPORTER FAVOURITE",
  "NEW DESIGN": "NEW DESIGN",
  TRAINING: "TRAINING",
  HERITAGE: "HERITAGE",
  ACCESSORIES: "ACCESSORIES",
  OUTERWEAR: "OUTERWEAR",
  DRINKWARE: "DRINKWARE",
  COLLECTIBLE: "SPORTS & COLLECTIBLES",
};

function ProductCard({
  product,
  locale,
  onInspect,
}: {
  product: StoreProduct;
  locale: Locale;
  onInspect: (product: StoreProduct, trigger: HTMLButtonElement) => void;
}) {
  const [added, setAdded] = useState(false);
  const { addItem } = useCartStore();
  const am = locale === "am";
  const size = product.sizes.includes("M") ? "M" : (product.sizes[0] ?? null);

  function quickAdd() {
    addItem(product, size);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1700);
  }

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#FFD100]/35">
      <button
        type="button"
        onClick={(event) => onInspect(product, event.currentTarget)}
        className="block w-full text-left"
        aria-label={`${am ? "ፈጣን እይታ" : "Quick view"}: ${product.name}`}
      >
        <motion.div
          layoutId={`product-image-${product.id}`}
          className="relative aspect-[4/4.7] overflow-hidden bg-[radial-gradient(ellipse_at_55%_45%,rgba(200,16,46,0.12),transparent_50%),#0B0B0C]"
        >
          <div className="absolute inset-2 overflow-hidden rounded-xl bg-[#f2f0ec]">
            <Image
              src={product.frontImage}
              alt={product.name}
              fill
              sizes="(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 48vw"
              className={`object-contain p-1 transition duration-500 ${product.backImage ? "group-hover:opacity-0" : "group-hover:scale-[1.035]"}`}
            />
            {product.backImage ? (
              <Image
                src={product.backImage}
                alt={`${product.name} back view`}
                fill
                sizes="(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 48vw"
                className="object-contain p-1 opacity-0 transition duration-500 group-hover:opacity-100"
              />
            ) : null}
          </div>
          <span className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate rounded-full border border-white/10 bg-[#0B0B0C]/90 px-2.5 py-1 text-[8px] font-bold tracking-[0.12em] text-[#FFD100] sm:text-[9px]">
            {badges[product.badge] ?? product.category.toUpperCase()}
          </span>
          {product.backImage ? (
            <span className="absolute bottom-3 right-3 rounded-full bg-[#0B0B0C]/85 px-2.5 py-1 text-[9px] font-medium text-white/75 opacity-0 transition group-hover:opacity-100">
              Front / Back
            </span>
          ) : null}
        </motion.div>
        <div className="flex flex-col gap-1 px-3 pt-3 sm:px-4 sm:pt-4">
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/45">
            {product.category}
          </p>
          <h3 className="line-clamp-2 min-h-10 font-display text-sm leading-tight text-white sm:text-base">
            {am ? product.amharicName : product.name}
          </h3>
        </div>
      </button>
      <div className="mt-auto flex items-center justify-between gap-2 px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
        <p className="min-w-0 text-xs font-bold tabular-nums text-[#FFD100] sm:text-sm">
          {product.priceEtb.toLocaleString()} ETB
        </p>
        <button
          type="button"
          onClick={quickAdd}
          aria-label={`${added ? "Added" : "Add"} ${product.name} to bag`}
          className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[10px] font-bold transition sm:min-h-10 sm:px-3.5 sm:text-xs ${
            added
              ? "border-[#FFD100] bg-[#FFD100] text-[#0B0B0C]"
              : "border-white/20 text-white hover:border-[#FFD100] hover:text-[#FFD100]"
          }`}
        >
          {added ? <Check aria-hidden className="h-3.5 w-3.5" /> : <ShoppingBag aria-hidden className="h-3.5 w-3.5" />}
          <span>{added ? (am ? "ተጨምሯል" : "Added") : (am ? "ጨምር" : "Add")}</span>
        </button>
      </div>
    </article>
  );
}

export function StorefrontClient({
  products,
  locale,
}: {
  products: readonly StoreProduct[];
  locale: Locale;
}) {
  const [category, setCategory] = useState<(typeof categoryFilters)[number]>("All");
  const [query, setQuery] = useState("");
  const [featuredSlug, setFeaturedSlug] = useState(featuredSlugs[0]);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const { count, openCart } = useCartStore();
  const am = locale === "am";
  const featuredProducts = featuredSlugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is StoreProduct => product !== undefined);
  const featured =
    featuredProducts.find((product) => product.slug === featuredSlug) ??
    featuredProducts[0] ??
    products[0];
  const currency = useMemo(
    () => new Intl.NumberFormat(am ? "am-ET" : "en-ET"),
    [am],
  );
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatch =
        category === "All" ||
        product.category === category ||
        (category === "Drinkware" && product.category === "Drinkware & Home");
      const queryMatch =
        !term ||
        `${product.name} ${product.amharicName} ${product.description} ${product.category} ${product.sku}`
          .toLowerCase()
          .includes(term);
      return categoryMatch && queryMatch;
    });
  }, [category, products, query]);
  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  function inspect(product: StoreProduct, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setQuickViewProduct(product);
  }

  if (!featured) return null;

  return (
    <>
      <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        <div className="relative flex min-h-[25rem] flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[radial-gradient(ellipse_at_80%_10%,rgba(200,16,46,0.22),transparent_42%),#0B0B0C] p-6 sm:min-h-[30rem] sm:p-10">
          <div className="absolute -left-16 top-16 h-56 w-56 rounded-full bg-[#C8102E]/10 blur-3xl" />
          <div className="relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#FFD100]">
              SAINT GEORGE · ADDIS ABABA
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl font-black uppercase leading-[0.9] tracking-tight text-white sm:text-7xl">
              {am ? "ቅርሱን ይልበሱ" : "WEAR THE LEGACY"}
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/60 sm:text-base">
              {am
                ? "ቀይና ወርቃማ ቀለሞች፣ የጨዋታ ቀን መንፈስ። የደጋፊ ስብስቡን ያስሱ።"
                : "Matchday spirit in the colours of the capital. Explore the Saint George supporter collection."}
            </p>
          </div>
          <div className="relative mt-8 flex flex-wrap gap-3">
            <a
              href="#collection"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C8102E] px-5 text-sm font-bold text-white transition hover:bg-[#a60c25]"
            >
              {am ? "ስብስቡን ይግዙ" : "Shop the collection"}
              <ArrowDown aria-hidden className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={openCart}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold text-white/80 transition hover:border-[#FFD100] hover:text-[#FFD100]"
            >
              {am ? "ቦርሳውን ይመልከቱ" : "View bag"} {count > 0 ? `(${count})` : ""}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative grid min-h-[25rem] overflow-hidden rounded-3xl border border-white/[0.08] bg-[#141416] sm:min-h-[30rem] sm:grid-cols-[0.8fr_1.2fr]">
          <div className="relative z-10 flex flex-col justify-between p-5 sm:p-7">
            <div className="inline-flex w-fit rounded-full border border-[#FFD100]/40 bg-[#FFD100]/10 px-3 py-1.5 text-[9px] font-bold tracking-[0.14em] text-[#FFD100]">
              CONCEPT COLLECTION · EST. 1935
            </div>
            <div className="mt-5 sm:mt-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
                FEATURED DROP
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                {featured.name}
              </h2>
              <p className="mt-2 text-sm font-bold tabular-nums text-[#FFD100]">
                {currency.format(featured.priceEtb)} ETB
              </p>
              <button
                type="button"
                onClick={(event) => inspect(featured, event.currentTarget)}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 px-4 text-xs font-semibold text-white hover:border-[#FFD100] hover:text-[#FFD100]"
              >
                {am ? "በፍጥነት ይመልከቱ" : "Quick Inspect"}
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {featuredProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  aria-pressed={featuredSlug === product.slug}
                  onClick={() => setFeaturedSlug(product.slug)}
                  className={`min-h-9 rounded-full border px-3 text-[10px] font-semibold transition ${
                    featuredSlug === product.slug
                      ? "border-[#FFD100] bg-[#FFD100] text-[#0B0B0C]"
                      : "border-white/15 text-white/65 hover:border-white/35"
                  }`}
                >
                  {product.name === "Heritage Red Supporter Shirt"
                    ? (am ? "ቅርስ ቀይ" : "Heritage Red")
                    : product.name === "Gold Away Supporter Shirt"
                      ? (am ? "ወርቃማ የውጪ" : "Gold Away")
                      : (am ? "አንቴም ጃኬት" : "Anthem Jacket")}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={(event) => inspect(featured, event.currentTarget)}
            aria-label={`Quick inspect ${featured.name}`}
            className="group relative min-h-64 overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,rgba(255,209,0,0.12),transparent_55%),#0B0B0C] sm:min-h-full"
          >
            <motion.div
              key={featured.id}
              initial={{ opacity: 0.6, scale: 0.96, rotateY: -8 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-3 overflow-hidden rounded-2xl bg-[#f2f0ec] sm:inset-5"
            >
              <Image
                src={featured.frontImage}
                alt={featured.name}
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 90vw"
                className="object-contain p-2 transition-transform duration-700 group-hover:scale-[1.035]"
              />
            </motion.div>
            <span className="absolute bottom-5 right-5 rounded-full border border-white/15 bg-[#0B0B0C]/80 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/75">
              TAP TO INSPECT
            </span>
          </button>
        </div>
      </section>

      <section id="collection" className="pt-8 sm:pt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD100]">
              {am ? "የደጋፊ ስብስብ" : "THE SUPPORTER COLLECTION"}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              {am ? "ለጨዋታ ቀን የተዘጋጀ" : "Made for matchday"}
            </h2>
          </div>
          <span className="rounded-full border border-white/10 bg-[#141416] px-3 py-1.5 text-xs tabular-nums text-white/65">
            {filtered.length} {am ? "ምርቶች" : "items"}
          </span>
        </div>

        <div className="sticky top-0 z-30 -mx-4 border-y border-white/10 bg-[#0B0B0C]/90 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="flex h-11 min-w-0 items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-4 md:max-w-xs md:flex-1">
              <Search aria-hidden className="h-4 w-4 shrink-0 text-white/40" />
              <span className="sr-only">{am ? "ምርት ይፈልጉ" : "Search merchandise"}</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={am ? "ምርት ይፈልጉ…" : "Search merchandise"}
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/35"
              />
            </label>
            <div
              className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label={am ? "የምርት ምድቦች" : "Product categories"}
            >
              {categoryFilters.map((item) => {
                const label =
                  am && item === "All" ? "ሁሉም" : item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    className={`min-h-10 shrink-0 rounded-full border px-3.5 text-[10px] font-semibold transition sm:text-xs ${
                      category === item
                        ? "border-[#FFD100] bg-[#FFD100] text-[#0B0B0C]"
                        : "border-white/10 bg-[#141416] text-white/65 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filtered.length ? (
          <ul className="grid grid-cols-2 gap-3 pt-5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <li key={product.id} className="min-w-0">
                <ProductCard
                  product={product}
                  locale={locale}
                  onInspect={inspect}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#141416] p-10 text-center">
            <p className="font-display text-xl text-white">
              {am ? "ምርት አልተገኘም" : "No products match your search"}
            </p>
            <p className="mt-2 text-sm text-white/55">
              {am ? "ሌላ ምድብ ወይም ቃል ይሞክሩ።" : "Try another category or search term."}
            </p>
          </div>
        )}
      </section>

      <AnimatePresence>
        {quickViewProduct ? (
          <ProductQuickViewModal
            key={quickViewProduct.id}
            product={quickViewProduct}
            locale={locale}
            onClose={closeQuickView}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
