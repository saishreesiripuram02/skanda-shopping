# Skanda Shopping

A small Angular storefront for baby products. It includes a product catalog, cart, profile, checkout, and order tracking.

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm start
```

Open `http://localhost:4200/`.

## Commands

```bash
npm run build
npm test -- --watch=false
```

## Order tracking demo

Orders and profile details are stored in browser `localStorage`; they are local to the browser and origin, not synced to a server.

After checkout, the demo order advances through these statuses:

| Elapsed time | Status |
| --- | --- |
| Immediately | Order placed |
| 30 seconds | Preparing |
| 60 seconds | Shipped |
| 90 seconds | Out for delivery |
| 2 minutes | Delivered |

The delivered order remains visible for 5 seconds before its tracking history is removed. Ordered quantities are reserved from Shopping stock until delivery, then restored. Checkout is a front-end demo and does not process payments or place a real shipment.

## Shopper sign-in and checkout

Guests can add items to their cart. Opening checkout with a non-empty cart shows a **Log in to check out** prompt and a Login link that preserves the checkout destination. The form requires first name, last name, email, password, and matching password confirmation; after submitting, it returns to checkout. Customers still review delivery details and submit the order themselves. Required fields are marked with `*`.

Order tracking details are shown only to a signed-in shopper or Admin. Guests see a Login link that returns them to tracking after sign-in.

This browser-only demo has no account server. Matching passwords create a local session, but passwords are not saved or verified against a real account. Profile details are stored in browser `localStorage`, and the shopper session is kept in `sessionStorage`.

Choosing Card displays required cardholder, number, expiration, and security-code fields. These inputs are format-checked and discarded after submission; they are not saved, transmitted, or charged. Use a real authentication backend and payment provider before accepting real credentials or card details.

## Admin profile

Use **Admin sign in** from the shopper Login page, then enter the name **Saishree** and demo PIN `2026`. Successful sign-in opens Saishree's Profile, where she can access **Add items**. Logging out is available from Profile. Each profile's contact details are saved separately in browser storage; products Saishree adds remain shared with Shopping.

The PIN check and route guard run in the browser, so they are only a demo UI gate. Anyone with access to the app code or browser tools can bypass them. Use real server-side authentication and authorization before using this for a public store.
