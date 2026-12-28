# 3D Animated Watches — Ecommerce and Magic Mirror Scope

**Status: saved for later development. Not production-ready.**

## Storefront and catalog

- Admin can add, edit, archive, and publish products.
- Product records support images and galleries, descriptions, prices, stock, categories, configurable options/features, and product-level SEO fields.
- The public catalog and product pages read the same persisted records the admin edits.
- Cart state is validated and persists across refreshes. Product prices, discounts, shipping, and stock are verified by the server.

## Checkout and orders

- Checkout validates customer and shipping information.
- Orders are stored in PostgreSQL with server-calculated line prices, discounts, shipping, payment method, and totals.
- Online card, PayPal, or bank payments must use a configured payment provider. The site must never claim to charge, encrypt, or be PCI-compliant until that integration is implemented and verified.
- COD requests remain pending until the store confirms and arranges delivery.
- Checkout returns an order number and private tracking credential; it must not clear the cart until the server confirms the order was saved.

## Admin operations

- Admin-only dashboard with secure authentication.
- Order list and status history: pending, confirmed, processing, shipped, delivered, and cancelled.
- Product management with custom options/features and stock.
- Review moderation: approve or reject submitted reviews.
- Invoice and packing-slip generation as downloadable/printable PDFs.
- Store-wide and product-level SEO title, description, canonical URL, and metadata controls.

## Customer-facing features

- Private order tracking by order number and private token.
- Customers can submit product reviews; reviews appear publicly only after admin approval.
- Magic Mirror lets a customer upload a wrist photo and preview a selected product.
- The initial safe implementation should keep photos in the browser. A realistic AI image-generation mode would require choosing a provider, disclosing the transfer, and configuring its API key before any uploaded photo is sent externally.

## Backend and deployment prerequisites

- PostgreSQL-backed persistence, with schema migrations and server-only database credentials.
- Vercel environment configuration for the database URL/keys and admin authentication.
- Payment provider credentials before enabling online payments.
- Verified product seed data, order lifecycle, stock rules, and fulfilment policies.
- Automated API and UI QA, including mobile viewport checks and order/checkout regression checks.

## Current code status

- The existing live project is still a front-end prototype. Its previous checkout did not persist an order and had unconnected payment choices.
- The Vercel project currently has no environment variables or database connector configured.
- A separate branch named `feat/watches-ecommerce-platform` contains **unreviewed, incomplete WIP** for database schema/API and interface foundations. It has not been merged or made live. It must be reviewed, completed, and tested before any production use.
- The Magic Mirror work is not complete. The saved requirement is for a product try-on preview; any future browser-only overlay must be labeled as a placement preview, not AI fit simulation.
