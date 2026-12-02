"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Check, Minus, Plus, ShoppingBag, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { StoreProduct } from "@/types/commerce";
import type { Locale } from "@/i18n/config";
import { PERSONALIZATION_FEE_ETB } from "@/data/storeProducts";
import { localePath, routePaths } from "@/lib/routes";
import type { Personalization } from "./useCartStore";
import { useCartStore } from "./useCartStore";

const inputClass =
  "h-11 min-w-0 border border-white/15 bg-[#0B0B0C] px-3 text-sm text-white outline-none focus:border-[#FFD100]";

export function ProductQuickViewModal({
  product,
  locale,
  onClose,
}: {
  product: StoreProduct;
  locale: Locale;
  onClose: () => void;
}) {
  const [view, setView] = useState<"front" | "back">("front");
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : (product.sizes[0] ?? ""));
  const [personalize, setPersonalize] = useState(false);
  const [personalName, setPersonalName] = useState("");
  const [personalNumber, setPersonalNumber] = useState("");
  const [added, setAdded] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { addItem, count, openCart } = useCartStore();
  const dragControls = useDragControls();
  const am = locale === "am";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  const currency = useMemo(
    () => new Intl.NumberFormat(am ? "am-ET" : "en-ET"),
    [am],
  );
  const selectedImage = view === "back" && product.backImage
    ? product.backImage
    : product.frontImage;
  const personalization: Personalization | null = personalize
    ? { name: personalName.trim().toUpperCase(), number: personalNumber }
    : null;
  const personalizationReady =
    !personalize || (personalization?.name.length && personalNumber.length);
  const unitPrice =
    product.priceEtb + (personalize ? PERSONALIZATION_FEE_ETB : 0);
  const productHref = localePath(locale, `${routePaths.store}/${product.slug}`);

  function addToBag() {
    if (!size || !personalizationReady) return;
    addItem(product, size, quantity, personalization);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-0 md:items-center md:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.section
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
          tabIndex={-1}
          drag="y"
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.12}
          onDragEnd={(_, info) => {
            if (info.offset.y > 110) onClose();
          }}
          initial={{ y: "20%", opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: "10%", opacity: 0, scale: 0.98 }}
          transition={{ type: "spring", damping: 30, stiffness: 280 }}
          className="relative flex h-[92dvh] max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#141416] text-white outline-none md:h-[min(90vh,52rem)] md:max-h-[90vh] md:max-w-5xl md:rounded-3xl"
        >
          <div
            className="flex cursor-grab justify-center pt-3 touch-none active:cursor-grabbing md:hidden"
            onPointerDown={(event) => dragControls.start(event)}
          >
            <span className="h-1 w-10 rounded-full bg-white/25" />
          </div>
          <header className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 sm:px-7">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFD100]">
                {product.sku} · {product.category}
              </p>
              <h2 id="quick-view-title" className="truncate font-display text-lg sm:text-xl">
                {am ? product.amharicName : product.name}
              </h2>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={am ? "ዝጋ" : "Close product details"}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-white/70 hover:border-[#FFD100] hover:text-[#FFD100]"
            >
              <X aria-hidden className="h-5 w-5" />
            </button>
          </header>

          <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[1.05fr_0.95fr] md:overflow-hidden">
            <div className="flex min-h-[24rem] flex-col gap-3 p-4 sm:min-h-[25rem] sm:p-6">
              <div className="relative min-h-[17rem] flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_55%_45%,rgba(200,16,46,0.2),transparent_48%),radial-gradient(ellipse_at_15%_90%,rgba(255,209,0,0.1),transparent_45%),#0B0B0C]">
                <motion.div
                  layoutId={`product-image-${product.id}`}
                  className="absolute inset-3 overflow-hidden rounded-xl bg-[#f2f0ec]"
                >
                  <motion.div
                    animate={{ scale: zoomed ? 1.65 : 1 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={selectedImage}
                      alt={`${product.name} ${view} view`}
                      fill
                      priority
                      sizes="(min-width: 768px) 48vw, 95vw"
                      className="object-contain p-2"
                    />
                    {view === "back" && personalization ? (
                      <div className="pointer-events-none absolute left-1/2 top-[39%] flex -translate-x-1/2 flex-col items-center text-center font-display font-black uppercase leading-none text-white [text-shadow:0_1px_5px_#111]">
                        <span className="max-w-36 truncate text-[clamp(0.65rem,2vw,1.1rem)] tracking-[0.18em]">
                          {personalization.name}
                        </span>
                        <span className="mt-1 text-[clamp(2rem,7vw,4.2rem)]">
                          {personalization.number}
                        </span>
                      </div>
                    ) : null}
                  </motion.div>
                </motion.div>
                <button
                  type="button"
                  onClick={() => setZoomed((value) => !value)}
                  aria-label={zoomed ? (am ? "ምስሉን አሳንስ" : "Zoom out") : (am ? "ምስሉን አሳድግ" : "Zoom in")}
                  className="absolute bottom-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/90 text-black shadow"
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
                      className={`min-h-10 rounded-full border px-4 text-xs font-semibold transition ${
                        view === side
                          ? "border-[#FFD100] bg-[#FFD100] text-[#0B0B0C]"
                          : "border-white/15 text-white/70 hover:border-white/35"
                      }`}
                    >
                      {side === "front"
                        ? (am ? "የፊት እይታ" : "Front View")
                        : (am ? "የኋላ እይታ" : "Back View")}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-5 px-5 pb-5 pt-1 md:overflow-y-auto md:px-7 md:py-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFD100]">
                  {product.badge}
                </p>
                <p className="mt-2 font-display text-2xl leading-tight sm:text-3xl">
                  {am ? product.amharicName : product.name}
                </p>
                <p className="mt-2 text-xl font-bold tabular-nums text-[#FFD100]">
                  {currency.format(unitPrice)} ETB
                  {personalize ? (
                    <span className="ml-2 text-xs font-medium text-white/50">
                      (+{PERSONALIZATION_FEE_ETB} ETB)
                    </span>
                  ) : null}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-white/65">{product.description}</p>

              <fieldset>
                <legend className="mb-2 text-xs font-bold uppercase tracking-[0.13em] text-white/75">
                  {am ? "መጠን ይምረጡ" : "Select size"}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((option) => (
                    <motion.button
                      key={option}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      aria-pressed={size === option}
                      onClick={() => setSize(option)}
                      className={`min-h-10 rounded-full border px-4 text-xs font-semibold transition ${
                        size === option
                          ? "border-[#FFD100] text-[#FFD100]"
                          : "border-white/15 text-white/70 hover:border-white/35"
                      }`}
                    >
                      {option}
                    </motion.button>
                  ))}
                </div>
              </fieldset>

              {product.customizable ? (
                <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                  <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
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
                          className={inputClass}
                          value={personalName}
                          maxLength={12}
                          autoComplete="off"
                          onChange={(event) =>
                            setPersonalName(event.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, ""))
                          }
                          placeholder="NATNAEL"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[10px] text-white/55">
                        {am ? "ቁጥር" : "Number"}
                        <input
                          className={inputClass}
                          type="text"
                          inputMode="numeric"
                          value={personalNumber}
                          maxLength={2}
                          onChange={(event) =>
                            setPersonalNumber(event.target.value.replace(/\D/g, "").slice(0, 2))
                          }
                          placeholder="26"
                        />
                      </label>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-white/60">
                  {am ? "ብዛት" : "Quantity"}
                </span>
                <div className="inline-flex h-10 items-center rounded-full border border-white/15">
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    aria-label="Decrease quantity"
                    className="grid h-9 w-9 place-items-center text-white/70 hover:text-[#FFD100]"
                  >
                    <Minus aria-hidden className="h-4 w-4" />
                  </button>
                  <output className="min-w-7 text-center text-sm tabular-nums">{quantity}</output>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                    aria-label="Increase quantity"
                    className="grid h-9 w-9 place-items-center text-white/70 hover:text-[#FFD100]"
                  >
                    <Plus aria-hidden className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <Link
                href={productHref}
                onClick={onClose}
                className="text-xs text-white/55 underline underline-offset-4 hover:text-[#FFD100]"
              >
                {am ? "ሙሉ የምርት ገጹን ይመልከቱ" : "View full product details"}
              </Link>
            </div>
          </div>

          <footer className="sticky bottom-0 flex items-center gap-3 border-t border-white/10 bg-[#141416]/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:px-7">
            <div className="hidden min-w-28 sm:block">
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/50">
                {am ? "ጠቅላላ" : "Total"}
              </p>
              <p className="font-bold tabular-nums text-[#FFD100]">
                {currency.format(unitPrice * quantity)} ETB
              </p>
            </div>
            <button
              type="button"
              onClick={addToBag}
              disabled={!size || !personalizationReady}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 text-sm font-bold text-white transition hover:bg-[#a60c25] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {added ? <Check aria-hidden className="h-4 w-4" /> : <ShoppingBag aria-hidden className="h-4 w-4" />}
              {added
                ? (am ? "ወደ ቦርሳ ተጨምሯል ✓" : "Added ✓")
                : (am ? "ወደ ቦርሳ ጨምር" : "Add to Bag")}
              {!added ? <span className="sm:hidden">· {currency.format(unitPrice * quantity)} ETB</span> : null}
            </button>
            {added ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openCart();
                }}
                className="min-h-12 rounded-full border border-[#FFD100]/45 px-4 text-xs font-semibold text-[#FFD100]"
              >
                {am ? `ቦርሳ (${count})` : `Bag (${count})`}
              </button>
            ) : null}
          </footer>
        </motion.section>
      </motion.div>
    </AnimatePresence>
    ,
    document.body,
  );
}
