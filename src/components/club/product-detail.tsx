"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag, ZoomIn, ZoomOut } from "lucide-react";
import type { StoreProduct } from "@/types/commerce";
import { Button, buttonClass, Container } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { localePath, routePaths } from "@/lib/routes";
import { PERSONALIZATION_FEE_ETB } from "@/data/storeProducts";
import { useCartStore } from "./useCartStore";

export function ProductDetail({
  product,
  locale,
}: {
  product: StoreProduct;
  locale: Locale;
}) {
  const router = useRouter();
  const am = locale === "am";
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : (product.sizes[0] ?? ""));
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState<"front" | "back">("front");
  const [personalize, setPersonalize] = useState(false);
  const [personalName, setPersonalName] = useState("");
  const [personalNumber, setPersonalNumber] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem, openCart } = useCartStore();
  const unitPrice = product.priceEtb + (personalize ? PERSONALIZATION_FEE_ETB : 0);
  const selectedImage = view === "back" && product.backImage ? product.backImage : product.frontImage;
  const personalizationReady = !personalize || (personalName.trim().length > 0 && personalNumber.length > 0);
  const displayName = am ? product.amharicName : product.name;
  const currency = new Intl.NumberFormat(am ? "am-ET" : "en-ET");

  function addToBag() {
    if (!size || !personalizationReady) return;
    addItem(
      product,
      size,
      quantity,
      personalize
        ? { name: personalName.trim().toUpperCase(), number: personalNumber }
        : null,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  function buyNow() {
    if (!size || !personalizationReady) return;
    addItem(
      product,
      size,
      quantity,
      personalize
        ? { name: personalName.trim().toUpperCase(), number: personalNumber }
        : null,
    );
    router.push(localePath(locale, routePaths.cart));
  }

  return (
    <section className="pb-20 pt-6 sm:pt-10">
      <Container size="wide" className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.95fr)] lg:gap-14">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_55%_45%,rgba(200,16,46,0.2),transparent_48%),radial-gradient(ellipse_at_15%_90%,rgba(255,209,0,0.1),transparent_45%),#0B0B0C]">
            <div className="absolute inset-3 overflow-hidden rounded-2xl bg-[#f2f0ec] sm:inset-5">
              <div className={`absolute inset-0 transition-transform duration-300 ${zoomed ? "scale-150" : ""}`}>
                <Image
                  src={selectedImage}
                  alt={`${product.name} ${view} view`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-contain p-2"
                />
              </div>
              {view === "back" && personalize ? (
                <div className="pointer-events-none absolute left-1/2 top-[39%] flex -translate-x-1/2 flex-col items-center text-center font-display font-black uppercase leading-none text-white [text-shadow:0_1px_5px_#111]">
                  <span className="max-w-36 truncate text-[clamp(0.65rem,2vw,1.1rem)] tracking-[0.18em]">
                    {personalName || "YOUR NAME"}
                  </span>
                  <span className="mt-1 text-[clamp(2rem,7vw,4.2rem)]">
                    {personalNumber || "00"}
                  </span>
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setZoomed((value) => !value)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white text-black shadow"
            >
              {zoomed ? <ZoomOut aria-hidden className="h-4 w-4" /> : <ZoomIn aria-hidden className="h-4 w-4" />}
            </button>
          </div>
          {product.backImage ? (
            <div className="flex gap-2">
              {(["front", "back"] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  aria-pressed={view === side}
                  onClick={() => setView(side)}
                  className={`min-h-11 rounded-full border px-5 text-xs font-semibold ${
                    view === side
                      ? "border-[#FFD100] bg-[#FFD100] text-[#0B0B0C]"
                      : "border-white/15 text-white/70 hover:border-white/35"
                  }`}
                >
                  {side === "front" ? (am ? "የፊት እይታ" : "Front View") : (am ? "የኋላ እይታ" : "Back View")}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-6 lg:py-4">
          <div className="border-b border-white/10 pb-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFD100]">
              {product.sku} · {product.category}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              {displayName}
            </h2>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#FFD100]">
              {currency.format(unitPrice)} ETB
              {personalize ? <span className="ml-2 text-xs text-white/45">(+350 ETB)</span> : null}
            </p>
            <p className="mt-1 text-xs text-white/45">Catalog price · Cash on delivery demo</p>
          </div>
          <p className="text-sm leading-relaxed text-white/65">{product.description}</p>

          <fieldset>
            <legend className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-white/75">
              {am ? "መጠን ይምረጡ" : "Choose size"}
            </legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={size === option}
                  onClick={() => setSize(option)}
                  className={`min-h-11 rounded-full border px-4 text-xs font-semibold transition ${
                    size === option
                      ? "border-[#FFD100] text-[#FFD100]"
                      : "border-white/15 text-white/70 hover:border-white/35"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          {product.customizable ? (
            <div className="rounded-2xl border border-white/10 bg-[#141416] p-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-white">
                <input
                  type="checkbox"
                  checked={personalize}
                  onChange={(event) => setPersonalize(event.target.checked)}
                  className="h-4 w-4 accent-[#FFD100]"
                />
                {am ? "ማሊያውን አብጁ +350 ብር" : "Personalize Kit +350 ETB"}
              </label>
              {personalize ? (
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
                  <label className="flex min-w-0 flex-col gap-1 text-[10px] text-white/55">
                    {am ? "ስም" : "Back name"}
                    <input
                      value={personalName}
                      maxLength={12}
                      onChange={(event) =>
                        setPersonalName(event.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, ""))
                      }
                      placeholder="NATNAEL"
                      className="h-11 min-w-0 border border-white/15 bg-[#0B0B0C] px-3 text-sm text-white outline-none focus:border-[#FFD100]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] text-white/55">
                    {am ? "ቁጥር" : "Number"}
                    <input
                      type="text"
                      inputMode="numeric"
                      value={personalNumber}
                      maxLength={2}
                      onChange={(event) => setPersonalNumber(event.target.value.replace(/\D/g, "").slice(0, 2))}
                      placeholder="26"
                      className="h-11 min-w-0 border border-white/15 bg-[#0B0B0C] px-3 text-sm text-white outline-none focus:border-[#FFD100]"
                    />
                  </label>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-2 text-xs font-semibold text-white/75">
              {am ? "ብዛት" : "Quantity"}
              <span className="flex h-11 items-center rounded-full border border-white/15">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="grid h-10 w-10 place-items-center text-white/75 hover:text-[#FFD100]"
                >
                  <Minus aria-hidden className="h-4 w-4" />
                </button>
                <output className="min-w-8 text-center tabular-nums text-white">{quantity}</output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                  className="grid h-10 w-10 place-items-center text-white/75 hover:text-[#FFD100]"
                >
                  <Plus aria-hidden className="h-4 w-4" />
                </button>
              </span>
            </label>
            <span className="pb-3 text-xs text-emerald-300">
              {am ? "ለማዘዝ ዝግጁ" : "Available to order"}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={addToBag} disabled={!size || !personalizationReady}>
              {added ? <Check aria-hidden className="h-4 w-4" /> : <ShoppingBag aria-hidden className="h-4 w-4" />}
              {added ? (am ? "ተጨምሯል ✓" : "Added ✓") : (am ? "ወደ ቦርሳ ጨምር" : "Add to bag")}
            </Button>
            <button
              type="button"
              onClick={buyNow}
              disabled={!size || !personalizationReady}
              className={buttonClass("outline", "md", "disabled:cursor-not-allowed disabled:opacity-45")}
            >
              {am ? "አሁን ይግዙ" : "Buy now"}
            </button>
          </div>

          <button
            type="button"
            onClick={openCart}
            className="text-left text-xs text-white/55 underline underline-offset-4 hover:text-[#FFD100]"
          >
            {am ? "ቦርሳውን ይመልከቱ" : "View bag"}
          </button>

          <p className="border-t border-white/10 pt-5 text-xs leading-relaxed text-white/50">
            {am
              ? "ይህ የማሳያ መደብር ነው። ክፍያ በማድረሻ ጊዜ በጥሬ ገንዘብ ብቻ ይቻላል፤ ክፍያ በመስመር ላይ አይወሰድም።"
              : "Local demo only. Cash on delivery is the only active payment method; no online payment is collected and orders are not transmitted to the club."}
          </p>
        </div>
      </Container>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#141416]/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-24">
            <p className="text-[9px] uppercase tracking-[0.12em] text-white/45">{am ? "ጠቅላላ" : "Total"}</p>
            <p className="text-sm font-bold tabular-nums text-[#FFD100]">{currency.format(unitPrice * quantity)} ETB</p>
          </div>
          <button
            type="button"
            onClick={addToBag}
            disabled={!size || !personalizationReady}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#C8102E] px-4 text-sm font-bold text-white disabled:opacity-45"
          >
            {added ? <Check aria-hidden className="h-4 w-4" /> : <ShoppingBag aria-hidden className="h-4 w-4" />}
            {added ? (am ? "ተጨምሯል ✓" : "Added ✓") : (am ? "ወደ ቦርሳ ጨምር" : "Add to Bag")}
          </button>
        </div>
      </div>
    </section>
  );
}
