import type { TicketCheckoutAdapter } from "./types";

export const effTicketing: TicketCheckoutAdapter = {
  id: "eff",
  isConfigured: () => Boolean(process.env.EFF_TICKETING_CHECKOUT_URL),
  async createSession(input) {
    const checkoutUrl = process.env.EFF_TICKETING_CHECKOUT_URL;
    if (!checkoutUrl) {
      throw new Error("EFF ticketing integration is not configured");
    }
    const url = new URL(checkoutUrl);
    url.searchParams.set("match", input.matchId);
    url.searchParams.set("quantity", String(input.quantity));
    return {
      checkoutUrl: url.toString(),
      reference: `EFF-${input.matchId}-${Date.now()}`,
    };
  },
};
