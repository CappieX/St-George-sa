"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CheckCircle2, PackageCheck } from "lucide-react";
import { Badge, Container, buttonClass } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { localePath, routePaths } from "@/lib/routes";
import {
  emptyOrdersSnapshot,
  ordersSnapshot,
  parseOrdersSnapshot,
  subscribeStore,
} from "@/lib/store-state";

export function StoreOrderConfirmation({
  orderId,
  locale,
}: {
  orderId: string;
  locale: Locale;
}) {
  const snapshot = useSyncExternalStore(
    subscribeStore,
    ordersSnapshot,
    () => emptyOrdersSnapshot,
  );
  const order = parseOrdersSnapshot(snapshot).find((entry) => entry.id === orderId);
  const currency = new Intl.NumberFormat(locale === "am" ? "am-ET" : "en-ET");

  if (!order) {
    return (
      <Container size="narrow" className="flex flex-col items-center gap-5 border border-border bg-surface p-8 text-center sm:p-12">
        <PackageCheck aria-hidden className="h-8 w-8 text-muted" />
        <h2 className="font-display text-title text-foreground">
          {locale === "am" ? "ትዕዛዙ በዚህ መሣሪያ ላይ አልተገኘም" : "Order not found in this browser"}
        </h2>
        <p className="text-body text-muted">
          {locale === "am"
            ? "ይህ ማረጋገጫ በዚህ መሣሪያ ላይ ለተቀመጠው የሙከራ ትዕዛዝ ብቻ ነው።"
            : "Demo orders are stored only in the browser where they were placed."}
        </p>
        <Link href={localePath(locale, routePaths.store)} className={buttonClass("outline", "md")}>
          {locale === "am" ? "ወደ መደብር" : "Return to store"}
        </Link>
      </Container>
    );
  }

  return (
    <Container size="default" className="flex flex-col gap-8">
      <section className="flex flex-col items-center gap-4 border border-emerald-500/30 bg-surface p-8 text-center sm:p-12">
        <span className="grid h-14 w-14 place-items-center rounded-pill bg-emerald-500/10 text-emerald-300">
          <CheckCircle2 aria-hidden className="h-7 w-7" />
        </span>
        <Badge tone="outline">{locale === "am" ? "ትዕዛዝ ተመዝግቧል" : "Order saved in this browser"}</Badge>
        <h2 className="font-display text-heading text-foreground">
          {locale === "am" ? "እናመሰግናለን" : "Thank you for your order"}
        </h2>
        <p className="text-body text-muted">
          {locale === "am" ? "የትዕዛዝ ቁጥር" : "Order reference"}: <strong className="text-foreground">{order.id.slice(0, 8).toUpperCase()}</strong>
        </p>
        <p className="max-w-2xl text-caption leading-relaxed text-muted">
          {locale === "am"
            ? "ይህ በአካባቢው የሚሰራ ማሳያ ነው። ትዕዛዙ ወደ ክለቡ አልተላከም፤ ክፍያም አልተፈጸመም። ምርቶቹ እና ዋጋዎቹ የሙከራ ናቸው።"
            : "This is a local demo order only: it was not sent to the club and no payment was taken. Product concepts and prices are illustrative."}
        </p>
      </section>

      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="border border-border bg-surface p-5 sm:p-6">
          <h3 className="mb-5 font-display text-title-sm text-foreground">
            {locale === "am" ? "የትዕዛዝ እቃዎች" : "Items"}
          </h3>
          <ul className="flex flex-col divide-y divide-border">
            {order.items.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-surface-muted">
                  <Image src={item.image} alt="" fill sizes="4rem" className="object-cover" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{item.name}</p>
                  <p className="text-caption text-muted">
                    {[item.size, item.color, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
                    {item.personalization
                      ? ` · ${item.personalization.name} #${item.personalization.number}`
                      : ""}
                  </p>
                </div>
                <p className="text-caption tabular-nums text-foreground">
                  {currency.format(item.quantity * item.unitPriceEtb)} ETB
                </p>
              </li>
            ))}
          </ul>
        </section>
        <aside className="flex flex-col gap-4 border border-border bg-surface p-5 sm:p-6">
          <h3 className="font-display text-title-sm text-foreground">
            {locale === "am" ? "ማድረሻና ክፍያ" : "Delivery & payment"}
          </h3>
          <p className="text-body-sm text-foreground">{order.customer.name}</p>
          <p className="text-caption text-muted">{order.customer.phone}<br />{order.customer.email}</p>
          <p className="text-caption text-muted">{order.customer.address}<br />{order.customer.city}</p>
          <p className="border-t border-border pt-4 text-caption text-muted">
            {locale === "am" ? "የክፍያ ሁኔታ" : "Payment status"}: <strong className="text-club-400">{locale === "am" ? "በማድረሻ ጊዜ ይከፈላል" : "Due on delivery"}</strong>
          </p>
          <p className="font-semibold tabular-nums text-foreground">{currency.format(order.totalEtb)} ETB</p>
        </aside>
      </div>

      <Link href={localePath(locale, routePaths.store)} className={buttonClass("outline", "md", "self-start")}>
        {locale === "am" ? "ወደ መደብር ተመለስ" : "Continue shopping"}
      </Link>
    </Container>
  );
}
