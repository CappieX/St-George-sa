import type { PaymentStatus } from "@/types/commerce";

export type PaymentProviderId =
  | "telebirr"
  | "cbe-birr"
  | "amole"
  | "mpesa"
  | "chapa"
  | "arifpay"
  | "santimpay"
  | "paypal"
  | "stripe";

export type PaymentInitialization = {
  provider: PaymentProviderId;
  transactionReference: string;
  status: "pending";
  checkoutUrl: string | null;
};

export interface PaymentGateway {
  readonly id: PaymentProviderId;
  readonly region: "ethiopia" | "international";
  isConfigured(): boolean;
  initialize(input: {
    amountEtb: number;
    reference: string;
    callbackUrl: string;
  }): Promise<PaymentInitialization>;
  verify(transactionReference: string): Promise<PaymentStatus>;
}
