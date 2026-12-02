# Store checkout and payment integration

The storefront includes a **payment-method preview** in the bag drawer for
Telebirr, CBE Birr and card alongside the active cash-on-delivery demo. These
digital choices are presentation-only: selecting one does not authorize or
collect payment and does not change checkout's cash-on-delivery order status.

## What works without configuration

The storefront runs without payment credentials or external services. It
supports a local demo checkout with **cash on delivery**:

- Cart contents and demo order confirmations are stored in the visitor's
  browser (`localStorage`).
- The order is marked `received` with payment `payment-due`.
- No money is captured and the order is not sent to Saint George FC.
- Concept product designs, stock state, ETB prices and the delivery estimate
  are local demonstration data, not a confirmed club catalogue.

This mode makes the shopping journey demonstrable; it is not a production
fulfillment system. Do not promise delivery or treat a locally saved order as
an order received by the club.

## Real payments are not activated

An API payment cannot be made operational without a merchant account, provider
credentials, server-side order storage, a public callback URL, and the
provider's current API and webhook documentation. Those requirements cannot be
removed by code or safely replaced with a fake success state.

The application currently exposes a typed gateway seam in
`src/lib/payments/types.ts`. `paymentGateways` in
`src/lib/payments/index.ts` is intentionally empty, so no unavailable provider
is shown as ready and no frontend can claim that a payment succeeded.

## Provider integration contract

When the club has an approved merchant account and has selected its provider:

1. Implement a server-only `PaymentGateway` adapter. Keep all credentials in
   server-only environment variables or a managed secret store; never use
   `NEXT_PUBLIC_*` for secrets.
2. Create and persist the pending order server-side. Calculate the amount from
   the trusted product catalogue and inventory, not from browser-submitted
   prices. Give the order and provider transaction unique, idempotent
   references.
3. Initialize provider-hosted checkout from a server route and return only the
   hosted checkout URL and opaque transaction reference to the browser. Do not
   collect or store card details.
4. Verify the provider's signed webhook on the server, including signature,
   timestamp/replay window, amount, currency, merchant account, and reference.
   Treat browser redirects as navigation only, never as payment confirmation.
5. Apply status changes idempotently and retain an audit/reconciliation trail.
   Keep `pending`, `successful`, `failed`, `cancelled`, and `refunded` states
   distinct; do not convert a timeout or unknown response into success.
6. Add provider-specific sandbox tests for success, duplicate webhooks,
   invalid signatures, amount/reference mismatch, failure, cancellation, and
   timeout before enabling production traffic.

Possible Ethiopia-oriented providers to assess with the club include Chapa,
ArifPay and SantimPay, plus any wallet methods each provider currently
supports. Telebirr, CBE Birr, Amole, M-Pesa Ethiopia and other wallets must not
be presented as available until the chosen authorized provider confirms
merchant eligibility, API access, settlement, supported methods and production
onboarding. International card/PayPal availability likewise depends on
jurisdiction and merchant eligibility.

## EFF tickets are separate

Match tickets are not merchandise. Keep EFF ticket availability, checkout,
payment verification, ticket issuance and refund handling in a separate
authorized integration. Do not route an EFF ticket through the merchandise
gateway or issue a ticket from a frontend payment redirect.
