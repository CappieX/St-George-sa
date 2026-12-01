export type TicketCheckoutAdapter = {
  readonly id: "eff";
  readonly isConfigured: () => boolean;
  createSession(input: {
    matchId: string;
    quantity: number;
  }): Promise<{ checkoutUrl: string; reference: string }>;
};
