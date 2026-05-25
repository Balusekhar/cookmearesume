# Stripe Integration — Frontend Guide

This document explains how the frontend should integrate with the backend's Stripe-powered subscription flow. The backend uses the [@better-auth/stripe](https://www.better-auth.com/docs/plugins/stripe) plugin, which mounts subscription endpoints automatically under the existing better-auth handler at `/api/auth/*`.

## Plans

| Plan | Frontend slug | Billing |
|---|---|---|
| Starter Pack | `starter` | 1 month recurring |
| Chef's Special | `chefs-special` | 3 months recurring |

These slugs are what you pass to `subscription.upgrade({ plan: ... })`. Anything else is rejected.

## API endpoints

All endpoints live under `/api/auth/*` and require a valid better-auth session cookie (already established via Google OAuth). Prefer calling them through `authClient.subscription.*` — don't hit them with raw fetch unless absolutely necessary.

| Method | Path | Purpose | Called by |
|---|---|---|---|
| `POST` | `/api/auth/subscription/upgrade` | Create a Stripe Checkout Session, return its URL | Frontend (on upgrade click) |
| `GET` | `/api/auth/subscription/list` | List the user's subscriptions (status, plan, periodEnd, etc.) | Frontend (e.g. on dashboard load) |
| `POST` | `/api/auth/subscription/cancel` | Open the Stripe Billing Portal so the user can cancel | Frontend |
| `POST` | `/api/auth/subscription/restore` | Reverse a pending cancellation | Frontend |
| `POST` | `/api/auth/subscription/billing-portal` | Open the Stripe Billing Portal (change card, view invoices) | Frontend |
| `POST` | `/api/auth/stripe/webhook` | Stripe → backend. Writes/updates the `subscription` row on payment events | **Stripe only** — never call from frontend |

## Frontend setup

```bash
npm install better-auth @better-auth/stripe
```

```ts
// lib/auth-client.ts
import { createAuthClient } from 'better-auth/react'; // or 'better-auth/client'
import { stripeClient } from '@better-auth/stripe/client';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL, // e.g. http://localhost:8787
  plugins: [
    stripeClient({ subscription: true }),
  ],
});
```

## The "Upgrade" button flow

The product requirement is: **both success and cancel route to `/dashboard`**. Pass the same URL to both fields.

```tsx
import { authClient } from '@/lib/auth-client';

async function handleUpgrade(plan: 'starter' | 'chefs-special') {
  const { error } = await authClient.subscription.upgrade({
    plan,
    successUrl: `${window.location.origin}/dashboard`,
    cancelUrl:  `${window.location.origin}/dashboard`,
  });

  if (error) {
    // network error or rejected request — show a toast
    console.error(error.message);
  }
  // On success, better-auth redirects the browser to Stripe Checkout.
  // Nothing else to do here.
}
```

```tsx
<button onClick={() => handleUpgrade('starter')}>Upgrade to Starter Pack</button>
<button onClick={() => handleUpgrade('chefs-special')}>Upgrade to Chef's Special</button>
```

### Step by step

1. User clicks **Upgrade**.
2. `authClient.subscription.upgrade(...)` → `POST /api/auth/subscription/upgrade`.
3. Backend creates a Stripe Checkout Session and returns the Checkout URL.
4. better-auth performs `window.location.href = <checkout url>` — user is now on `checkout.stripe.com`.
5. **On successful payment**, Stripe:
   - Redirects the user to `successUrl` (`/dashboard`).
   - POSTs `checkout.session.completed` to `/api/auth/stripe/webhook`, which inserts a row in the `subscription` table.
   - better-auth's success URL has an intermediate redirect that waits for the webhook, so the DB row is guaranteed to exist by the time the user lands on `/dashboard`.
6. **On back / cancel / closed tab**, Stripe redirects to `cancelUrl` (`/dashboard`). No DB row is written, no further action needed.

## Detect subscription status on the dashboard

```ts
const { data: subscriptions } = await authClient.subscription.list();

const active = subscriptions?.find(
  s => s.status === 'active' || s.status === 'trialing'
);

if (active) {
  // user is on `active.plan` ('starter' or 'chefs-special')
  // active.periodEnd is the next billing date (or end-of-access if cancelAtPeriodEnd)
  // active.cancelAtPeriodEnd === true means cancellation pending
} else {
  // free user — render pricing/upgrade UI
}
```

Possible `status` values from Stripe:

`incomplete` · `incomplete_expired` · `trialing` · `active` · `past_due` · `canceled` · `unpaid` · `paused`

For access gating, treat **`active`** and **`trialing`** as paid; everything else is free / no access.

## Cancel / manage subscription

Both calls redirect the user to a Stripe-hosted portal.

```ts
// Cancel — sends them to the cancellation flow in the Billing Portal
await authClient.subscription.cancel({
  returnUrl: `${window.location.origin}/dashboard`,
});

// "Manage billing" — same portal, full UI (change card, invoices, cancel)
await authClient.subscription.billingPortal({
  returnUrl: `${window.location.origin}/dashboard`,
});
```

`returnUrl` is where Stripe sends the user back when they click "Return to site".

## Failure modes

| Scenario | What happens | Frontend action |
|---|---|---|
| User clicks back in Stripe Checkout | Redirect to `cancelUrl`. No DB write. | None — `subscription.list()` still returns empty. |
| Card declined at checkout | Stripe shows the error inline and lets the user retry. They only reach `cancelUrl` if they give up. | Nothing — Stripe owns the UX. |
| User closes the tab mid-checkout | Same as cancel — no DB row. | Nothing. |
| Recurring renewal fails later | Stripe fires `customer.subscription.updated` with `status: 'past_due'`. Backend webhook updates the row. | On next `subscription.list()`, status is `past_due` — show a banner that calls `subscription.billingPortal()`. |
| Network error on `upgrade()` | Returns `{ error }`. | Show a toast with `error.message`. |

## Gotchas

- **`successUrl` / `cancelUrl` must be absolute URLs** (start with `http://` or `https://`). Always prefix with `window.location.origin`.
- **CORS**: the backend allows requests from `env.FRONTEND_URL`. Make sure that matches the frontend's origin or `upgrade()` will be blocked.
- **Credentials**: better-auth client sends the session cookie automatically. If you ever drop down to raw `fetch`, set `credentials: 'include'`.
- **Only one active subscription per user.** If a user is already on `starter` and clicks "Upgrade to Chef's Special", you must pass the existing Stripe `subscriptionId` in the `upgrade()` call to switch plans instead of double-billing. For now (upgrade only shown to free users) this is not relevant — but worth knowing before you build a plan-switching UI.
