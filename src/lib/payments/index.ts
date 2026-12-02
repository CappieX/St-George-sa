import type { PaymentGateway } from "./types";

export const paymentGateways: readonly PaymentGateway[] = [];

export function availablePaymentGateways() {
  return paymentGateways.filter((gateway) => gateway.isConfigured());
}
