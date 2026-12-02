"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { storeProducts, PERSONALIZATION_FEE_ETB } from "@/data/storeProducts";
import type { Locale } from "@/i18n/config";
import { localePath, routePaths } from "@/lib/routes";
import { useCartStore } from "./useCartStore";

const paymentOptions = [
  { value: "cash-on-delivery", label: "Cash on delivery", active: true },
  { value: "telebirr", label: "Telebirr", active: false },
  { value: "cbe-birr", label: "CBE Birr", active: false },
  { value: "card", label: "Card", active: false },
];

export function CartDrawer({ locale }: { locale: Locale }) {
  const { cart, count, drawerOpen, closeCart, openCart, setQuantity, removeItem } =
    useCartStore();
  const [paymentMethod, setPaymentMethod] = useState("cash-on-delivery");
  const dialogRef = useRef<HTMLElement>(null);
  const dragControls = useDragControls();
  const lines = useMemo(
    () =>
      cart.flatMap((item, index) => {
        const product = storeProducts.find((entry) => entry.id === item.productId);
        return product ? [{ item, product, index }] : [];
      }),
    [cart],
  );
  const subtotal = lines.reduce(
    (total, { item, product }) =>
      total +
      item.quantity *
        (product.priceEtb +
          (item.personalization ? PERSONALIZATION_FEE_ETB : 0)),
    0,
  );
  const delivery = lines.length > 0 ? 120 : 0;
  const currency = new Intl.NumberFormat(locale === "am" ? "am-ET" : "en-ET");

  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen, closeCart]);

  const text = locale === "am"
    ? {
        bag: "የግዢ ቦርሳ",
        empty: "የግዢ ቦርሳዎ ባዶ ነው",
        browse: "ምርቶችን ያስሱ",
        subtotal: "ንዑስ ድምር",
        delivery: "ማድረሻ",
        total: "ጠቅላላ",
        checkout: "ወደ ክፍያ ይቀጥሉ",
        fullBag: "ሙሉ ቦርሳውን ይመልከቱ",
        preview: "የክፍያ ዘዴ ቅድመ እይታ",
        previewNote: "ዲጂታል ክፍያዎች ገና አልተገናኙም።",
      }
    : {
        bag: "Your bag",
        empty: "Your bag is empty",
        browse: "Browse the collection",
        subtotal: "Subtotal",
        delivery: "Delivery estimate",
        total: "Total",
        checkout: "Continue to checkout",
        fullBag: "View full bag",
        preview: "Payment method preview",
        previewNote: "Digital payments are not connected. Checkout remains cash on delivery.",
      };

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {count > 0 ? (
        <button
          type="button"
          onClick={openCart}
          className="fixed inset-x-4 bottom-4 z-30 flex min-h-12 items-center justify-between rounded-full border border-white/15 bg-[#C8102E] px-5 text-sm font-bold text-white shadow-xl md:hidden"
          aria-label={`${count} items in bag. Open shopping bag`}
        >
          <span className="inline-flex items-center gap-2">
            <ShoppingBag aria-hidden className="h-4 w-4" />
            {text.bag} ({count})
          </span>
          <span className="tabular-nums">{currency.format(subtotal)} ETB</span>
        </button>
      ) : null}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            className="fixed inset-0 z-[110] flex items-end justify-center bg-black/70 md:items-stretch md:justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeCart();
            }}
          >
            <motion.aside
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cart-drawer-title"
              tabIndex={-1}
              drag="y"
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.12}
              onDragEnd={(_, info) => {
                if (info.offset.y > 100) closeCart();
              }}
              initial={{ x: "100%", y: 32, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              exit={{ x: "100%", y: 32, opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 280 }}
              className="flex h-[90dvh] max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#141416] text-white outline-none md:h-full md:max-h-none md:rounded-none md:rounded-l-3xl"
            >
              <div
                className="flex cursor-grab justify-center pt-3 touch-none active:cursor-grabbing md:hidden"
                onPointerDown={(event) => dragControls.start(event)}
              >
                <span className="h-1 w-10 rounded-full bg-white/25" />
              </div>
              <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD100]">
                    Saint George FC
                  </p>
                  <h2 id="cart-drawer-title" className="mt-1 font-display text-2xl">
                    {text.bag} <span className="text-white/45">({count})</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCart}
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-white/75 transition hover:border-[#FFD100] hover:text-[#FFD100]"
                  aria-label="Close shopping bag"
                >
                  <X aria-hidden className="h-5 w-5" />
                </button>
              </header>

              {lines.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                  <ShoppingBag aria-hidden className="h-10 w-10 text-[#FFD100]" />
                  <p className="font-display text-xl">{text.empty}</p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="rounded-full bg-[#C8102E] px-5 py-3 text-sm font-bold"
                  >
                    {text.browse}
                  </button>
                </div>
              ) : (
                <>
                  <ul className="flex-1 divide-y divide-white/10 overflow-y-auto overscroll-contain px-5 sm:px-7">
                    {lines.map(({ item, product, index }) => {
                      const unitPrice =
                        product.priceEtb +
                        (item.personalization ? PERSONALIZATION_FEE_ETB : 0);
                      return (
                        <li
                          key={`${item.productId}-${item.size}-${item.personalization?.name ?? ""}-${item.personalization?.number ?? ""}`}
                          className="grid grid-cols-[5.25rem_minmax(0,1fr)] gap-4 py-4"
                        >
                          <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f3f1ed]">
                            <Image
                              src={product.frontImage}
                              alt={product.name}
                              fill
                              sizes="84px"
                              className="object-contain p-1"
                            />
                          </div>
                          <div className="flex min-w-0 flex-col gap-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate font-semibold">{product.name}</p>
                                <p className="text-xs text-white/55">
                                  {[item.size, item.personalization && `${item.personalization.name} · #${item.personalization.number}`]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(index)}
                                aria-label={`Remove ${product.name}`}
                                className="grid h-9 w-9 shrink-0 place-items-center text-white/50 hover:text-red-300"
                              >
                                <Trash2 aria-hidden className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="mt-auto flex items-center justify-between gap-3">
                              <div className="inline-flex h-9 items-center rounded-full border border-white/15">
                                <button
                                  type="button"
                                  onClick={() => setQuantity(index, item.quantity - 1)}
                                  aria-label={`Decrease ${product.name} quantity`}
                                  className="grid h-8 w-8 place-items-center text-white/70 hover:text-[#FFD100]"
                                >
                                  <Minus aria-hidden className="h-3.5 w-3.5" />
                                </button>
                                <output className="min-w-6 text-center text-sm tabular-nums">
                                  {item.quantity}
                                </output>
                                <button
                                  type="button"
                                  onClick={() => setQuantity(index, item.quantity + 1)}
                                  aria-label={`Increase ${product.name} quantity`}
                                  className="grid h-8 w-8 place-items-center text-white/70 hover:text-[#FFD100]"
                                >
                                  <Plus aria-hidden className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <span className="text-sm font-bold tabular-nums">
                                {currency.format(unitPrice * item.quantity)} ETB
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="border-t border-white/10 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-7">
                    <fieldset>
                      <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-white/65">
                        {text.preview}
                      </legend>
                      <div className="grid grid-cols-2 gap-2">
                        {paymentOptions.map((option) => (
                          <label
                            key={option.value}
                            className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs ${
                              paymentMethod === option.value
                                ? "border-[#FFD100]/70 bg-[#FFD100]/10 text-white"
                                : "border-white/10 text-white/65"
                            }`}
                          >
                            <input
                              type="radio"
                              name="drawer-payment-preview"
                              value={option.value}
                              checked={paymentMethod === option.value}
                              onChange={() => setPaymentMethod(option.value)}
                              className="accent-[#FFD100]"
                            />
                            {option.label}
                            {!option.active ? (
                              <span className="ml-auto text-[9px] uppercase text-white/40">
                                Preview
                              </span>
                            ) : null}
                          </label>
                        ))}
                      </div>
                      <p className="mt-2 text-[10px] leading-relaxed text-white/45">
                        {text.previewNote}
                      </p>
                    </fieldset>
                    <dl className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-3 text-sm">
                      <div className="flex justify-between text-white/65">
                        <dt>{text.subtotal}</dt>
                        <dd className="tabular-nums">{currency.format(subtotal)} ETB</dd>
                      </div>
                      <div className="flex justify-between text-white/65">
                        <dt>{text.delivery}</dt>
                        <dd className="tabular-nums">{currency.format(delivery)} ETB</dd>
                      </div>
                      <div className="flex justify-between font-bold">
                        <dt>{text.total}</dt>
                        <dd className="tabular-nums text-[#FFD100]">
                          {currency.format(subtotal + delivery)} ETB
                        </dd>
                      </div>
                    </dl>
                    <Link
                      href={localePath(locale, routePaths.checkout)}
                      onClick={closeCart}
                      className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 text-sm font-bold transition hover:bg-[#a60c25]"
                    >
                      {text.checkout}
                      <ArrowRight aria-hidden className="h-4 w-4" />
                    </Link>
                    <Link
                      href={localePath(locale, routePaths.cart)}
                      onClick={closeCart}
                      className="mt-3 block text-center text-xs text-white/55 underline underline-offset-4 hover:text-[#FFD100]"
                    >
                      {text.fullBag}
                    </Link>
                  </div>
                </>
              )}
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
    ,
    document.body,
  );
}
