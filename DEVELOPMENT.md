# Cava development storefront

## Company preview on GitHub Pages

Website: https://zda1-hub.github.io/cava-hat-bar/

Find the live link in the repository under Settings → Pages → Visit site. Changes pushed to `main` automatically rebuild and publish through the Publish Cava website workflow. `vite.pages.config.ts` builds the same storefront as a browser-only preview, with rendering paths adjusted for the GitHub project URL. The Sites deployment remains separate.

This is a development preview. No payments are collected, no orders are placed, and no confirmation emails are sent.

The bag is saved only in the current browser (`cava-development-bag`). Each custom design stores hat style, color, size, base band, both layered bands, feather, charm, initials, per-piece position/rotation/scale, tie instructions, notes, and preview total. Edit design opens the saved configuration; it does not flatten the artwork.

## Shopify handoff

When the business supplies its store, connect product/variant IDs and authoritative prices to the catalog. Replace the development checkout action with Shopify cart creation and checkout redirect. Persist a versioned design payload and rendered preview with the order, using a backend or approved customization app; do not put secrets in client code. Configure transactional emails in Shopify. Verify shipping, tax, availability, sizes, and base-hat pricing before launch. The current individual catalog sets accessories at $7 beyond package allowances, basic bands at $5, premium bands at $10, and branding at $12 (included in individual packages). See `app/pricing.ts`; event group rates are separate.

Current Rancher rendering assets and Gigi Pip catalog photographs are temporary references requested by the client. Replace them with business-owned/licensed assets before public launch. Size ranges, product descriptions, and base prices require business approval. Tie placement is an instruction only; it does not alter the photograph. The event estimator now prepares a copyable request locally; inquiries use FormSubmit to cavahatbar@gmail.com with an email-app fallback; owner activation and inbox receipt remain unverified. Payment collection and Google Meet booking are not connected.

## Verification performed

In Arc: built a Tear Drop hat with three bands, feather, horseshoe, and initials; reselected and moved each band after adding all pieces; moved the charm; moved/rotated/resized the feather; saved, reloaded, and reopened the design; switched to Camo; dragged a band in a narrow window; checked mobile menu outside-click dismissal and FAQ expansion. Narrow-window checks are not a physical touchscreen-device test.

Asset integrity: `node --test tests/cava-assets.test.mjs`. Production build: `pnpm run build`.

## October 22 preparation pass

See `ASSET-HANDOFF.md` for the approved design contract, final-render replacement steps, source-verified event terms, and remaining Shopify/email/inquiry requirements. `app/pricing.ts` is the shared price source; event and retail prices stay separate. `app/cava-assets.json` replaces final assets by stable source ID. Do not publish reference images as final Cava products.

Commands: `pnpm dev:pages`, `pnpm build:pages`, `pnpm test:cava`, `pnpm typecheck:storefront`, `pnpm verify:assets`. The storefront typecheck intentionally covers the frontend; the root check currently lacks Cloudflare worker types. The old default test suite still targets the starter skeleton and is not storefront acceptance evidence.

See `QUALITY-REVIEW.md` for actual browser evidence and remaining verification limits.

## December 2 catalog update

The customizer includes all 32 numbered charms and 23 numbered pins extracted from the supplied PDF. Three accessory slots accept either collection; feathers share the package allowance. Pins 13 and 16 use the same source photo in the catalog and remain separate numbered choices. Extract again with `scripts/extract-catalog-accessories.py` when the source changes. Mobile uses compact thumbnail grids, smaller artwork, a detail selector, and 44px adjustment buttons. Artwork positions remain identical across screen sizes.
