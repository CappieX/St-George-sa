"use client";

import Image from "next/image";
import { useMemo, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import type { Product } from "@/types/commerce";
import { Badge, Container, buttonClass } from "@/components/ui";
import { localePath, routePaths } from "@/lib/routes";
import type { Locale } from "@/i18n/config";
import {
  cartSnapshot,
  emptyCartSnapshot,
  parseCartSnapshot,
  saveOrder,
  subscribeStore,
} from "@/lib/store-state";
import { PERSONALIZATION_FEE_ETB } from "@/data/storeProducts";

export function StoreCheckout({
  products,
  locale,
}: {
  products: readonly Product[];
  locale: Locale;
}) {
  const router = useRouter();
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

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lines.length === 0) return;
    const form = new FormData(event.currentTarget);
    const id = crypto.randomUUID();
    saveOrder({
      id,
      createdAt: new Date().toISOString(),
      status: "received",
      paymentStatus: "payment-due",
      paymentMethod: "cash-on-delivery",
      customer: {
        name: String(form.get("name")).trim(),
        email: String(form.get("email")).trim(),
        phone: String(form.get("phone")).trim(),
        city: String(form.get("city")).trim(),
        address: String(form.get("address")).trim(),
      },
      items: lines.map(({ item, product }) => ({
        productId: product.id,
        name: product.name,
        image: product.frontImage,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        personalization: item.personalization,
        unitPriceEtb:
          product.priceEtb +
          (item.personalization ? PERSONALIZATION_FEE_ETB : 0),
      })),
      subtotalEtb: subtotal,
      deliveryEtb: delivery,
      totalEtb: total,
    });
    router.push(localePath(locale, `${routePaths.store}/orders/${id}`));
  }

  if (lines.length === 0) {
    return (
      <Container size="narrow" className="flex flex-col items-center gap-5 border border-border bg-surface p-8 text-center sm:p-12">
        <Badge tone="outline">{locale === "am" ? "ጋሪዎ ባዶ ነው" : "Your bag is empty"}</Badge>
        <p className="text-body text-muted">
          {locale === "am" ? "በመጀመሪያ ምርት ወደ ጋሪ ያክሉ።" : "Add a product to your bag before checking out."}
        </p>
        <a href={localePath(locale, routePaths.store)} className={buttonClass("primary", "md")}>
          {locale === "am" ? "ወደ መደብር" : "Back to store"}
        </a>
      </Container>
    );
  }

  return (
    <Container size="wide" className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <form onSubmit={submitOrder} className="flex flex-col gap-8">
        <fieldset className="grid gap-5 border border-border bg-surface p-5 sm:grid-cols-2 sm:p-7">
          <legend className="px-2 font-display text-title-sm text-foreground">
            {locale === "am" ? "1. የመገኛ መረጃ" : "1. Contact details"}
          </legend>
          <label className="flex flex-col gap-2 text-caption font-medium text-foreground">
            {locale === "am" ? "ሙሉ ስም" : "Full name"}
            <input name="name" autoComplete="name" required maxLength={100} className="h-12 border border-border bg-charcoal-900 px-3 text-body-sm text-foreground outline-none focus:border-club-400" />
          </label>
          <label className="flex flex-col gap-2 text-caption font-medium text-foreground">
            {locale === "am" ? "ኢሜይል" : "Email"}
            <input name="email" type="email" autoComplete="email" required maxLength={254} className="h-12 border border-border bg-charcoal-900 px-3 text-body-sm text-foreground outline-none focus:border-club-400" />
          </label>
          <label className="flex flex-col gap-2 text-caption font-medium text-foreground sm:col-span-2">
            {locale === "am" ? "ስልክ ቁጥር" : "Phone number"}
            <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required minLength={7} maxLength={24} placeholder="+251..." className="h-12 border border-border bg-charcoal-900 px-3 text-body-sm text-foreground outline-none focus:border-club-400" />
          </label>
        </fieldset>

        <fieldset className="grid gap-5 border border-border bg-surface p-5 sm:grid-cols-2 sm:p-7">
          <legend className="px-2 font-display text-title-sm text-foreground">
            {locale === "am" ? "2. የማድረሻ አድራሻ" : "2. Delivery address"}
          </legend>
          <label className="flex flex-col gap-2 text-caption font-medium text-foreground">
            {locale === "am" ? "ከተማ / ክልል" : "City / region"}
            <input name="city" autoComplete="address-level2" required maxLength={100} defaultValue="Addis Ababa" className="h-12 border border-border bg-charcoal-900 px-3 text-body-sm text-foreground outline-none focus:border-club-400" />
          </label>
          <label className="flex flex-col gap-2 text-caption font-medium text-foreground">
            {locale === "am" ? "የጎዳና አድራሻ" : "Street address"}
            <input name="address" autoComplete="street-address" required maxLength={200} className="h-12 border border-border bg-charcoal-900 px-3 text-body-sm text-foreground outline-none focus:border-club-400" />
          </label>
        </fieldset>

        <fieldset className="flex flex-col gap-3 border border-border bg-surface p-5 sm:p-7">
          <legend className="px-2 font-display text-title-sm text-foreground">
            {locale === "am" ? "3. ክፍያ" : "3. Payment"}
          </legend>
          <label className="flex cursor-pointer items-start gap-3 border border-club-400/60 bg-charcoal-900 p-4">
            <input type="radio" name="payment" value="cash-on-delivery" defaultChecked className="mt-1 accent-[#ffd43b]" />
            <span className="flex flex-col gap-1">
              <span className="font-semibold text-foreground">{locale === "am" ? "በማድረሻ ጊዜ ገንዘብ" : "Cash on delivery"}</span>
              <span className="text-caption text-muted">
                {locale === "am" ? "አሁን የካርድ ወይም የዲጂታል ክፍያ አይወሰድም።" : "No card or wallet payment is collected online. Pay the delivery agent in cash."}
              </span>
            </span>
          </label>
        </fieldset>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button type="submit" className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
            <LockKeyhole aria-hidden className="h-4 w-4" />
            {locale === "am" ? "ትዕዛዝ ያስገቡ" : "Place order"}
          </button>
          <a href={localePath(locale, routePaths.cart)} className="inline-flex min-h-11 items-center justify-center gap-2 px-4 text-caption text-muted hover:text-club-400">
            <ArrowLeft aria-hidden className="h-4 w-4" />
            {locale === "am" ? "ወደ ጋሪ ተመለስ" : "Back to bag"}
          </a>
        </div>
      </form>

      <aside className="flex flex-col gap-5 border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-title-sm text-foreground">
          {locale === "am" ? "ትዕዛዝዎ" : "Your order"}
        </h2>
        <ul className="flex flex-col gap-4">
          {lines.map(({ item, product }) => (
            <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-surface-muted">
                <Image src={product.frontImage} alt="" fill sizes="4rem" className="object-contain bg-[#f2f0ec]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-body-sm text-foreground">{product.name}</p>
                <p className="text-caption text-muted">
                  {item.quantity} × {item.size ?? "One size"}
                  {item.personalization
                    ? ` · ${item.personalization.name} #${item.personalization.number}`
                    : ""}
                </p>
              </div>
              <span className="text-caption tabular-nums text-foreground">
                {currency.format(
                  item.quantity *
                    (product.priceEtb +
                      (item.personalization ? PERSONALIZATION_FEE_ETB : 0)),
                )} ETB
              </span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-3 border-y border-border py-4 text-body-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">{locale === "am" ? "ንዑስ ድምር" : "Subtotal"}</dt><dd className="tabular-nums">{currency.format(subtotal)} ETB</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">{locale === "am" ? "ማድረሻ" : "Delivery"}</dt><dd className="tabular-nums">{currency.format(delivery)} ETB</dd></div>
          <div className="flex justify-between gap-4 font-bold"><dt>{locale === "am" ? "ጠቅላላ" : "Total due on delivery"}</dt><dd className="tabular-nums text-club-400">{currency.format(total)} ETB</dd></div>
        </dl>
        <p className="text-micro leading-relaxed text-muted">
          {locale === "am"
            ? "ይህ የሙከራ መደብር ሲሆን ትዕዛዙ በዚህ መሣሪያ ላይ ይቀመጣል። ከክለቡ ጋር የተገናኘ የትዕዛዝ ማድረሻ ገና የለም።"
            : "Concept items and prices are illustrative. This demo saves the order in this browser only; it does not transmit it to the club or charge a payment method."}
        </p>
      </aside>
    </Container>
  );
}
