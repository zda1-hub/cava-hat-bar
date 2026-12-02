# Cava final image handoff

Updated October 22, 2026. Implementation is local; publication requires the user's request.

## Approved direction

Gigi Pip-inspired storefront; Rancher Hat Bar-inspired editing. Preserve chocolate-brown header, white main surfaces, beige/nude and gold accents. Use native SF Pro on Apple devices with system fallbacks elsewhere; do not distribute Apple font files. The interface uses 14px, 16px and 32px text sizes, with the original logo artwork preserved. Shop, Events, Gallery, Our Story, FAQs, Sizing and How It Works are separate hash-based views so the storefront does not stack all content into one long scroll. Mobile event prices show one collection at a time. Header/footer Instagram icons link to the user-confirmed @cavahatbar account. Primary navigation has exactly two visible conversion actions at every width: Create your hat and Book an event. Shop is accessible through the logo; browsing, story, gallery, FAQs and sizing are secondary footer links. Event inquiries use the supplied Instagram account; the estimate/request preparer is optional and collapsed by default. Do not restore a hamburger containing nested category dropdowns or a duplicate shortcut row. FAQs, sizing and instructions remain direct footer links. Hat branding scales relative to the hat canvas.

## What to supply

- Every base hat style/color: undecorated, full-resolution, transparent PNG, matching camera angle, lighting, crop, and scale. Include a worn photo for each premade product.
- Each base band, layered band, feather, charm, and horseshoe separately, with product names and physical measurements.
- Final product names, retail prices, variants, inventory, descriptions, and verified S/M/L measurements. Current retail prices and size chart remain previews.
- Approved owner story and any additional event photographs, with permission to publish them.

## Replacement process

1. Put final files in `public/cava-final/` using lowercase hyphenated filenames. Do not overwrite reference assets or remove their stable IDs.
2. Add entries to `app/cava-assets.json`. Keys are the original source strings in `app/hat-assets.ts`, `app/catalog.ts`, or `app/event-section.tsx`; values are `/cava-final/...` paths. For catalog photographs, use the complete existing CDN URL as the key, including its query string.
3. Customizer layers use a **1000 × 1000 transparent canvas aligned with the base hat**, with their artwork already positioned and sized correctly. Use the same camera/crop for every matching hat and accessory. Do not center each accessory independently or crop away its canvas.
4. Add each already-aligned accessory's original source ID to `alignedArtwork`. This bypasses the legacy reference feather/charm adjustment. All pieces still crop their transparent hitboxes automatically and retain independent transforms.
5. Keep unchanged IDs so previously saved designs resolve to the replacements. Existing design adjustments remain editable; check them against the new artwork because a new silhouette may require visual recalibration.
6. Run `pnpm verify:assets`, `pnpm test:cava`, `pnpm typecheck:storefront`, and `pnpm build:pages`. Then repeat populated browser checks at 320px, 390px and desktop widths. A successful file check does not prove visual alignment.

Example only (files must exist before adding these entries):

```json
{
  "replacements": {
    "/cowboy-renderings/1dbm00.png": "/cava-final/mocha-tear-drop.png",
    "/cowboy-renderings/9z5dtj.png": "/cava-final/gold-horseshoe.png",
    "/event-gallery/hat-0.jpg": "/cava-final/event-guest.jpg"
  },
  "alignedArtwork": ["/cowboy-renderings/9z5dtj.png"]
}
```

The original logo uses a cropped supplied source image. Retain it unless a replacement has a matching crop or its component is adjusted deliberately.

## Pricing source

`CAVA Prices 2.pdf`, page 3, confirms all 15 existing event prices and accessory inclusions. Page 4 states **50% non-refundable retainer; balance due 30 days before the event; travel/logistics outside Tucson quoted upfront; Zelle, Cash App, and wire transfer; rescheduling subject to availability**. Exactly 200 hats remains ambiguous in the source and must be confirmed by Cava. The estimator deliberately gives no numeric quote for 200 hats.

These event terms supersede the earlier plan's proposed 60% deposit / 14-day balance. They do not replace retail hat prices. Retail accessories remain $8 each and branding $12 per placement.

## What still prevents a real sales launch

- Final Cava-owned/licensed assets and approved retail catalog/size data.
- Owner-controlled Shopify store and collaborator access; authoritative product/variant IDs and inventory.
- Shopify plan/app approval, fulfillment/shipping/pickup rules, tax settings, and return/custom-order policies. Owners enter identity/banking information directly in Shopify.
- A real event inquiry recipient or approved backend. The current event form only calculates an estimate and prepares a copyable request; nothing is sent or booked.
- Checkout integration that saves the versioned design payload and a final rendered preview with an order. Current JSON downloads are local backups, not orders or Shopify integration.
- Configured and tested Shopify order-confirmation emails; no instant-email claim until an authorized test order proves delivery.
- Final domain, canonical/social URLs, production indexing decision and product metadata. Preview remains `noindex,nofollow` while reference products are present.
- Google Meet availability/booking is a later release, not part of this preview.

## Private service scope from the call

The discussed $150 setup fee needs an agreed deliverables/revisions scope. Monthly management includes up to two hours of product, price, inventory, photo/content updates, minor design edits, checkout checks and basic troubleshooting. Monthly price, turnaround, order/customer-service duties, reports, and extra-work rates remain to be agreed. Larger changes, marketing, photography, copywriting and excess hours are separate. These service notes do not belong on Cava's customer-facing storefront.

## October 29 asset status

The seven supplied hat variants now have AI-assisted render previews installed in `public/cava-final/` and connected through `app/hat-products.ts`. They are not 3D models or authenticated product photographs. Retail prices are on request, not inferred from event package rates. Product-to-editor shape/color mapping and saved-design identity are covered by focused tests. Worn images and Cava-specific accessory photos remain pending. Real browser visual QA is blocked until Local browser use is enabled in Work settings; the prior “0 replacements” note refers to the earlier October 22 pass, not this installation.
