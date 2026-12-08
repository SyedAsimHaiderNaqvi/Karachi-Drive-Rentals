# Karachi Drive Rentals

A fast, fully static monthly vehicle rental site for Karachi. Browse a card
catalogue of cars, SUVs, vans and bikes, then send a prefilled reservation
request on WhatsApp. No backend, no database, no build step — just HTML, CSS
and JavaScript.

> Demo project. The brand, phone number, address and email are placeholders —
> replace them before showing the site to real customers.

## Preview locally

Any static file server works:

```sh
python3 -m http.server 8000
```

Then open <http://127.0.0.1:8000>. You can also open `index.html` directly,
though a local server is closer to how it behaves in production.

## Deploy to Vercel

There is no server to run, so deployment is zero-config.

**From GitHub (recommended)**

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Leave the framework preset as **Other**. Vercel serves the files as-is.
4. Deploy. Every push to `main` redeploys automatically.

**From the CLI**

```sh
npx vercel        # preview deployment
npx vercel --prod # production deployment
```

## What's inside

| Path | Purpose |
| --- | --- |
| `index.html` | Catalogue, filters, details and booking dialogs |
| `credits.html` | Per-photo author and license credits |
| `css/styles.css` | Full visual design and responsive layout |
| `js/vehicles.js` | Fleet catalogue — the single source of vehicle data |
| `js/photo-credits.js` | Generated photo attribution data |
| `js/art.js` | Responsive photo markup (and SVG fallback art) |
| `js/app.js` | Catalogue filtering, modals, contact links and booking handoff |
| `assets/vehicles/` | Optimised 480w/960w WebP vehicle photos |
| `favicon.svg` | Site icon |
| `robots.txt` | Crawler rules |

## How bookings work

The booking form does not submit to a server. It validates the dates, duration
and customer details, then opens WhatsApp with a ready-to-send message that
includes the vehicle, pickup and return dates, delivery area, name, phone and
estimated amount due.

You get the request directly in WhatsApp and confirm availability there. Because
nothing is stored on the site, there is no admin ledger and no customer data at
rest — only the conversation in your WhatsApp Business account.

To change the destination, edit the `CONTACT` object at the top of
`js/app.js`:

```js
const CONTACT = {
  whatsapp: "923000000000", // digits only, no + or spaces
  phone: "+92 300 0000000",
  email: "hello@karachidriverentals.pk",
};
```

The site rewrites every `tel:`, `mailto:` and `wa.me` link on load, so you do
not need to touch the HTML. Replace the address, hours and footer text in
`index.html` separately.

## Editing the fleet

`js/vehicles.js` is the source of truth for the catalogue. Each entry looks like
this:

```js
{
  "id": "corolla-altis",
  "name": "Toyota Corolla Altis 1.6",
  "shortName": "Corolla Altis",
  "category": "Sedan",
  "bodyType": "sedan",
  "year": 2024,
  "transmission": "Automatic",
  "fuel": "Petrol",
  "seats": 5,
  "monthlyRate": 190000,
  "deposit": 190000,
  "registration": "AXP-4821",
  "accent": "#cdd6dd",
  "popular": true,
  "features": ["Dual-zone air conditioning", "Reverse camera"],
  "description": "A dependable choice for Karachi commutes."
}
```

Keep the array between the brackets valid JSON (double quotes, no trailing
commas). Set `"status": "Maintenance"` to hide a vehicle from booking, or
`"status": "On Rent"` to show it as unavailable. Rates and deposits are whole
PKR.

## Vehicle photography

The fleet uses real vehicle photographs served locally, never hotlinked. Each
image is pre-generated at two widths (`480w` for cards and `960w` for hero,
details and retina screens) as WebP, with `srcset` + `sizes` so browsers fetch
only what they need. Cards below the fold use `loading="lazy"`. All 14 card
images together are about 0.5 MB, and the full 480w + 960w set is about 2.4 MB.

Photos and their licenses are listed in `credits.html`; the same data is in
`js/photo-credits.js` and shown as a small credit over each details photo.

**Provenance caveat:** Wikimedia Commons has very little modern Pakistani-market
car photography. The Honda CD 70 is genuinely shot in Pakistan; the other 13
photos show the same model and generation from other markets. They are accurate
representations, not local shoots — replace them with your own Karachi
photography before a commercial launch. Only use images you have the right to
use, and keep the attribution data.

## Notes

- No cookies, analytics or tracking scripts are included. Favourites are stored
  in the visitor's browser with `localStorage`.
- Money is whole PKR. Deposit is typically one month's rent and refundable.
- Fuel, tolls and challans are the renter's responsibility.
- The site is fully static, so it can also be hosted on GitHub Pages, Netlify,
  Cloudflare Pages or any object storage.
