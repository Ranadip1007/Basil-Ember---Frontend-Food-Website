# Basil & Ember

A food delivery web app built with plain HTML, CSS and JavaScript. No build step, no server, no database.

## Run it

```bash
git clone https://github.com/Ranadip1007/Frontend-Food-Website.git
cd Frontend-Food-Website
```

Then open `index.html` in a browser, or start the VS Code **Live Server** extension (port 5502 is already set in `.vscode/settings.json`).

An internet connection is needed for the fonts and icons.

## Features

- **Menu:** search, category chips, veg / non-veg filter, sorting
- **Customise:** sizes, extras, kitchen notes
- **Basket:** free-delivery progress, suggestions, promo codes
- **Checkout:** saved addresses, scheduled delivery, rider tip, demo card and demo UPI payment
- **Orders:** live status tracking, cancel, reorder, printable receipt
- **Extras:** light blue theme with optional dark mode, favorites, random dish picker, layouts for phone to desktop

**Refreshing resets the app.** Data is held in memory only, so a refresh clears the basket, favorites, orders, saved addresses, forms, filters and dark mode, and opens the home page.

## Payment gateway

**EmberPay** is this project's own demo gateway (`js/payment.js`). It uses no third-party service, makes no network request and moves no money. In the payment window you can switch between card and UPI.

| Method | What to enter | Result |
|---|---|---|
| Card | `4000 1111 2222 3333`, expiry `12/34`, CVV `123`, OTP `123456` | Payment succeeds |
| Card | `4000 0000 0000 0000`, expiry `12/34`, CVV `123`, OTP `123456` | Payment declined |
| UPI | `success@emberpay`, PIN `1234` | Payment succeeds |
| UPI | `decline@emberpay`, PIN `1234` | Payment declined |

Tap a demo card or UPI ID in the window to fill it in. Other cards and IDs are refused, and three wrong OTP or PIN attempts end the payment. To change these details, edit the `DEMO` list at the top of `js/payment.js`.

## Promo codes

| Code | Offer |
|---|---|
| `WELCOME` | 15% off the first order, up to ₹150 |
| `SAVE10` | 10% off orders from ₹199, up to ₹200 |
| `SAVE50` | ₹50 off orders from ₹399 |
| `FREESHIP` | Free delivery from ₹249 |

## Files

```
index.html        page shell
css/style.css     design, themes, responsive layout
js/data.js        dishes, prices, offers, settings  ← edit this to change content
js/store.js       app data: basket, favorites, orders
js/ui.js          cards, basket drawer, dish dialog, messages
js/views.js       home, menu, favorites, orders
js/checkout.js    checkout form
js/payment.js     EmberPay payment gateway
js/app.js         routing and events
images/           pictures
```

## Limits (this is a frontend demo)

- There are no user accounts and nothing is saved. Each open tab has its own basket and orders.
- Prices are calculated in the browser. A real shop needs a server to check prices, create payments and verify them.
- Order tracking is a sped-up timer (about 3 minutes from confirmed to delivered).

`CSS_REORGANIZATION_SUMMARY.md` describes the earlier version of the site.
