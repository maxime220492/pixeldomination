# Smokin' & Grillin' Townsville — Redesigned Website (Proposal)

A conversion-focused landing page concept for **Smokin' & Grillin' Townsville**
(American BBQ, Deeragun QLD). Built as a self-contained static site — no build
step, no dependencies — so it can be deployed anywhere (Netlify, Vercel, GitHub
Pages, or any web host) in minutes.

> This lives in its own folder and is completely independent from the
> `pixeldomination` app in the rest of the repo.

## How to view it

Just open `index.html` in a browser. To serve it locally:

```bash
cd smoking-grills-townsville
python3 -m http.server 8000
# then open http://localhost:8000
```

## Files

| File | Purpose |
|------|---------|
| `index.html` | The full single-page site |
| `styles.css` | All styling (mobile-first, responsive) |
| `app.js` | Mobile menu, live "Open now" status, footer year |

## What this redesign improves (to help them sell more)

The goal is to remove friction between a hungry visitor and a placed order.

1. **Order CTA is everywhere.** Sticky header button, hero buttons, a dedicated
   order section, and a fixed bottom "Order" bar on mobile — a customer is never
   more than one tap from ordering.
2. **Click-to-call & click-to-order.** Phone number is a real `tel:` link;
   Uber Eats links open ordering directly. Great for mobile, where most food
   searches happen.
3. **Menu with prices up front.** Signature items, combos and loaded chips are
   shown with prices and appetising descriptions, with a "Most Popular" highlight
   to steer choice.
4. **Mobile-first & fast.** No frameworks or heavy images = instant load, which
   directly improves conversion and Google ranking.
5. **Local SEO built in.** `Restaurant` structured data (schema.org) with hours,
   phone, address and cuisine, plus Open Graph tags for nice link previews when
   shared on Facebook/Instagram.
6. **"Open now" indicator.** Live status based on trading hours builds trust and
   urgency.
7. **Catering section.** A higher-margin revenue stream given its own clear CTA.
8. **Trust signals & directions.** Embedded map, social links, and a
   "Get Directions" button reduce drop-off.

## ⚠️ Please verify before going live

Sources online were inconsistent, so confirm these details with the owner:

- **Address / hours.** Some listings show Hermit Park (192 Charters Towers Rd,
  Tue–Sun 3–8pm); others show Woodlands Shopping Village, 28 Palm St, Deeragun
  (Tue–Sat 5–8:30pm). I used the **Deeragun** details — update if needed
  (in `index.html`, the structured-data block, the Visit section, and `app.js`).
- **Prices** are a guide from public listings — confirm against the live menu.
- **Uber Eats link** should be replaced with the exact official store URL.
- **Photos.** Replace the emoji/gradient placeholders with real food photography
  for the biggest impact on appetite appeal and conversions.

## Suggested next steps

- Add real food photos (hero background + a few menu shots).
- Add a Google Reviews widget or 2–3 real testimonials.
- Hook up a proper online-ordering provider if they want commission-free orders.
