"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { PackageCheck, ReceiptText } from "lucide-react";
import { Badge, Card, Container } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { localePath, routePaths } from "@/lib/routes";
import {
  emptyOrdersSnapshot,
  ordersSnapshot,
  parseOrdersSnapshot,
  subscribeStore,
} from "@/lib/store-state";

export function CustomerOrders({ locale }: { locale: Locale }) {
  const snapshot = useSyncExternalStore(
    subscribeStore,
    ordersSnapshot,
    () => emptyOrdersSnapshot,
  );
  const orders = parseOrdersSnapshot(snapshot);
  const currency = new Intl.NumberFormat(locale === "am" ? "am-ET" : "en-ET");

  if (orders.length === 0) {
    return (
      <Container size="narrow">
        <Card className="items-center gap-5 border-dashed p-10 text-center">
          <ReceiptText aria-hidden className="h-8 w-8 text-heritage-300" />
          <Badge tone="outline">{locale === "am" ? "ትዕዛዝ የለም" : "No local orders yet"}</Badge>
          <p className="text-body text-muted">
            {locale === "am" ? "ከመደብሩ ትዕዛዝ ካስገቡ በኋላ እዚህ ይታያል።" : "Orders placed in this browser will appear here."}
          </p>
          <Link href={localePath(locale, routePaths.store)} className="text-caption font-semibold text-club-400 underline underline-offset-4">
            {locale === "am" ? "ወደ መደብር ይሂዱ" : "Visit the store"}
          </Link>
        </Card>
      </Container>
    );
  }

  return (
    <Container size="default" className="flex flex-col gap-5">
      <p className="border-l-2 border-club-400 bg-surface px-4 py-3 text-caption leading-relaxed text-muted">
        {locale === "am"
          ? "ይህ የአካባቢ የሙከራ ታሪክ በዚህ መሣሪያ ላይ ብቻ ይቀመጣል።"
          : "This is browser-local demo history only; it is not connected to a club order system."}
      </p>
      <ul className="flex flex-col gap-4">
        {orders.map((order) => (
          <li key={order.id}>
            <Card className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center bg-heritage-500/15 text-heritage-300">
                  <PackageCheck aria-hidden className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">
                    {locale === "am" ? "ትዕዛዝ" : "Order"} {order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-caption text-muted">
                    <time dateTime={order.createdAt}>
                      {new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", { dateStyle: "medium" }).format(new Date(order.createdAt))}
                    </time>
                    {" · "}{order.items.reduce((sum, item) => sum + item.quantity, 0)} {locale === "am" ? "እቃ" : "items"}
                    {" · "}{locale === "am" ? "በማድረሻ ጊዜ ይከፈላል" : "Payment due on delivery"}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="font-semibold tabular-nums text-club-400">{currency.format(order.totalEtb)} ETB</span>
                <Link
                  href={localePath(locale, `${routePaths.store}/orders/${order.id}`)}
                  className="min-h-10 border border-border px-3 py-2 text-caption text-foreground hover:border-club-400"
                >
                  {locale === "am" ? "ዝርዝር" : "Details"}
                </Link>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
  );
}
