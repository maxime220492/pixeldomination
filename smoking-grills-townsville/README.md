# Smokin' & Grillin' Townsville — Redesigned Website (Proposal)

A conversion-focused website concept for **Smokin' & Grillin' Townsville**
(American BBQ — Deeragun & Hermit Park, plus mobile food vans). Built as a
self-contained static site — no build step, no dependencies — so it can be
deployed anywhere (Netlify, Vercel, GitHub Pages, or any web host) in minutes.

> This lives in its own folder and is completely independent from the
> `pixeldomination` app in the rest of the repo.

## How to view it

Open `index.html` in a browser, or serve it locally:

```bash
cd smoking-grills-townsville
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files

| File | Purpose |
|------|---------|
| `index.html` | The full single-page site |
| `styles.css` | All styling (mobile-first, responsive) |
| `app.js` | Mobile menu, live "Open now" status, footer year |
| `images/` | Drop real photos here — see `images/README.md` |

## 📸 Adding real photos (no coding needed)

The site is **plug-and-play with photos**. Drop correctly-named `.jpg` files into
`images/` and they appear automatically; until then, branded placeholders show so
nothing looks broken. Full list of file names is in **`images/README.md`**.

Photos must come from the restaurant (their phone / Facebook / Instagram) — they
can't be scraped automatically and they're the owner's copyright.

## What this redesign does to help them sell more

1. **Order CTA everywhere** — sticky header, hero, dedicated section, fixed mobile
   bottom bar. Never more than one tap from ordering.
2. **Click-to-call & click-to-order** — real `tel:` link + direct online ordering.
3. **Menu with photos & prices** — appetising cards with a "Most Popular" highlight.
4. **Photo gallery** — show off the food and the vans.
5. **Our Story** — the 8-year journey from one food van builds trust & connection.
6. **Multiple locations** — Deeragun shop, Hermit Park shop, and mobile food vans,
   each with its own hours, directions and order button.
7. **Catering section** — a higher-margin revenue stream with its own CTA.
8. **Mobile-first & fast** — no frameworks = instant load, better Google ranking.
9. **Local SEO built in** — schema.org `Restaurant` data + Open Graph tags.
10. **"Open now" indicator** — live status builds trust and urgency.

## ⚠️ Please confirm before going live

Public listings were inconsistent, so confirm these with the owner:

- **Locations & hours.** I've shown **two shops** — Deeragun (28 Palm St,
  Tue–Sat 5–8:30pm) and Hermit Park (192 Charters Towers Rd, Tue–Sun 3–8pm) —
  plus the mobile vans. Confirm which are currently trading and their exact hours.
- **Prices** are a guide from public listings — confirm against the live menu.
- **Phone.** Same number shown for both shops — add a second number if needed.
- **Online ordering links** — replace with the exact official store URLs.
- **Photos** — the single biggest win for appetite appeal and conversions.
